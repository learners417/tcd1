/**
 * GET /api/cron/alarmas-inactividad — v2 · EL CAMINO (Cirugía Total G1, jul 2026)
 *
 * Cron diario (12:00 UTC) que mira el Camino real de cada cliente activo:
 * si su próxima sesión pendiente está 3+ días HÁBILES atrasada respecto de
 * su día de programa, avisa a todos los admins por la campanita.
 * Idempotente por día (no repite la alarma del mismo cliente el mismo día).
 *
 * Auth: Vercel manda `Authorization: Bearer <CRON_SECRET>` si está configurado.
 */

import { getAdminClient } from '../_lib/credits-server.js';
import { withSentry, Sentry } from '../_lib/sentry.js';
import {
  AVISOS, planificarAvisos, type HistorialAvisos,
} from '../../src/lib/avisosCliente.js';
import {
  calcularCadena, encontrarDomino, numerosDeFila, COLUMNAS_DE_SEMANA,
  type FilaDeSemana,
} from '../../src/lib/valueChain.js';
import type { ItemCola } from '../../src/lib/colaExcepciones.js';
import {
  ENTREGAS, entregaPendiente, avisoAlCliente, tareaDelEquipo,
} from '../../src/lib/entregasDelEquipo.js';
import { leTocanLasEntregas } from '../../src/lib/topeDelEscalon.js';
import { SEED_ROADMAP_V3 } from '../../src/lib/roadmapSeed.js';
import { esPasoDelCliente } from '../../src/lib/diaPrograma.js';
import {
  avisarAGHL, type EventoDeAviso, type ElDiaDelCliente,
} from '../_lib/avisar-a-ghl.js';
/*
 * EL PAISAJE SALE DE DONDE SALE EN PANTALLA.
 *
 * `paisajeDelDia` es la misma que dibuja la cabecera de Hoy. Derivarlo acá
 * con una tabla propia es cómo se desfasan dos verdades: el correo diría
 * «empieza el Viento» un día distinto del que la app le pinta el Viento.
 *
 * Su import lleva `.js` —y el de `losCincoPaisajes` también— porque `api/`
 * corre en Node ESM puro: sin la extensión es ERR_MODULE_NOT_FOUND en frío, y
 * eso es exactamente lo que tuvo esta alarma callada en producción hasta el 19
 * de noviembre.
 */
import { paisajeDelDia, tramoDelPaisaje } from '../../src/lib/losCincoPaisajes.js';
import { esDeLaBase, REVISIONES_DE_LA_BASE } from '../../src/lib/revisionesDeLaBase.js';

/** La semana ISO, igual que en el resto de la app: '2026-W31'. */
function semanaISOde(d: Date): string {
  const f = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dia = f.getUTCDay() || 7;
  f.setUTCDate(f.getUTCDate() + 4 - dia);
  const eneUno = new Date(Date.UTC(f.getUTCFullYear(), 0, 1));
  const n = Math.ceil(((f.getTime() - eneUno.getTime()) / 86400000 + 1) / 7);
  return `${f.getUTCFullYear()}-W${String(n).padStart(2, '0')}`;
}

/*
 * EL CALENDARIO DEL CAMINO — SALE DEL SEED, NO DE UNA COPIA A MANO.
 *
 * Acá había una tabla escrita a mano con cuarenta jornadas, copiada del seed
 * «v4». Revisada el 15 de noviembre de 2026: TREINTA Y TRES de esos cuarenta
 * códigos ya no existen en el seed de hoy. `CAMINO.find(m => !done.has(m.c))`
 * devolvía siempre el mismo código imposible, así que el cron veía a TODOS los
 * clientes atrasados —incluido el que cerró las noventa jornadas— y la cuenta
 * de atraso crecía con el calendario:
 *
 *     cliente con todo hecho · día  5 → «4 días atrasado»
 *                              día 90 → «64 días atrasado»
 *
 * Mientras eso solo encendía una alarma en el Admin, ensuciaba. Con los avisos
 * que salen al cliente colgados del mismo cálculo, le escribe a todos.
 *
 * Derivado del seed no se puede desfasar: si el Camino cambia un día o un
 * código, esto cambia con él.
 */
const CAMINO: { p: number; c: string; d: number }[] = SEED_ROADMAP_V3
  .flatMap((pilar) => (pilar.metas ?? [])
    .filter((m) => esPasoDelCliente(m) && (m.dia_asignado ?? 0) > 0)
    .map((m) => ({ p: pilar.numero, c: m.codigo, d: m.dia_asignado as number })))
  .sort((a, b) => a.d - b.d);

