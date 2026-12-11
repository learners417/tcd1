import PuertaSiguienteNivel from '../components/PuertaSiguienteNivel';
import { TarjetaViernes, BonosNumero } from '../components/ExtrasNumero';
import MapaCincoDias from '../components/MapaCincoDias';
import TableroNumeros from '../components/TableroNumeros';
import GraduacionSemanaBlanca, { seGraduoDeLosCincoDias } from '../components/GraduacionSemanaBlanca';
import CabeceraDelDia from '../components/CabeceraDelDia';
import { paisajeDelDia } from '../lib/losCincoPaisajes';
import type { Profile } from '../lib/supabase';
import { planDelCliente, diasRestantes, PILAR_MAX, waLink, usosSemana, TOPE_MENTOR_SEMANAL, enElTramoDelNumero } from '../lib/planes';
import { laOferta, laOfertaTrasElAcceso, ofertaReservada } from '../lib/laOfertaQueSigue';
import { sePuedeVender } from '../lib/tiendaPlay';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { miEstadoDeMigracion } from '../lib/migracionDatos';
import { ChevronRight, CheckCircle2 } from 'lucide-react';
import { supabase, isSupabaseReady, guardarFila } from '../lib/supabase';
import { getActiveDaysThisWeek } from '../lib/activity';
import { cinturonDesdeProgreso } from '../lib/cinturones';
import EnMarcha, { type EstadoEnMarcha } from '../components/EnMarcha';
import MisSesiones from '../components/MisSesiones';
import { hechoHoy, racha, anguloDelDia } from '../lib/sostenido';
import { carriles } from '../lib/carriles';
import { calcularRachaDesdeFechas } from '../lib/racha';
import { SEED_ROADMAP_V2 } from '../lib/roadmapSeed';
import type { RoadmapMeta } from '../lib/roadmapSeed';
import { VOC } from '../lib/vocabulario';
import { diaDelPrograma, semanaDelPrograma, diasHabilesDeAtraso, mensajeDeRitmo, esPasoDelCliente } from '../lib/diaPrograma';
import { yaEncendio } from '../lib/montajeCampana';
import { montajeDe } from '../lib/montajeDatos';
import TableroDeLaSemana from '../components/TableroDeLaSemana';
import { trabajoDeHoy } from '../lib/tablero';
import TarjetaDeHoy from '../components/camino/TarjetaDeHoy';
import RevisionDeLaBase from '../components/RevisionDeLaBase';
import SinSoporteEstosDias from '../components/SinSoporteEstosDias';
import SiTeCaiste from '../components/SiTeCaiste';
import MiLago from '../components/MiLago';
import LaComunidadEnHoy from '../components/LaComunidadEnHoy';
import { soporteCerrado } from '../lib/ventanaSinSoporte';
import { sumarDias } from '../lib/ventanaDeAcceso';
import { claveDelDia } from '../lib/roadmapSeed';
import LaAntesala from '../components/LaAntesala';
import { fechaQueSellaElInicio, leToca, type Antesala } from '../lib/antesala';
import { unirProgreso, leerProgresoLocal, guardarProgresoLocal } from '../lib/progresoDelCliente';

function getTypeBadge(tipo?: string) {
  switch (tipo) {
    case 'VIDEO': return 'bg-gold/15 text-gold border-gold/25';
    case 'HERRAMIENTA': return 'bg-success/15 text-success border-success/25';
    case 'COACH': return 'bg-cream/10 text-cream/70 border-cream/15';
    default: return 'bg-cream/5 text-cream/65 border-cream/10';
  }
}

function __________MetricCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="card-panel p-5">
      <p className="text-sm text-cream/55 uppercase tracking-widest mb-2 font-semibold">{label}</p>
      <p className="text-2xl font-light text-cream tracking-tight">{value}</p>
      <p className="text-xs text-cream/65 mt-1">{sub}</p>
    </div>
  );
}

interface TareaHoy extends RoadmapMeta {
  pilarNumero: number;
  pilarTitulo: string;
}

interface ProximoHito {
  titulo: string;
  subtitulo: string;
  pilarNumero: number;
  metasTotal: number;
  metasCompletadas: number;
  hitoMensaje?: string;
  tareasRestantes: { titulo: string; tipo: string }[];
  diaPrograma: number;
}

export default function Dashboard({ setCurrentPage, userId, perfil }: { setCurrentPage: (page: string) => void, userId?: string, perfil?: Partial<Profile> }) {
  /**
   * Los países del montaje, para que el tablero juzgue el costo contra SU
   * banda. Sin ellos la cadena cae en la referencia de México, y el techo
   * argentino está por debajo del piso español: el diagnóstico se equivoca en
   * las dos direcciones y en silencio.
   */
  const [paisesDelCliente, setPaisesDelCliente] = React.useState<string[]>([]);
  React.useEffect(() => {
    if (!userId || !yaEncendio()) return;
    let vivo = true;
    void montajeDe(userId)
      .then((m) => { if (vivo && m.paises?.length) setPaisesDelCliente(m.paises); })
      .catch(() => { /* sin países, la cadena no opina del costo */ });
    return () => { vivo = false; };
  }, [userId]);

  // El Diario se abre al terminar Sanar el Dinero (cinturón 2) — igual que en el menú.
  const diarioAbierto = React.useMemo(() => {
    try {
      const hechas = new Set<string>(JSON.parse(localStorage.getItem('tcd_hoja_ruta_v2') ?? '[]'));
      return cinturonDesdeProgreso(hechas).orden >= 2;
    } catch { return false; }
  }, []);

  const [data, setData] = useState({
    profile: { nombre: '', fecha_inicio: new Date().toISOString() },
    semanaActual: 1,
    totalTareas: 0,
    completadas: 0,
    pilaresCompletados: 0,
    tareasHoy: [] as TareaHoy[],
    racha: 0,
    diasConectados: 0,
  });
  /**
   * SI YA SE SABE QUÉ LE TOCA HOY.
   *
   * No había ninguno, y el estado inicial es `tareasHoy: []`. Con ese estado la
   * pantalla afirmaba dos cosas falsas: tachaba «Tu sesión del Camino» con
   * «Hecha — hoy avanzaste», y abajo mostraba «Todo al día. Estás libre.»
   *
   * O sea que el día 1 de un cliente pago empezaba diciéndole que no tenía
   * nada que hacer, mientras esperaba una consulta de red. Y el `await` del
   * medio no tenía timeout en ninguna de las dos puntas, así que con Mi Clínica
   * en arranque frío la pantalla quedaba así indefinidamente.
   */
  const [yaCargo, setYaCargo] = useState(false);
  const [proximoHito, setProximoHito] = useState<ProximoHito | null>(null);
  // G2: las sesiones se abren en El Camino (un solo lugar, con evidencia y checklist)
  // G3: el valor visible — las ventas del sistema
  const [ventasTotal, setVentasTotal] = useState<{ suma: number; count: number }>({ suma: 0, count: 0 });
  const [rachaDB, setRachaDB] = useState<number | null>(null);
  const [setDB, setSetDB] = useState<Set<string> | null>(null);
  const [showReporte, setShowReporte] = useState(false);
  useEffect(() => {
    if (!isSupabaseReady() || !supabase || !userId) return;
    supabase.from('ventas_registradas').select('monto').eq('usuario_id', userId).then(({ data }) => {
      const montos = (data ?? []).map((v: { monto: number | null }) => Number(v.monto) || 0);
      setVentasTotal({ suma: montos.reduce((a: number, b: number) => a + b, 0), count: montos.length });
    });
  }, [userId]);

  useEffect(() => {
    async function loadData() {
      let p: { fecha_inicio?: string; nombre?: string; [k: string]: unknown } = {}; try { p = JSON.parse(localStorage.getItem('tcd_profile') || '{}'); } catch { /* perfil corrupto: usar vacío */ }
      const semActual = semanaDelPrograma(p.fecha_inicio, 13);

      // Lote 4 · EL PUENTE MCD: el Rojo automático. Si MCD verificó un cobro
      // de este email, el Cinturón Rojo llega solo (un cobro allá = el hito acá).
      try {
        const email = p?.email ?? (await supabase?.auth.getUser())?.data.user?.email;
        if (email) {
          // Con timeout: este fetch sale a otra app, que puede estar en
          // arranque frío. Sin cortarlo, toda la pantalla de HOY queda
          // esperando a un servicio que no es el que el cliente vino a ver.
          const corte = new AbortController();
          const reloj = setTimeout(() => corte.abort(), 4000);
          const r = await fetch(
            `/api/mcd-bridge?email=${encodeURIComponent(String(email))}`,
            { signal: corte.signal },
          ).finally(() => clearTimeout(reloj));
          if (r.ok) {
            const j = await r.json();
            if (j?.cobro_verificado) {
              const set = leerProgresoLocal();
              if (!set.has(claveDelDia(45))) {
                set.add(claveDelDia(45));
                guardarProgresoLocal(set);
                if (isSupabaseReady() && supabase && userId) {
                  await guardarFila('hoja_de_ruta', { usuario_id: userId, pilar_numero: 6, meta_codigo: 'P6.3', completada: true, fecha_completada: new Date().toISOString() }, ['usuario_id', 'pilar_numero', 'meta_codigo']);
                }
              }
            }
          }
        }
      } catch { /* MCD puede no responder — no bloquea el Dashboard */ }

      // Lote 2 · La racha desde la DB (cross-device, la misma fuente que el admin)
      if (isSupabaseReady() && supabase && userId) {
        supabase.from('hoja_de_ruta')
          .select('pilar_numero, meta_codigo, completada, fecha_completada')
          .eq('usuario_id', userId)
          .then(({ data: hr }) => {
            const rows = hr ?? [];
            const cerradas = rows.filter((r: { completada?: boolean | null }) => r.completada);
            const fechas = cerradas.filter((r: { fecha_completada?: string | null }) => r.fecha_completada).map((r: { fecha_completada?: string | null }) => String(r.fecha_completada));
            setRachaDB(calcularRachaDesdeFechas(fechas));
            /*
             * Escribía las filas de la base TAL CUAL encima del espejo local,
             * y esta es la pantalla de inicio: corre en cada apertura. Con la
             * base devolviendo menos filas que el espejo —un dispositivo que
             * trabajó sin conexión, una escritura que no llegó— borraba el
             * trabajo del cliente. Ahora se une: `unirProgreso` suma lo
             * cerrado, abre lo desmarcado y deja quieto lo que la base no
             * nombra.
             */
            const unido = unirProgreso(rows);
            setSetDB(unido);
            guardarProgresoLocal(unido);
          });
      }

      let completadasSet: Set<string>;
      try {
        const saved = localStorage.getItem('tcd_hoja_ruta_v2');
        completadasSet = saved ? new Set(JSON.parse(saved)) : new Set();
      } catch {
        completadasSet = new Set();
      }

      let tot = 0;
      let comp = 0;
      let pilaresComp = 0;
      const tareasHoy: TareaHoy[] = [];

      for (const pil of SEED_ROADMAP_V2) {
        const metasPilar = pil.metas ?? [];
        const completadasPilar = metasPilar.filter((m) => completadasSet.has(`${pil.numero}-${m.codigo}`)).length;
        tot += metasPilar.length;
        comp += completadasPilar;
        if (completadasPilar >= metasPilar.length && metasPilar.length > 0) pilaresComp++;

        // El de hoy y el de mañana: la pantalla cierra diciendo qué sigue.
        if (tareasHoy.length < 2) {
          for (const meta of metasPilar) {
            if (esPasoDelCliente(meta) && !completadasSet.has(`${pil.numero}-${meta.codigo}`) && tareasHoy.length < 2) {
              tareasHoy.push({ ...meta, pilarNumero: pil.numero, pilarTitulo: pil.titulo });
            }
          }
        }
      }

      const diaPrograma = diaDelPrograma(p.fecha_inicio) ?? 1;

      let hito: ProximoHito | null = null;
      for (const pil of SEED_ROADMAP_V2) {
        const metasPilar = pil.metas ?? [];
        const completadasPilar = metasPilar.filter((m) => completadasSet.has(`${pil.numero}-${m.codigo}`)).length;
        if (completadasPilar < metasPilar.length) {
          const pendientes = metasPilar
            .filter((m) => !completadasSet.has(`${pil.numero}-${m.codigo}`))
            .slice(0, 3)
            .map((m) => ({ titulo: m.titulo, tipo: m.tipo || '' }));
          hito = {
            titulo: pil.titulo,
            subtitulo: pil.subtitulo,
            pilarNumero: pil.numero,
            metasTotal: metasPilar.length,
            metasCompletadas: completadasPilar,
            hitoMensaje: (pil as any).hito_mensaje,
            tareasRestantes: pendientes,
            diaPrograma,
          };
          break;
        }
      }

      let rachaLocal = 0;
      try {
        const rawDiario = localStorage.getItem('tcd_diario_v3') || localStorage.getItem('tcd_diario_v2') || '[]';
        const d = JSON.parse(rawDiario);
        rachaLocal = Array.isArray(d) ? d.length : (Array.isArray(d?.entries) ? d.entries.length : 0);
      } catch { /* diario corrupto */ }

      setData({
        profile: { nombre: p.nombre || '', fecha_inicio: p.fecha_inicio || new Date().toISOString() },
        semanaActual: semActual,
        totalTareas: tot,
        completadas: comp,
        pilaresCompletados: pilaresComp,
        tareasHoy,
        racha: rachaLocal,
        diasConectados: 0,
      });
      setProximoHito(hito);
      // Acá ya se sabe qué le toca: lo de abajo refina con la base, pero la
      // pantalla puede dejar de callarse.
      setYaCargo(true);

      if (isSupabaseReady() && supabase && userId) {
        const { data: hrRows } = await supabase
          .from('hoja_de_ruta')
          .select('pilar_numero, meta_codigo, completada')
          .eq('usuario_id', userId);

        if (hrRows && hrRows.length > 0) {
          const sbSet = new Set<string>(
            hrRows.filter((r: any) => r.completada).map((r: any) => `${r.pilar_numero}-${r.meta_codigo}`)
          );

          let sTot = 0, sComp = 0, sPilaresComp = 0;
          const sTareasHoy: TareaHoy[] = [];
          let sHito: ProximoHito | null = null;

          for (const pil of SEED_ROADMAP_V2) {
            const metasPilar = pil.metas ?? [];
            const completadasPilar = metasPilar.filter((m) => sbSet.has(`${pil.numero}-${m.codigo}`)).length;
            sTot += metasPilar.length;
            sComp += completadasPilar;
            if (completadasPilar >= metasPilar.length && metasPilar.length > 0) sPilaresComp++;

            // El de hoy y el de mañana, y solo pasos del cliente.
            if (sTareasHoy.length < 2) {
              for (const meta of metasPilar) {
                if (esPasoDelCliente(meta) && !sbSet.has(`${pil.numero}-${meta.codigo}`) && sTareasHoy.length < 2) {
                  sTareasHoy.push({ ...meta, pilarNumero: pil.numero, pilarTitulo: pil.titulo });
                }
              }
            }
          }

          for (const pil of SEED_ROADMAP_V2) {
            const metasPilar = pil.metas ?? [];
            const completadasPilar = metasPilar.filter((m) => sbSet.has(`${pil.numero}-${m.codigo}`)).length;
            if (completadasPilar < metasPilar.length) {
              const pendientes = metasPilar
                .filter((m) => !sbSet.has(`${pil.numero}-${m.codigo}`))
                .slice(0, 3)
                .map((m) => ({ titulo: m.titulo, tipo: m.tipo || '' }));
              sHito = {
                titulo: pil.titulo,
                subtitulo: pil.subtitulo,
                pilarNumero: pil.numero,
                metasTotal: metasPilar.length,
                metasCompletadas: completadasPilar,
                hitoMensaje: (pil as any).hito_mensaje,
                tareasRestantes: pendientes,
                diaPrograma,
              };
              break;
            }
          }

          setData(prev => ({ ...prev, totalTareas: sTot, completadas: sComp, pilaresCompletados: sPilaresComp, tareasHoy: sTareasHoy }));
          setProximoHito(sHito);
        }

        const { data: qd } = await supabase.from('diario_entradas').select('id').eq('user_id', userId);
        if (qd) setData(prev => ({ ...prev, racha: qd.length }));

        const diasConectados = await getActiveDaysThisWeek(userId);
        setData(prev => ({ ...prev, diasConectados }));
      }
    }
    // Pase lo que pase, la pantalla deja de esperar: una excepción acá dejaba
    // «Todo al día. Estás libre.» para siempre.
    void loadData().finally(() => setYaCargo(true));
  }, [userId]);

  const pctTareas = data.totalTareas > 0 ? Math.round((data.completadas / data.totalTareas) * 100) : 0;
  const pctHito = proximoHito && proximoHito.metasTotal > 0
    ? Math.round((proximoHito.metasCompletadas / proximoHito.metasTotal) * 100)
    : 0;
  const tareasRestantesHito = proximoHito ? proximoHito.metasTotal - proximoHito.metasCompletadas : 0;

  // Sin nombre cargado el saludo decía «Buenos días, bienvenida.» — en
  // femenino para cualquiera y como si «bienvenida» fuera su nombre. Sin
  // nombre, el saludo va solo: «Buenos días.»
  const nombreDisplay = data.profile.nombre?.trim() || '';

  // ─── LA ANTESALA ───────────────────────────────────────────────────────
  // Los cinco a siete días de descanso que abren la sesión 1. Le toca a quien
  // todavía no cerró su día 1: a quien ya entró no se le agrega una puerta
  // atrás.
  const [antesala, setAntesala] = useState<Antesala>(perfil?.antesala ?? {});
  useEffect(() => { if (perfil?.antesala) setAntesala(perfil.antesala); }, [perfil?.antesala]);

  const yaCerroElDiaUno = useMemo(() => {
    try {
      const guardadas = new Set<string>(JSON.parse(localStorage.getItem('tcd_hoja_ruta_v2') ?? '[]'));
      return guardadas.has(claveDelDia(1));
    } catch { return false; }
  }, []);
  /**
   * Al tramo de cinco días no le toca la antesala: su acceso dura lo mismo que
   * el descanso, así que esperarlo le consume la compra entera.
   */
  const tramoCorto = enElTramoDelNumero(perfil);
  const enAntesala = leToca(antesala, yaCerroElDiaUno, tramoCorto);

  /**
   * Y como era la antesala la que sellaba la fecha de inicio al cerrarse, sin
   * ella el tramo corto se queda sin día uno: el ritmo cae al día 1 por
   * defecto y la alarma de inactividad del equipo lo saltea, porque esa alarma
   * se corta en los clientes sin fecha. Se sella al entrar, una sola vez.
   */
  const selloDeInicio = useRef(false);
  useEffect(() => {
    if (selloDeInicio.current || !tramoCorto || !userId) return;
    if ((perfil as { fecha_inicio?: string } | undefined)?.fecha_inicio) return;
    selloDeInicio.current = true;
    const d = new Date();
    const hoy = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    void (async () => {
      if (isSupabaseReady() && supabase) {
        // Supabase DEVUELVE el error, no lo lanza: sin mirarlo, esto se daba
        // por escrito aunque no entrara, y el guardado local quedaba diciendo
        // una fecha que la base no tiene.
        const { error } = await supabase.from('profiles').update({ fecha_inicio: hoy }).eq('id', userId);
        if (error) {
          selloDeInicio.current = false; // que el próximo ingreso lo reintente
          return;
        }
      }
      try {
        const p = JSON.parse(localStorage.getItem('tcd_profile') ?? '{}');
        localStorage.setItem('tcd_profile', JSON.stringify({ ...p, fecha_inicio: hoy }));
      } catch { /* el guardado local es de conveniencia */ }
    })();
  }, [tramoCorto, userId, perfil]);

  /**
   * Guarda la antesala y, cuando queda lista, sella la fecha de inicio del
   * Camino con el día en que la cerró.
   *
   * Sin eso, los 90 días arrancan el día del alta y el cliente sale de su
   * semana de descanso con una semana de diferencia encima — exactamente la
   * carga que esta semana vino a quitarle.
   */
  const guardarAntesala = useCallback(async (nueva: Antesala) => {
    const campos: Record<string, unknown> = { antesala: nueva };
    const sella = fechaQueSellaElInicio(nueva);
    if (sella && !fechaQueSellaElInicio(antesala)) campos.fecha_inicio = sella;
    if (userId && isSupabaseReady() && supabase) {
      const { error } = await supabase.from('profiles').update(campos).eq('id', userId);
      if (error) throw error;
    }
    setAntesala(nueva);
    try {
      const p = JSON.parse(localStorage.getItem('tcd_profile') ?? '{}');
      localStorage.setItem('tcd_profile', JSON.stringify({ ...p, ...campos }));
    } catch { /* el guardado local es de conveniencia */ }
  }, [antesala, userId]);

  return (
    <div className="max-w-4xl mx-auto space-y-4 pb-12">

      {/* ── Si el equipo no responde estos días, se dice arriba de todo.
             Ya no se le anuncia un Camino parado ni una fecha de cierre
             nueva: su Camino sigue corriendo y su fecha no se movió. ── */}
      {(() => {
        const cerrado = soporteCerrado();
        return cerrado ? <SinSoporteEstosDias ventana={cerrado} /> : null;
      })()}

      {/* ═══ LA ANTESALA ═══
          Mientras le toca, la pantalla de Hoy es su protocolo de descanso y
          nada más del Camino: ni el saludo con el ritmo —que le diría «día 1
          de 90» cuando todavía no empezó— ni la jornada del día. Sus sesiones
          1-1 y su manual siguen abajo: leer y hablar con el equipo no le
          cuesta energía, y es parte de lo que pagó. */}
      {enAntesala && (
        <LaAntesala
          antesala={antesala}
          nombre={nombreDisplay || undefined}
          onGuardar={guardarAntesala}
          onAbrirCamino={() => setCurrentPage('roadmap')}
        />
      )}

      {/* ═══ EL CAMBIO DE ETAPA ═══
          El día que enciende sus campañas, el cliente deja de construir y
          empieza a sostener. Hasta ahora la app no se enteraba: seguía
          abriendo con la sesión del día, igual que el día 3.
          Desde que enciende, lo primero que ve son sus seis números y dónde se
          corta su semana. La sesión del día sigue abajo: no desaparece, deja
          de ser lo primero. */}
      {!enAntesala && yaEncendio() && (
        <TableroDeLaSemana clienteId={userId} paises={paisesDelCliente} />
      )}

      {/* ── Tu día: el paisaje en el que estás, el saludo y el ritmo. ──
             El grado NO está acá: vive en El Camino, al lado de su anillo,
             que es donde el grado ES el progreso. Repetido acá no agregaba un
             dato, agregaba un renglón. */}
      {!enAntesala && (() => {
        let fechaInicio = (perfil as { fecha_inicio?: string } | undefined)?.fecha_inicio;
        if (!fechaInicio) { try { fechaInicio = JSON.parse(localStorage.getItem('tcd_profile') ?? '{}')?.fecha_inicio; } catch { /* noop */ } }
        const diaProg = diaDelPrograma(fechaInicio) ?? 1;
        const diaPaso = data.tareasHoy[0]?.dia_asignado ?? null;
        const ritmo = mensajeDeRitmo(diaProg, data.tareasHoy.length ? diaPaso : null, diasHabilesDeAtraso(fechaInicio, diaPaso, diaProg));
        const hora = new Date().getHours();
        const saludo = hora < 13 ? 'Buenos días' : hora < 20 ? 'Buenas tardes' : 'Buenas noches';
        /* El paisaje sale del día de trabajo —el paso que le toca— y no del
           día del calendario: si volvió después de unos días, el Camino lo
           espera donde lo dejó y la cabecera tiene que decir lo mismo. */
        const paisaje = paisajeDelDia(diaPaso ?? diaProg);
        return (
          <>
            {paisaje ? (
              <CabeceraDelDia paisaje={paisaje} saludo={saludo} nombre={nombreDisplay || undefined} dia={diaProg} />
            ) : (
              <section className="card-panel p-5 sm:p-6" aria-label="Tu día">
                <h1 className="text-[28px] leading-tight text-cream" style={{ fontFamily: 'var(--font-display)', fontStyle: 'normal' }}>
                  {saludo}{nombreDisplay ? `, ${nombreDisplay}` : ''}.
                </h1>
              </section>
            )}
            {/*
              EL RITMO SE LEE, NO SE SEÑALA.

              Va en la tinta y el color queda en la línea de 1px de su
              izquierda, que es donde el estado puede decirse sin gritar: oro
              cuando hay algo que recuperar, verde cuando está al día.
            */}
            <p data-ritmo={ritmo.tono}
               className="text-[17px] leading-snug text-cream/85 border-l-2 pl-3"
               style={{ borderColor: ritmo.tono === 'al_dia' ? 'var(--tilde, #3D6A4A)' : 'var(--oro, #B0822E)' }}>
              {ritmo.texto}{ritmo.tono === 'al_dia' ? ' ✓' : ''}
            </p>
            {/* ── SI SE CAYÓ, LA REGLA ──
                El ritmo dice qué paso toca; esto dice qué se hace con el
                atraso, que es el momento en que una persona abandona. El atraso
                se calcula con la misma función, no con una cuenta propia. */}
            <SiTeCaiste
              diaDelPaso={diaPaso}
              atrasoHabil={diasHabilesDeAtraso(fechaInicio, diaPaso, diaProg)}
              onAbrirCamino={() => setCurrentPage('roadmap')}
            />
          </>
        );
      })()}

      {/* ── LA GRADUACIÓN VA PRIMERO (9 dic 2026) ──
          Quien compró Tu nuevo precio y cerró su día 5 no tiene un paso
          siguiente abierto: el día 8 está con candado. Su paso de hoy es
          leer lo que logró y elegir si abre los 90 días. Antes la tarjeta de
          hoy le ofrecía el día 8 arriba y la graduación quedaba abajo. */}
      <GraduacionSemanaBlanca />

      {/* La Base: la revisión por video que toca (días 12, 31 y 60). */}
      <RevisionDeLaBase perfil={perfil} onIrAlEquipo={() => setCurrentPage('mensajes')} />

      {/* ── La única acción importante de la pantalla (10-DISENO regla 1) ── */}
      {!enAntesala && data.tareasHoy[0] && !seGraduoDeLosCincoDias() && (
        <TarjetaDeHoy
          hoy={{
            codigo: data.tareasHoy[0].codigo,
            titulo: data.tareasHoy[0].titulo,
            descripcion: data.tareasHoy[0].descripcion,
            tiempo: data.tareasHoy[0].tiempo_estimado,
            salesCon: data.tareasHoy[0].evidencia_requerida?.nombre ?? null,
            /* El paso de diez minutos y su día: la tarjeta los necesita para
               mostrarlo y para guardar la marca con la que cuenta la racha. */
            pasoAfuera: data.tareasHoy[0].paso_afuera ?? null,
            dia: data.tareasHoy[0].dia_asignado ?? null,
          }}
          esFinde={[0, 6].includes(new Date().getDay())}
          onEmpezar={() => { try { localStorage.setItem('tcd_abrir_pilar', String(data.tareasHoy[0].pilarNumero ?? '')); } catch { /* noop */ } setCurrentPage('roadmap'); }}
        />
      )}

      {/* ═══ La Semana Blanca: el plan reservado + la cuenta regresiva ═══ */}
      {planDelCliente(perfil) === 'blanco' && (() => {
        const d = diasRestantes(perfil);
        /*
         * El cupo reservado solo se nombra si es una oferta de hoy; si no, se
         * nombra el escalón que sigue. Acá se leía `NOMBRE_PLAN`/`PRECIO_FUNDADOR`,
         * que todavía dicen «Tu Sistema · $497».
         */
        const res = ofertaReservada(perfil?.plan_reservado);
        const oferta = res ? laOferta(res) : laOfertaTrasElAcceso(PILAR_MAX.blanco);
        const urgente = d !== null && d <= 3;
        return (
          <div className={`card-panel rounded-3xl p-5 border ${urgente ? 'border-[var(--oro,#B0822E)]' : 'border-[var(--line, rgba(142,104,36,0.18))]'}`} style={urgente ? { background: 'linear-gradient(135deg, var(--line, rgba(142,104,36,0.18)), transparent)' } : undefined}>
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-gold mb-1.5">Tus 5 días</p>
            {d !== null && d > 0 ? (
              <p className="text-sm text-cream/85">
                {urgente ? (d === 1 ? 'Tu último día' : `Te quedan ${d} días`) : 'Tu semana avanza, un día a la vez'}
                {res && sePuedeVender() ? <> · tu lugar en <span className="text-goldhi font-semibold">{oferta.nombre}</span> te espera</> : null}
              </p>
            ) : (
              <p className="text-sm text-cream/85">Tu semana está completa. Lo que construiste queda guardado — y tu lugar sigue reservado.</p>
            )}
            {(urgente || (d !== null && d <= 0)) && sePuedeVender() && (
              <a href={oferta.checkout || waLink(oferta.mensaje)} target="_blank" rel="noreferrer"
                 className="inline-block mt-3 btn-primary text-cream text-sm font-bold px-5 py-2.5 rounded-xl">
                {oferta.boton} →
              </a>
            )}
          </div>
        );
      })()}

      {/* ─── EN MARCHA ─── lo que ya está vivo. Estado, no tareas. */}
      {(() => {
        const diaProg = proximoHito?.diaPrograma ?? 1;
        // Lo sostenido aparece cuando el cliente CERRÓ las jornadas que lo abren
        // (el plan de caza), no por fecha: el paso pendiente ya es posterior al 11.
        const pasoPendiente = data.tareasHoy[0]?.dia_asignado ?? null;
        if (pasoPendiente !== null && pasoPendiente <= 11) return null;
        // Lo sostenido sale del mismo set de progreso que ya se sincroniza.
        // "sinResponder" todavía no tiene fuente: se omite en vez de mentir.
        const est: EstadoEnMarcha = {
          mensajesHoy: hechoHoy('mensajes') ? 2 : 0,
          rachaMensajes: racha('mensajes'),
          publicoHoy: hechoHoy('publicar'),
          // El carril de límites apaga la prueba social: con colegio profesional
          // no la va a tener nunca, y en el primer mes todavía no vendió.
          anguloHoy: anguloDelDia(diaProg, carriles().conLimites, diaProg >= 76),
        };
        return <EnMarcha dia={diaProg} estado={est} onIr={setCurrentPage} />;
      })()}


      {/* TRAER SU TRABAJO — solo mientras el equipo le habilitó la migración y
          no la terminó. Va arriba de todo porque hasta que no la hace, su
          Camino le pide cosas que ya tiene hechas afuera. */}
      <TraeTuTrabajo userId={userId} onIr={() => setCurrentPage('migracion')} />

      {/*
        ═══ MÁS PARA HOY, PLEGADO (9 dic 2026) ═══

        Hoy apilaba unos veinte bloques debajo de la única acción importante,
        y el lector no sabía por dónde empezar. Ahora arriba queda solo lo que
        decide el día: el ritmo, la tarjeta de hoy, la graduación cuando toca
        y la cuenta de sus 5 días. Lo demás sigue entero, pero acá, plegado:
        se abre cuando él quiere, no compite con el paso del día.
      */}
      <details className="card-panel rounded-2xl p-4 group">
        <summary className="cursor-pointer list-none flex items-center justify-between text-sm font-bold uppercase tracking-[0.2em] text-cream/60">
          <span>Más para hoy</span>
          <span className="text-gold transition-transform group-open:rotate-90">›</span>
        </summary>
        <div className="space-y-4 mt-4">
      {/* ── EL PACTO ──
          El sanador lo escribe y lo FIRMA en la bienvenida, y hasta ahora se
          guardaba en el navegador y no se lo devolvía nadie nunca. Pedirle a
          alguien que firme algo y no volver a mostrárselo es lo contrario de
          lo que hace que un compromiso sostenga. */}
      {(() => {
        let pacto: { texto?: string; firma?: string } | null = null;
        try {
          const raw = localStorage.getItem('tcd_pacto');
          if (raw) pacto = JSON.parse(raw) as { texto?: string; firma?: string };
        } catch { /* noop */ }
        if (!pacto?.texto) return null;
        return (
          <div className="rounded-2xl border border-gold/25 bg-gold/[0.04] p-5">
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-gold/70 mb-2">
              Lo que te prometiste
            </p>
            <p className="text-base text-cream/90 leading-relaxed italic">
              «{pacto.texto}»
            </p>
            {pacto.firma && (
              <p className="text-xs text-cream/50 mt-2">— {pacto.firma}</p>
            )}
          </div>
        );
      })()}


      {/* ─── TUS SESIONES ─── lo que compró y no tenía dónde ver.
          No se dibuja hasta que tuvo la primera: un panel vacío enseña a
          ignorarlo. */}
      <MisSesiones
        userId={userId}
        servicio={(perfil as { servicio_contratado?: string | null } | undefined)?.servicio_contratado}
      />

      {/* ─── LA COMUNIDAD, ACÁ ───
          Los dos espacios del programa no se señalaban entre sí: el encuentro
          que viene, su canal y dónde contarlo vivían a tres pantallas de
          distancia. Victorias solo aparece el día que hay algo que contar:
          cerró el día 5, registró una venta o su campaña ya está viva. */}
      {!enAntesala && (() => {
        let hechas = setDB;
        if (!hechas) {
          try {
            const guardadas = localStorage.getItem('tcd_hoja_ruta_v2');
            hechas = new Set<string>(guardadas ? JSON.parse(guardadas) : []);
          } catch { hechas = new Set<string>(); }
        }
        const hayLogro = hechas.has(claveDelDia(5))
          || ventasTotal.count > 0
          || yaEncendio();
        return (
          <LaComunidadEnHoy
            canal={(perfil as { canal_comunidad?: string | null } | undefined)?.canal_comunidad}
            hayLogro={hayLogro}
          />
        );
      })()}

      {/* Mi Lago — mirarte antes de moverte: creencias, miedos, límites, la semana y rutinas propias */}
      <MiLago />

      {/* ZIP E — El mapa de los 5 días: las palabras de la landing, adentro */}
      <MapaCincoDias />

      {/* C3 — la promesa completa: TU viernes + tus bonos */}
      <PuertaSiguienteNivel />
      <TarjetaViernes />
      <BonosNumero />

        </div>
      </details>

      {/*
        ═══ LA CADENA DEL ADN SALIÓ DE ACÁ ═══

        Era el bloque «MI ADN · 0 de 14 sellados» con las nueve piezas
        listadas, en el medio de la pantalla de hoy. Dos motivos para sacarlo:

        1. No es de hoy. Es la vista de consulta de lo que ya selló, y esa
           vista existe entera en Mi ADN: catorce piezas, con su fecha de
           sellado y en qué sesión se completa cada una. Esto era un resumen
           de nueve de las catorce.
        2. En cero decía «0 de 14 sellados» al que recién entra, que es el
           único momento en que nadie selló nada todavía.

        Mi ADN es destino: se entra desde la grilla de El Camino.
      */}

      {/* LA SESIÓN — el único plato */}
      <div className="space-y-6">
        {(() => {
          const dow = new Date().getDay(); // 0=domingo, 6=sábado
          // ─── SÁBADO: descanso activo — la vida también es el camino ───
          if (dow === 6) {
            const hoyKey = new Date().toISOString().split('T')[0];
            let guardado = '';
            try { guardado = (JSON.parse(localStorage.getItem('tcd_descanso_v1') ?? '{}'))[hoyKey] ?? ''; } catch { /* noop */ }
            return (
              <div className="card-panel p-6 border border-success/25 bg-gradient-to-b from-success/[0.05] to-transparent">
                <p className="text-sm font-bold uppercase tracking-[0.25em] text-success mb-2">Sábado · Descanso activo</p>
                <p className="text-sm text-cream/80 mb-1">Hoy no hay jornada. Hay vida.</p>
                <p className="text-xs text-cream/55 mb-4">Deja una línea de tu día — un momento compartido, un rato afuera, lo que te llenó. No viniste solo a hacer dinero: esto también es el camino.</p>
                {guardado ? (
                  <p className="text-sm text-cream/85 italic border-l-2 border-success/40 pl-3">“{guardado}” <span className="not-italic text-success text-xs ml-2">✓ guardado</span></p>
                ) : (
                  <DescansoInput onGuardar={(t) => {
                    try {
                      const all = JSON.parse(localStorage.getItem('tcd_descanso_v1') ?? '{}');
                      all[hoyKey] = t;
                      localStorage.setItem('tcd_descanso_v1', JSON.stringify(all));
                      window.dispatchEvent(new Event('storage'));
                    } catch { /* noop */ }
                  }} />
                )}
              </div>
            );
          }
          // ─── DOMINGO: el día del Fundador ───
          if (dow === 0) {
            return (
              <div className="card-panel p-6 border border-gold/25 bg-gold/[0.05]">
                <p className="text-sm font-bold uppercase tracking-[0.25em] text-gold mb-2">Domingo · El día del Fundador</p>
                <p className="text-sm text-cream/80 mb-4">Quince minutos para ti: tu Diario, tu semana, tu intención. La transformación también se registra.</p>
                {diarioAbierto && (<button onClick={() => setCurrentPage('diario')} className="btn-primary text-sm font-bold px-5 py-2.5 rounded-xl">Abrir mi Diario →</button>)}
              </div>
            );
          }
          return null;
        })()}

        {/* Sin paso pendiente: el día de campo o el día libre. */}
        {yaCargo && data.tareasHoy.length === 0 && (
          <div className="card-panel p-6">
              {(() => {
                let sv = false;
                try {
                  const saved = JSON.parse(localStorage.getItem('tcd_hoja_ruta_v2') ?? '[]') as string[];
                  sv = saved.includes(claveDelDia(31));
                } catch { /* noop */ }
                if (!sv) return (
                  <div className="py-10 text-center border border-dashed border-[var(--line, rgba(142,104,36,0.18))] rounded-xl bg-surface/30">
                    <CheckCircle2 className="w-8 h-8 text-success/50 mx-auto mb-3" />
                    <p className="text-sm text-cream/75">Todo al día. Estás libre.</p>
                    <p className="text-xs text-cream/45 mt-1">Mira El Camino para ver lo que sigue.</p>
                  </div>
                );
                return (
                  <div className="rounded-xl border border-gold/25 bg-gold/[0.05] p-5">
                    <p className="text-sm font-bold uppercase tracking-[0.25em] text-gold mb-1">Día de campo</p>
                    <p className="text-sm text-cream/85">Hoy no hay jornada nueva. Hoy se juega.</p>
                    <p className="text-xs text-cream/50 mt-1 mb-4">Tu sistema está vivo: esto es lo que mueve tus números hoy.</p>
                    <div className="space-y-2 mb-4">
                      {[
                        'Responde a quien te escribió — tu agente ya filtró',
                        'Confirma las citas de mañana: 24 h y 2 h antes',
                        'Atiende y entrega — tus pacientes primero',
                      ].map((t) => (
                        <p key={t} className="text-sm text-cream/75 pl-4 relative">
                          <span className="absolute left-0 text-gold">·</span>{t}
                        </p>
                      ))}
                    </div>
                    <button onClick={() => window.open('https://mcd-eight.vercel.app', '_blank')}
                      className="btn-primary text-sm font-bold px-5 py-2.5 rounded-xl">
                      Abrir Mi Clínica →
                    </button>
                  </div>
                );
              })()}
          </div>
        )}

        {(() => {
          const dow = new Date().getDay();
          if (dow === 0 || dow === 6) return null; // el finde tiene sus propias cartas
          let set = setDB ?? new Set<string>();
          if (!setDB) { try { const saved = localStorage.getItem('tcd_hoja_ruta_v2'); set = new Set(saved ? JSON.parse(saved) : []); } catch { /* noop */ } }
          const sistemaVivo = set.has(claveDelDia(31));
          // `yaCargo` es la diferencia entre «no tiene nada que hacer» y «todavía no
  // sé qué tiene que hacer». Sin él, lo segundo se mostraba como lo primero.
  const sesionHecha = yaCargo && data.tareasHoy.length === 0;
          const mentorRestantes = Math.max(0, TOPE_MENTOR_SEMANAL - usosSemana('mentor'));
          /*
           * `n` puede venir vacío: cuando queda UN solo movimiento, el
           * numeral sobra. Un «1» solo no ordena nada —no hay un 2— y lo que
           * hace es prometer una lista que no está. El tilde del hecho sí se
           * dibuja siempre, porque ese dice algo.
           */
          const Fila = ({ n, done, titulo, meta, onClick }: { n: string; done?: boolean; titulo: string; meta: string; onClick?: () => void }) => (
            <button onClick={onClick} disabled={!onClick}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-colors ${done ? 'border-success/25 bg-success/[0.04] opacity-70' : 'border-[var(--line, rgba(142,104,36,0.18))] bg-surface/30 hover:border-gold/30'}`}>
              {(done || n) && (
                <span className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold ${done ? 'bg-success text-black' : 'bg-gold/15 text-gold'}`}>{done ? '✓' : n}</span>
              )}
              <span className="flex-1 min-w-0">
                {/* 600, no 500: era el cuarto peso sobre 17 px en el tablero lleno,
                    con el techo en tres. 500 y 600 son el mismo gesto. */}
                <span className={`block text-sm font-semibold ${done ? 'text-cream/60 line-through' : 'text-cream/90'}`}>{titulo}</span>
                <span className="block text-sm text-cream/50">{meta}</span>
              </span>
              {onClick && <ChevronRight className="w-4 h-4 text-cream/40" />}
            </button>
          );
          /*
           * ═══ LA PANTALLA SE REPETÍA A SÍ MISMA ═══
           *
           * Arriba está `TarjetaDeHoy`: el paso del día, con su título, su
           * duración, con qué sale y el botón «Empezar». Y acá abajo la
           * primera fila decía «Tu sesión del Camino · 20-30 min · el plato
           * del día» y llevaba al mismo lugar.
           *
           * Era la misma cosa dos veces, con dos nombres y dos formas, en la
           * pantalla que tiene que contestar UNA pregunta. Y la repetición
           * empujaba el botón de arriba abajo del pliegue: lo único que esta
           * pantalla existe para lograr quedaba cortado.
           *
           * Ahora la fila aparece SOLO cuando no hay tarjeta —porque ya hizo
           * su sesión, o porque hoy no hay— que es cuando hace falta decir
           * algo sobre ella. Y los números salen de la posición, así agregar
           * o sacar un movimiento no deja una lista numerada 1, 3, 4.
           */
          const hayTarjeta = Boolean(data.tareasHoy[0]);
          const movimientos: { titulo: string; meta: string; done?: boolean; onClick?: () => void }[] = [];
          if (!hayTarjeta) {
            movimientos.push({
              titulo: 'Tu jornada del Camino',
              meta: sesionHecha ? 'Hecha — hoy avanzaste' : '20-30 min · el plato del día',
              done: sesionHecha,
              onClick: () => setCurrentPage('roadmap'),
            });
          }
          if (sistemaVivo) {
            movimientos.push({
              titulo: '10 minutos de campo',
              meta: 'Responde a tus interesados y registra en Mi Clínica — y vuelve: el Camino te espera',
              onClick: () => window.open('https://mcd-eight.vercel.app', '_blank'),
            });
          }
          /*
           * ═══ EL DÍA SIGUIENTE VIENE CON EL TRABAJO DE SU CUELLO ═══
           *
           * Hasta acá el diagnóstico del viernes moría en su tarjeta: el
           * cliente leía «tu cuello es el cierre» y el día siguiente la app
           * abría igual que el día 3. Medir sin que la medición cambie el día
           * siguiente es un tablero decorativo.
           *
           * Solo aparece si cargó la semana y hay un cuello: a quien va en
           * ritmo la app ya le dijo que no cambie nada, y ponerle un
           * movimiento sería contradecirse en la misma pantalla.
           */
          const cuello = sistemaVivo ? trabajoDeHoy(proximoHito?.diaPrograma ?? 30) : null;
          if (cuello) {
            movimientos.push({
              titulo: cuello.titulo,
              meta: cuello.meta,
              onClick: () => setCurrentPage(cuello.destino),
            });
          }
          movimientos.push({
            titulo: 'Tu pregunta al Mentor',
            meta: mentorRestantes > 0
              ? `Si algo te frena · te quedan ${mentorRestantes} esta semana`
              : 'Sin consultas esta semana — el lunes se renuevan',
            onClick: () => setCurrentPage('coach'),
          });
          /*
           * El cierre del día solo entra cuando se puede tocar. Antes se
           * dibujaba siempre, y hasta el día 5 decía «Se abre al sellar tu
           * precio» sin ser tocable: una fila que ocupa lugar, no hace nada,
           * y le cuenta al que recién entra algo que todavía no le sirve.
           */
          if (diarioAbierto) {
            movimientos.push({
              titulo: 'El cierre del día',
              meta: '3 min · tu Diario alimenta a tu Mentor',
              onClick: () => setCurrentPage('diario'),
            });
          }
          return (
            <>
            {movimientos.length > 0 && (
            <div className="card-panel p-5">
              <p className="text-[15px] font-bold uppercase tracking-[0.16em] text-goldhi">
                {hayTarjeta ? 'Y después' : 'Tu jornada de hoy'}
              </p>
              {/*
                LA JORNADA DE CUATRO HORAS SE DICE CUANDO ES VERDAD.

                «Cuatro horas: dos de atender, una de construir y una de
                dirigir» es el marco del día y se decidió a propósito. Lo que
                no se sostiene es decirlo encima de la tarjeta de hoy: ahí la
                lista son los movimientos que quedan DESPUÉS de la sesión
                —una pregunta al Mentor, el cierre— y prometer cuatro horas
                arriba de dos filas es prometer lo que la pantalla no muestra.

                Así que el marco entra cuando la lista ES el día: cuando no
                hay tarjeta porque ya hizo su sesión o porque hoy no toca.
              */}
              {!hayTarjeta && (
                <p className="mt-1 text-[17px] text-cream/70">
                  Cuatro horas: dos de atender, una de construir y una de dirigir.
                </p>
              )}
              <div className="mt-3 space-y-2">
                {movimientos.map((m, i) => (
                  <Fila key={m.titulo} n={movimientos.length > 1 ? String(i + 1) : ''} done={m.done}
                    titulo={m.titulo} meta={m.meta} onClick={m.onClick} />
                ))}
              </div>
            </div>
            )}
            {sistemaVivo && <TableroNumeros dia={proximoHito?.diaPrograma ?? 30} clienteId={userId} />}
            {data.tareasHoy[1] && (
              <div className="card-panel p-5">
                <p className="text-[15px] font-bold uppercase tracking-[0.16em] text-goldhi">Mañana</p>
                <p className="mt-2 text-[19px] leading-snug text-cream">{VOC(data.tareasHoy[1].titulo)}</p>
                <p className="mt-1 text-[17px] text-cream/70">
                  {data.tareasHoy[1].tiempo_estimado} · hoy no hace falta pensarlo.
                </p>
              </div>
            )}
            </>
          );
        })()}
      </div>

      {/* El modal único vive en El Camino — el Dashboard navega (G2) */}
    </div>
  );
}