// El descanso por CALENDARIO REAL: qué día de la semana ES el día N del
// programa de ESTE cliente (no todos arrancan lunes). Espejo de la racha.
const esDescansoReal = (fechaInicio: string, diaPrograma: number) => {
  const f = new Date(fechaInicio);
  f.setDate(f.getDate() + (diaPrograma - 1));
  const wd = f.getDay();
  return wd === 0 || wd === 6;
};

async function handler(req: any, res: any) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const auth = req.headers.authorization;
    if (auth !== `Bearer ${cronSecret}`) return res.status(401).json({ error: 'UNAUTHORIZED' });
  }

  try {
    const admin = getAdminClient();

    // 1) clientes activos con fecha de inicio
    const { data: clientes, error: e1 } = await admin
      .from('profiles')
      .select('id, nombre, email, fecha_inicio, rol, status, servicio_contratado, servicio_marcado_el, cinturon, plan_comercial')
      .neq('rol', 'admin');
    if (e1) throw e1;

    // 2) los admins (destinatarios)
    const { data: admins, error: e2 } = await admin.from('profiles').select('id').eq('rol', 'admin');
    if (e2) throw e2;
    const adminIds: string[] = (admins ?? []).map((a: { id: string }) => a.id);

    // 3) las tareas completadas de todos (una query)
    /*
     * PAGINADA. Supabase devuelve 1.000 filas como máximo, y con 64 jornadas
     * por cliente eso son quince clientes: del dieciseisavo en adelante el
     * cron veía su progreso truncado, en silencio, y lo daba por atrasado.
     * Nunca falla: solo trae de menos.
     */
    const tareas: Array<{
      usuario_id: string; meta_codigo: string; completada: boolean;
      fecha_completada: string | null;
    }> = [];
    for (let desde = 0; ; desde += 1000) {
      const { data: pagina } = await admin
        .from('hoja_de_ruta')
        .select('usuario_id, pilar_numero, meta_codigo, completada, fecha_completada')
        .range(desde, desde + 999);
      if (!pagina || pagina.length === 0) break;
      tareas.push(...(pagina as typeof tareas));
      if (pagina.length < 1000) break;
    }
    const completadasPor = new Map<string, Set<string>>();
    /*
     * EL ÚLTIMO AVANCE, que es uno de los cinco datos que viajan en cada
     * aviso. Sale de la misma lectura: el día que cerró su último paso. Se
     * deriva de lo que ya está en la mano en vez de pedirle una columna nueva
     * a `profiles`, que habría que mantener al día desde cada pantalla.
     */
    const ultimoAvancePor = new Map<string, string>();
    for (const t of tareas) {
      if (!t.completada) continue;
      if (!completadasPor.has(t.usuario_id)) completadasPor.set(t.usuario_id, new Set());
      completadasPor.get(t.usuario_id)!.add(t.meta_codigo);
      const f = t.fecha_completada;
      if (!f) continue;
      const previo = ultimoAvancePor.get(t.usuario_id);
      if (!previo || f > previo) ultimoAvancePor.set(t.usuario_id, f);
    }

    /*
     * LAS VENTAS REGISTRADAS, el quinto dato. Paginada por el mismo motivo
     * que las tareas: Supabase corta en mil filas y de la fila mil uno en
     * adelante el cliente figuraría con menos ventas de las que tiene, en
     * silencio, que es la forma en que este repo ya se equivocó una vez.
     */
    const ventasPor = new Map<string, number>();
    for (let desde = 0; ; desde += 1000) {
      const { data: pagina } = await admin
        .from('ventas_registradas')
        .select('usuario_id')
        .range(desde, desde + 999);
      if (!pagina || pagina.length === 0) break;
      for (const v of pagina as Array<{ usuario_id: string }>) {
        ventasPor.set(v.usuario_id, (ventasPor.get(v.usuario_id) ?? 0) + 1);
      }
      if (pagina.length < 1000) break;
    }

    // 4) idempotencia: alarmas ya enviadas hoy
    const hoy = new Date().toISOString().slice(0, 10);
    const { data: yaHoy } = await admin
      .from('notificaciones')
      .select('descripcion')
      .eq('tipo', 'admin')
      .gte('created_at', `${hoy}T00:00:00Z`)
      .ilike('titulo', '%atrasado%');
    const avisadosHoy = new Set((yaHoy ?? []).map((n: { descripcion: string }) => n.descripcion?.split(' lleva ')[0] ?? ''));

    /*
     * ─── LOS TRES AVISOS QUE SALEN DE LA APP AL SISTEMA ──────────────────
     *
     * La campanita suena adentro de la app, y los tres momentos que importan
     * son del que NO está adentro. Salen por el Sistema, que es donde están
     * el WhatsApp y el correo.
     *
     * Se anotan en `notificaciones` con su clave para no repetirse: el día 5
     * y el final, una sola vez en la vida; el atraso, una vez por semana —un
     * cliente trabado un mes recibe cuatro mensajes, no treinta—.
     *
     * Sin `GHL_AVISOS_WEBHOOK` no sale ningún pedido: el código está arriba
     * y callado hasta que Javo pegue la dirección del flujo.
     */
    const haceUnaSemana = new Date(Date.now() - 7 * 86400000).toISOString();
    const { data: avisosPrevios } = await admin
      .from('notificaciones')
      .select('usuario_id, clave, created_at')
      .eq('tipo', 'sistema')
      .like('clave', 'ghl_%');
    const yaAvisado = new Map<string, string>();
    for (const n of (avisosPrevios ?? []) as Array<{ usuario_id: string; clave: string; created_at: string }>) {
      const id = `${n.usuario_id}|${n.clave}`;
      if (!yaAvisado.has(id) || n.created_at > (yaAvisado.get(id) as string)) yaAvisado.set(id, n.created_at);
    }
    /*
     * Y UN AVISO VIEJO NO SALE. El día que se pegue la dirección del flujo,
     * todos los clientes que ya pasaron el día 5 cumplen la condición a la
     * vez: sin esto, reciben de golpe la felicitación de algo que hicieron
     * hace semanas. Cada aviso tiene su ventana, contada en días de programa.
     */
    const VENTANA: Record<EventoDeAviso, number> = {
      sin_entrar_3_dias: 95,   // mientras siga atrasado, sigue valiendo
      dia_5_hecho: 12,         // una semana después del día 5
      camino_completo: 97,     // una semana después del final
      /*
       * El cambio de paisaje usa su propia ventana en cada llamada —siete
       * días desde que empieza ese paisaje—, porque son cinco momentos y no
       * uno. Esto es el tope de todo por si alguna vez se llama sin ella.
       */
      cambio_de_paisaje: 95,
      /*
       * Estos tres NO se acotan. Son los que conviene que salgan aunque el
       * cliente venga atrasado: una venta hay que celebrarla cuando pasó, y
       * un caso del día 30 hay que documentarlo igual si llegó al 30 en el
       * día 50 del calendario. El que no se repitan lo resuelve la llave.
       */
      venta_registrada: 95,
      caso_dia_30: 95,
      caso_dia_90: 97,
      numeros_sin_cargar: 95,
      revision_base: 97,
    };
    /**
     * Manda un aviso UNA sola vez.
     *
     * `sufijo` existe porque hay eventos que ocurren más de una vez en la
     * vida de un cliente: el paisaje cambia cinco veces y las ventas son
     * tantas como venda. Con la llave `ghl_<evento>` a secas, el primero tapa
     * a todos los demás —el cliente recibiría el Lago y nunca el Río, y la
     * segunda venta no avisaría—. El sufijo mete en la llave CUÁL de todos
     * es: el paisaje, o cuántas ventas lleva.
     */
    const avisarUnaVez = async (
      evento: EventoDeAviso,
      cli: { id: string; nombre?: string | null; email?: string | null },
      datos: ElDiaDelCliente,
      opciones: { cadaSemana?: boolean; sufijo?: string; ventana?: number } = {},
    ) => {
      if (datos.dia > (opciones.ventana ?? VENTANA[evento])) return;
      const clave = `ghl_${evento}${opciones.sufijo ?? ''}`;
      const cuando = yaAvisado.get(`${cli.id}|${clave}`);
      if (cuando && (!opciones.cadaSemana || cuando > haceUnaSemana)) return;
      const salida = await avisarAGHL(evento, {
        email: cli.email ?? '',
        nombre: cli.nombre ?? 'Cliente',
        ...datos,
      });
      if (salida !== 'enviado') return;
      await admin.from('notificaciones').insert({
        usuario_id: cli.id, tipo: 'sistema', clave,
        titulo: 'Aviso enviado al Sistema',
        descripcion: evento, leida: true,
      });
      yaAvisado.set(`${cli.id}|${clave}`, new Date().toISOString());
    };

    /* Los códigos del día 5 y del día 90 salen del mismo calendario que usa
       el atraso, para que no haya dos listas de días que se peleen. */
    const DEL_DIA_5 = CAMINO.filter((m) => m.d === 5).map((m) => m.c);
    const ULTIMO_DIA = Math.max(...CAMINO.map((m) => m.d));
    const DEL_ULTIMO = CAMINO.filter((m) => m.d === ULTIMO_DIA).map((m) => m.c);

    /**
     * LOS CINCO DATOS DEL CLIENTE, en un solo lugar.
     *
     * Armados acá y no en cada llamada: con cinco datos y ocho eventos, el
     * primer olvido es inevitable, y un aviso que sale con el paisaje en null
     * no se nota —el flujo manda el correo igual, con el renglón vacío—.
     *
     * El paisaje sale del día de TRABAJO (el paso que le toca) y no del
     * calendario, igual que la cabecera de Hoy: si volvió después de una
     * semana, el Camino lo espera donde lo dejó y el correo tiene que decir lo
     * mismo que la pantalla.
     */
    const datosDel = (
      cli: { id: string; cinturon?: string | null },
      dia: number,
      diaDeTrabajo: number,
    ): ElDiaDelCliente => ({
      dia,
      paisaje: paisajeDelDia(diaDeTrabajo)?.nombre ?? null,
      cinturon: cli.cinturon ?? null,
      ultimo_avance: ultimoAvancePor.get(cli.id) ?? null,
      ventas_registradas: ventasPor.get(cli.id) ?? 0,
    });

    /*
     * EL DÍA DE CALENDARIO, en una sola declaración. Estaba escrito tres
     * veces con el mismo `Math.max(1, Math.min(95, …))`, y el bloque de los
     * números —que lo necesita ahora— habría sido la cuarta copia. Cuatro
     * copias de un redondeo es cómo dos avisos del mismo día dicen días
     * distintos.
     */
    const diaDeCalendario = (fechaInicio: string) => Math.max(1, Math.min(95,
      Math.floor((Date.now() - new Date(fechaInicio).getTime()) / 86400000) + 1));

    /** Los clientes por id: el bloque de los números solo tiene el id. */
    type ClienteDelCron = (NonNullable<typeof clientes>)[number];
    const clientePorId = new Map<string, ClienteDelCron>(
      (clientes ?? []).map((c: ClienteDelCron) => [c.id, c]));

    /*
     * Sábado en UTC. El cron corre a las 12:00 UTC —9 de la mañana en
     * Argentina—, así que el día UTC y el día de allá son el mismo.
     */
    const esSabado = new Date().getUTCDay() === 6;

    let alarmas = 0;
    for (const cli of clientes ?? []) {
      if (!cli.fecha_inicio) continue;
      if (cli.status && !['ACTIVE', 'activo', null].includes(cli.status)) continue;
      const dia = diaDeCalendario(cli.fecha_inicio);
      const done = completadasPor.get(cli.id) ?? new Set();
      const proxima = CAMINO.find((m) => !done.has(m.c));
      if (!proxima || proxima.d >= dia) continue;
      // atraso en días hábiles
      let atraso = 0;
      for (let d = proxima.d + 1; d <= dia; d++) if (!esDescansoReal(cli.fecha_inicio, d)) atraso++;
      if (atraso < 3) continue;
      const nombre = cli.nombre ?? 'Cliente';
      if (avisadosHoy.has(nombre)) continue;
      await Promise.all(
        adminIds.map((aid) =>
          admin.from('notificaciones').insert({
            usuario_id: aid,
            tipo: 'admin',
            titulo: `🔴 ${nombre}: ${atraso} días atrasado`,
            descripcion: `${nombre} lleva ${atraso} días hábiles sin avanzar (sesión pendiente: ${proxima.c}, día ${proxima.d}). Contacto humano hoy.`,
            accion_url: '/admin/clientes',
            leida: false,
          }),
        ),
      );
      alarmas++;
      try {
        await avisarUnaVez('sin_entrar_3_dias', cli, datosDel(cli, dia, proxima.d),
          { cadaSemana: true });
      } catch (e) { Sentry.captureException(e); }
    }

    /*
     * Y LOS DE BUENAS NOTICIAS, que no dependen del atraso: se miran aparte
     * porque un cliente al día no entra nunca al bucle de arriba.
     */
    /*
     * Con su propio catch: este bloque escribe en `notificaciones` y hace un
     * pedido de red. Si algo de eso lanza, el catch de afuera devuelve 500 y
     * ese día no corren NI los avisos automáticos NI las entregas del equipo,
     * que es lo que el cron vino a hacer. Un aviso que no sale se reintenta
     * mañana; una entrega que no sale la espera un cliente.
     */
    try {
      for (const cli of clientes ?? []) {
        if (!cli.fecha_inicio) continue;
        if (cli.status && !['ACTIVE', 'activo', null].includes(cli.status)) continue;
        const dia = diaDeCalendario(cli.fecha_inicio);
        const done = completadasPor.get(cli.id) ?? new Set<string>();
        /* El día de trabajo: el paso que le toca, o el último si terminó. */
        const proxima = CAMINO.find((m) => !done.has(m.c));
        const diaDeTrabajo = proxima ? proxima.d : ULTIMO_DIA;
        const datos = datosDel(cli, dia, diaDeTrabajo);

        if (DEL_DIA_5.length > 0 && DEL_DIA_5.every((c) => done.has(c))) {
          await avisarUnaVez('dia_5_hecho', cli, datos);
        }
        if (DEL_ULTIMO.length > 0 && DEL_ULTIMO.every((c) => done.has(c))) {
          await avisarUnaVez('camino_completo', cli, datos);
        }

        /*
         * EL CAMBIO DE PAISAJE — uno por paisaje, con el paisaje en la llave.
         *
         * Los días en que cambia (1, 8, 15, 36 y 85) NO están escritos acá:
         * salen de `tramoDelPaisaje`, que los deriva de los mismos cinco
         * paisajes que pinta la app. Escritos a mano, el día que el Camino
         * mueva un tramo el correo quedaría avisando el cambio equivocado, y
         * nadie se enteraría.
         *
         * La ventana son siete días desde que empieza ese paisaje, y se mide
         * contra el día del CALENDARIO: «empieza el Viento» es una noticia de
         * esta semana. Al que entra al Viento con un mes de atraso no se le
         * manda —recibiría una bienvenida a algo que ya está viviendo—, y lo
         * que ese cliente sí recibe es el aviso de atraso, que es el que le
         * sirve.
         */
        const paisajeAhora = paisajeDelDia(diaDeTrabajo);
        if (paisajeAhora) {
          const tramo = tramoDelPaisaje(paisajeAhora.id);
          await avisarUnaVez('cambio_de_paisaje', cli, datos,
            { sufijo: `_${paisajeAhora.id}`, ventana: tramo.desde + 7 });
        }

        /*
         * LA VENTA — una por venta, con cuántas lleva en la llave. Así la
         * tercera avisa igual que la primera, y el día que se prenda el
         * webhook el que ya vendió tres veces recibe UN aviso, no tres.
         */
        if (datos.ventas_registradas > 0) {
          await avisarUnaVez('venta_registrada', cli, datos,
            { sufijo: `_${datos.ventas_registradas}` });
        }

        /*
         * EL CASO, en los días 30 y 90. Por día de TRABAJO: el caso se
         * documenta cuando el cliente llegó ahí, no cuando el calendario
         * dice que debería haber llegado.
         */
        if (diaDeTrabajo >= 30) await avisarUnaVez('caso_dia_30', cli, datos);
        if (diaDeTrabajo >= ULTIMO_DIA) await avisarUnaVez('caso_dia_90', cli, datos);

        /*
         * LAS REVISIONES DE LA BASE (9 dic 2026): al cerrar la jornada del
         * día 12, 31 o 60, el Sistema se entera de que le toca mandar su
         * material. Una por revisión, con su número en la llave.
         */
        if (esDeLaBase(cli)) {
          for (const r of REVISIONES_DE_LA_BASE) {
            const deEseDia = CAMINO.filter((m) => m.d === r.dia).map((m) => m.c);
            if (deEseDia.length > 0 && deEseDia.every((c) => done.has(c))) {
              await avisarUnaVez('revision_base', cli, datos, { sufijo: `_${r.n}` });
            }
          }
        }
      }
    } catch (e) {
      Sentry.captureException(e);
    }

    // ── LOS AVISOS QUE LA APP MANDA SOLA ──
    //
    // `avisosCliente` estaba construido y probado, y NADIE LO DISPARABA. Es
    // el módulo que hace que la app empuje sola: sin esto, toda cuenta que se
    // traba espera a que una persona la mire, y el modelo deja de escalar.
    //
    // Va acá y no en un cron propio porque este ya corre todos los días y ya
    // recorre a los clientes activos: sumar otro cron sería otro lugar más
    // donde algo puede fallar en silencio.
    let avisados = 0;
    let escalados = 0;
    let repetidosHoy = 0;
    const pendientes: ItemCola[] = [];
    const nombrePorId = new Map<string, string>(
      (clientes ?? []).map((c: { id: string; nombre?: string | null }) =>
        [c.id, c.nombre ?? 'Cliente']));

    // El historial de avisos, derivado de lo que ya se mandó.
    //
    // Se lee por la COLUMNA `clave`, no comparando títulos. Antes el aviso se
    // reconocía por su texto: cambiarle una palabra a un título dejaba el
    // historial de ese aviso en cero para todos, y a la mañana siguiente
    // volvía a salir desde el principio a quien ya lo había recibido dos
    // veces. Con la clave guardada en la base, el texto se puede reescribir
    // cuando haga falta.
    const historial: HistorialAvisos = await (async () => {
      const desde = new Date(Date.now() - 70 * 86400000).toISOString();
      const { data: previas } = await admin
        .from('notificaciones')
        .select('usuario_id, clave, created_at')
        .eq('tipo', 'sistema')
        .not('clave', 'is', null)
        .gte('created_at', desde);
      const h: HistorialAvisos = { enviados: {}, ultimaSemana: {} };
      for (const n of (previas ?? []) as Array<{ usuario_id: string; clave: string; created_at: string }>) {
        if (!AVISOS[n.clave]) continue;
        const id = `${n.usuario_id}|${n.clave}`;
        h.enviados[id] = (h.enviados[id] ?? 0) + 1;
        const sem = semanaISOde(new Date(n.created_at));
        // Se queda la más reciente: la lista no viene ordenada.
        if (!h.ultimaSemana[id] || sem > h.ultimaSemana[id]) h.ultimaSemana[id] = sem;
      }
      return h;
    })();
    try {
      const semana = semanaISOde(new Date());

      // ── EL DIAGNÓSTICO, EL MISMO QUE VE EL EQUIPO ──
      //
      // Acá había cuatro condiciones escritas a mano —sin cargar, sin
      // conversaciones, pocas agendas, sin ventas— y con eso solo podían
      // salir CUATRO de los veinte avisos. Los otros dieciséis estaban
      // escritos y no tenían forma de dispararse: el costo de la agenda, la
      // frecuencia agotada, las cuotas sin cobrar, el cliente que termina y
      // no renueva. Justo los tramos donde el cliente se cae DESPUÉS de
      // empezar a vender, que es donde más cuesta recuperarlo.
      //
      // Ahora corre `calcularCadena` y `encontrarDomino`, las mismas que usa
      // la cola del Admin sobre la misma tabla. Un solo diagnóstico: lo que
      // la app le dice al cliente y lo que le muestra al equipo no pueden ser
      // dos lecturas distintas de los mismos números.
      const { data: activos } = await admin
        .from('profiles')
        .select('id')
        .eq('rol', 'cliente')
        .not('campana_desde', 'is', null)
        .or('campana_pausada.is.null,campana_pausada.eq.false');
      const idsActivos: string[] = (activos ?? []).map((a: { id: string }) => a.id);

      const { data: filas } = await admin
        .from('sala_metricas_semana')
        .select(COLUMNAS_DE_SEMANA)
        .in('cliente_id', idsActivos)
        .eq('semana_iso', semana)
        .is('anuncio', null);
      const semanaDe = new Map<string, FilaDeSemana>(
        ((filas ?? []) as unknown as FilaDeSemana[]).map((f) => [f.cliente_id, f]));

      // Los países, que deciden contra qué banda se juzga el costo. Sin
      // esto, `calcularCadena` cae en la referencia de México y juzga a toda
      // la cartera contra ella — el techo argentino está por debajo del piso
      // español, así que se equivoca en las dos direcciones y en silencio.
      const { data: montajes } = await admin
        .from('montaje_campana')
        .select('user_id, paises')
        .in('user_id', idsActivos);
      const paisesDe = new Map<string, string[]>(
        ((montajes ?? []) as Array<{ user_id: string; paises: string[] | null }>)
          .filter((m) => m.paises?.length)
          .map((m) => [m.user_id, m.paises as string[]]));

      for (const id of idsActivos) {
        const fila = semanaDe.get(id);
        // Sin números no se opina: se le pide que cargue, que es lo primero.
        const cuello = fila
          ? encontrarDomino(calcularCadena(numerosDeFila(fila), paisesDe.get(id) ?? []))
              .indicador?.id ?? null
          : 'no_cargo';
        if (!cuello) continue;

        pendientes.push({
          clienteId: id,
          nombre: nombrePorId.get(id) ?? 'Cliente',
          cuello,
          situacion: '', accion: '', como: '',
          // El cron solo manda lo automático: lo que necesita persona ya está
          // en la cola del Admin y lo ve el equipo al abrir su día.
          quien: 'la app',
          enRiesgo: 0, semanasIgual: 0, yaSeIntento: false,
        });

        /*
         * Y SI CERRÓ LA SEMANA SIN CARGAR, EL SÁBADO SALE POR EL SISTEMA.
         *
         * La campanita de adentro ya se lo dice (es el aviso `no_cargo` de
         * `avisosCliente`), y justo el que no carga sus números es el que no
         * entra a la app: el recordatorio tiene que llegarle donde está.
         *
         * El sábado y no el viernes: el viernes todavía puede cargar. El cron
         * corre a las 12:00 UTC, que son las 9 de la mañana de Argentina, así
         * que esto es el sábado a la mañana. Uno por semana, con la semana en
         * la llave.
         */
        const cli = clientePorId.get(id);
        if (esSabado && cuello === 'no_cargo' && cli?.fecha_inicio) {
          const dia = diaDeCalendario(cli.fecha_inicio);
          const done = completadasPor.get(id) ?? new Set<string>();
          const proxima = CAMINO.find((m) => !done.has(m.c));
          await avisarUnaVez('numeros_sin_cargar', cli,
            datosDel(cli, dia, proxima ? proxima.d : ULTIMO_DIA),
            { sufijo: `_${semana}`, cadaSemana: true });
        }
      }

      // ── LAS TRES REGLAS QUE FALTABAN ──
      //
      // El bloque anterior insertaba el aviso DIRECTO, sin mirar nada. Dos
      // consecuencias, las dos en contra de lo que el aviso busca:
      //
      //   · El cliente recibía el mismo aviso TODOS LOS DÍAS mientras el
      //     cuello siguiera. Las alarmas del equipo sí chequean si ya salieron
      //     hoy; estas no. Un aviso diario por el mismo motivo deja de leerse
      //     al segundo día, y de paso enseña a ignorar la campana entera.
      //   · Nunca escalaba. `AVISOS_ANTES_DE_ESCALAR` estaba escrito y no se
      //     aplicaba en ninguna parte: después de dos avisos sin que el
      //     cliente lo resolviera, no se enteraba nadie.
      //
      // `planificarAvisos` ya resolvía las tres reglas y nadie la llamaba. El
      // historial que necesita se deriva de las notificaciones ya enviadas:
      // el dato estaba, no hacía falta una tabla nueva.
      const plan = planificarAvisos(pendientes, historial, semanaISOde(new Date()));

      for (const aviso of plan.aMandar) {
        await admin.from('notificaciones').insert({
          usuario_id: aviso.clienteId,
          tipo: 'sistema',
          titulo: aviso.titulo,
          descripcion: aviso.descripcion,
          accion_url: aviso.destino,
          // La clave queda guardada: es con lo que la corrida de mañana sabe
          // que este aviso ya salió. Sin ella el historial se reconstruía
          // comparando títulos, y cambiarle una palabra a un texto reseteaba
          // la cuenta de todos.
          clave: aviso.clave,
          leida: false,
        });
        avisados++;
      }

      // Lo que el aviso automático no pudo resolver pasa a una persona. Dos
      // veces avisado y sin cambio no es un cliente que no leyó: es un aviso
      // que no alcanza para eso.
      for (const aviso of plan.aEscalar) {
        const nombre = nombrePorId.get(aviso.clienteId) ?? 'Cliente';
        await Promise.all(adminIds.map((aid) =>
          admin.from('notificaciones').insert({
            usuario_id: aid,
            tipo: 'admin',
            titulo: `${nombre}: el aviso automático no alcanzó`,
            descripcion: `Se le avisó ${aviso.vecesEnviado} ${aviso.vecesEnviado === 1 ? 'vez' : 'veces'} por «${aviso.titulo}» y sigue igual. Necesita una persona.`,
            accion_url: '/admin/clientes',
            leida: false,
          })));
        escalados++;
      }
      repetidosHoy = plan.repetidos;
    } catch (err) {
      // No tumba el cron: las alarmas del equipo ya se mandaron, y perderlas
      // por un fallo de los avisos sería cambiar un problema por dos.
      console.error('[cron/alarmas-inactividad] fallaron los avisos', err);
    }

    // ── LAS ENTREGAS DEL EQUIPO ──
    //
    // El plan tiene tres momentos en que el equipo instala algo técnico: el
    // alta, los sitios y formularios del día 11, y las automatizaciones del 29.
    // Estaban escritas en el seed y NADIE LAS LEÍA: el cliente llegaba al día
    // 11 sin saber que le tocaba una entrega, y Lupe sin saber que debía
    // hacerla. Aparecían cuando alguien se acordaba, o cuando el cliente
    // preguntaba por WhatsApp.
    //
    // Se disparan por el día del TRABAJO y no por el del calendario: la
    // entrega existe para desbloquear la sesión que viene, así que llega
    // cuando el cliente llega. Montarle los formularios a alguien que todavía
    // no escribió su oferta es trabajo que se hace dos veces.
    let entregasAvisadas = 0;
    try {
      const claves = ENTREGAS.map((e) => `entrega-${e.dia}`);
      const { data: yaSalieron } = await admin
        .from('notificaciones')
        .select('usuario_id, clave')
        .in('clave', claves);
      const hechasDe = new Map<string, number[]>();
      for (const n of (yaSalieron ?? []) as Array<{ usuario_id: string; clave: string }>) {
        const dia = Number(n.clave.replace('entrega-', ''));
        if (!Number.isFinite(dia)) continue;
        hechasDe.set(n.usuario_id, [...(hechasDe.get(n.usuario_id) ?? []), dia]);
      }

      for (const cli of clientes ?? []) {
        if (!cli.fecha_inicio) continue;
        if (cli.status && !['ACTIVE', 'activo', null].includes(cli.status)) continue;
        // Las entregas son el escalón que las compró. Sin esta línea, a las dos
        // semanas le entraba a Lupe la tarea de montarle los sitios, los
        // formularios y las automatizaciones a quien pagó la primera etapa.
        if (!leTocanLasEntregas(cli.servicio_contratado, cli.servicio_marcado_el)) continue;
        const done = completadasPor.get(cli.id) ?? new Set();
        const proxima = CAMINO.find((m) => !done.has(m.c));
        // Sin próxima, terminó el Camino: todas las entregas ya corresponden.
        const diaDeTrabajo = proxima ? proxima.d : 90;
        const e = entregaPendiente(diaDeTrabajo, hechasDe.get(cli.id) ?? []);
        if (!e) continue;

        const nombre = cli.nombre ?? 'Cliente';
        const aviso = avisoAlCliente(e);
        await admin.from('notificaciones').insert({
          usuario_id: cli.id, tipo: 'sistema',
          titulo: aviso.titulo, descripcion: aviso.descripcion,
          accion_url: '/mensajes', clave: `entrega-${e.dia}`, leida: false,
        });

        // Y la tarea en la lista de quien la tiene que hacer. La huella la
        // forman el cliente y la referencia, así que no se duplica.
        const tarea = tareaDelEquipo(e, nombre);
        await Promise.all(adminIds.map((aid) =>
          admin.rpc('crear_tarea_del_sistema', {
            p_titulo: tarea.titulo,
            p_descripcion: tarea.descripcion,
            p_asignado: aid,
            p_cliente: cli.id,
            p_origen: 'recorrido',
            p_ref: `entrega-${e.dia}`,
            p_destino: 'escalar',
            p_texto_listo: null,
            p_peso: 60_000,
            p_prioridad: 'alta',
            p_vence: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
          }).then(() => undefined, () => undefined)));
        entregasAvisadas++;
      }
    } catch (err) {
      console.error('[cron/alarmas-inactividad] fallaron las entregas', err);
    }

    console.log(`[cron/alarmas-inactividad] v2 Camino · alarmas=${alarmas} avisos=${avisados} escalados=${escalados} repetidos_evitados=${repetidosHoy} entregas=${entregasAvisadas}`);
    return res.status(200).json({ ok: true, alarmas });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    Sentry.captureException(err);
    return res.status(500).json({ error: msg });
  }
}

export default withSentry(handler);