function DescansoInput({ onGuardar }: { onGuardar: (t: string) => void }) {
  const [t, setT] = React.useState('');
  const [ok, setOk] = React.useState(false);
  if (ok) return <p className="text-sm text-success">Guardado. Que siga el buen día. ✓</p>;
  return (
    <div className="flex flex-wrap gap-2">
      <input value={t} onChange={(e) => setT(e.target.value)} placeholder="Hoy… (una línea alcanza)"
        className="flex-1 min-w-[180px] bg-surface/50 border border-[var(--line, rgba(142,104,36,0.18))] rounded-xl px-3.5 py-2.5 text-[15px] text-cream placeholder:text-cream/35 focus:outline-none focus:border-gold/50 min-h-[44px]" />
      <button disabled={!t.trim()} onClick={() => { onGuardar(t.trim()); setOk(true); }}
        className="btn-primary text-[15px] font-bold px-4 rounded-xl disabled:opacity-40 min-h-[44px] shrink-0">Guardar</button>
    </div>
  );
}


/* ══════════════════ TRAER SU TRABAJO ══════════════════
 *
 * Para los clientes que vienen de Discord con sus manuales ya hechos. La
 * tarjeta aparece solo con la llave encendida por el equipo y hasta que la
 * termina: a un cliente nuevo, migrarse sería saltearse su propio Camino.
 */
function TraeTuTrabajo({ userId, onIr }: { userId?: string; onIr: () => void }) {
  const [mostrar, setMostrar] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let vivo = true;
    void miEstadoDeMigracion(userId)
      .then((e) => { if (vivo) setMostrar(e.habilitada && !e.migradoEn); })
      .catch(() => { /* sin llave no se muestra */ });
    return () => { vivo = false; };
  }, [userId]);

  if (!mostrar) return null;

  return (
    <div className="card-panel p-5 border-gold/30">
      <p className="text-[19px] font-bold text-cream">Trae tu trabajo</p>
      {/* LO QUE ESTA PANTALLA SÍ HACE.
          Decía «tu Camino queda al día», y este flujo no toca el Camino:
          carga su ADN. Prometer el Camino hace que el cliente abra sus
          sesiones esperando encontrarlas cerradas, y las encuentra abiertas.
          El día de su Camino lo decide el equipo. */}
      <p className="text-[17px] text-cream/75 mt-1 leading-relaxed">
        Ya tienes tu plan, tu método y tu oferta hechos. Tráelos y quedan cargados en
        tu ADN, que es de donde salen tus anuncios, tu página y tu campaña.
      </p>
      <button onClick={onIr}
        className="mt-3 w-full min-h-[44px] btn-primary rounded-xl text-[17px] font-bold">
        Empezar
      </button>
    </div>
  );
}
