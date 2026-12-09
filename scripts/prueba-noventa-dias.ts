/**
 * LOS NOVENTA DÍAS, ALINEADOS.
 *
 * ═══ QUÉ SE PROTEGE ═══
 *
 * Seis cosas que hacían que el cliente no pudiera llegar solo del punto A al
 * punto B, y que ahora están cerradas:
 *
 *   1. El calendario mandaba sobre el avance, así que a quien se atrasaba la
 *      app le hablaba de un camino que no era el suyo.
 *   2. Encender las campañas no cambiaba nada en la app.
 *   3. Las entregas del equipo estaban escritas y nadie las disparaba.
 *   4. Del día 50 al 90 el Camino casi no tenía contenido.
 *   5. Campañas ocupaba un destino un tercio del programa sin servir.
 *   6. El cliente no podía leer sus propios números.
 *
 * Correr con: npx tsx scripts/prueba-noventa-dias.ts
 */
import { readFileSync } from 'node:fs';
import { dondeVa, yaLlegoAlDia, faltaParaLlegar } from '../src/lib/diaPrograma';
import { diaDeLaProximaJornada, SEED_ROADMAP_V2 } from '../src/lib/roadmapSeed';
import { ENTREGAS, entregaPendiente, avisoAlCliente, tareaDelEquipo } from '../src/lib/entregasDelEquipo';
import { rubricaDe } from '../src/lib/rubricas';

let fallas = 0;
const ok = (c: boolean, q: string) => { console.log(c ? `✓ ${q}` : `✗ ${q}`); if (!c) fallas++; };
const codigoDe = (r: string) =>
  readFileSync(r, 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

/**
 * Una fecha de inicio que deja hoy en el día N, contada en LOCAL.
 *
 * Estaba con `toISOString()`, que da UTC: en UTC−3, de las 21:00 en adelante
 * la fecha saltaba al día siguiente y el cálculo daba uno menos. O sea que la
 * prueba pasaba de mañana y fallaba de noche, sin que nada hubiera cambiado.
 */
const fechaLocalISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const inicioParaDia = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - (n - 1));
  return fechaLocalISO(d);
};

// ── 1 · El día lo marca el trabajo ─────────────────────────────────────────
console.log('══ el día que manda ══');
const alDia = dondeVa(inicioParaDia(31), 31);
ok(alDia.diaDeTrabajo === 31 && alDia.alDia,
  'quien va al día ve el mismo número en el calendario y en el trabajo');

const atrasado = dondeVa(inicioParaDia(31), 15);
ok(atrasado.diaDeCalendario === 31, 'el calendario sigue diciendo 31');
ok(atrasado.diaDeTrabajo === 15, 'pero el día que manda es el 15: el de su próxima sesión');
ok(!atrasado.alDia && atrasado.diferencia > 0, 'y sabe cuántos días hábiles lleva de diferencia');
ok(!yaLlegoAlDia(atrasado, 29),
  'así que NO se le abre el montaje: leía «enciende tus campañas» sin tener la página');
ok(yaLlegoAlDia(alDia, 29), 'y a quien sí llegó, se le abre');

const adelantado = dondeVa(inicioParaDia(20), 31);
ok(yaLlegoAlDia(adelantado, 29),
  'quien adelantó trabajo no espera al almanaque: se ganó lo que se ganó');

const terminado = dondeVa(inicioParaDia(90), null);
ok(terminado.diaDeTrabajo === 90 && terminado.alDia,
  'sin próxima jornada, terminó el Camino y manda el calendario');

console.log('\n══ lo que se le dice al que falta ══');
ok(/jornadas/.test(faltaParaLlegar(atrasado, 29)),
  'se cuenta por JORNADAS: «faltan 3 días» no depende de él, «faltan 3 jornadas» se puede hacer hoy');
ok(/día 15/.test(faltaParaLlegar(atrasado, 29)),
  'y le dice cuál es su próxima');
ok(faltaParaLlegar(alDia, 29) === '', 'a quien ya llegó no se le dice nada');
ok(!/atras|retras|tarde/i.test(faltaParaLlegar(atrasado, 29)),
  'y en positivo: nunca «vas N días atrasado»');

// ── 2 · La próxima jornada sale de lo cerrado ──────────────────────────────
console.log('\n══ cuál es su próxima jornada ══');
ok(diaDeLaProximaJornada(new Set()) === 1, 'sin nada cerrado, la próxima es la del día 1');
const todas = new Set<string>();
for (const p of SEED_ROADMAP_V2) for (const m of p.metas) todas.add(`${p.numero}-${m.codigo}`);
ok(diaDeLaProximaJornada(todas) === null, 'con todo cerrado, no hay próxima');

// ── 3 · La navegación no se mueve ──────────────────────────────────────────
//
// ACÁ HABÍA TRES ASERCIONES SOBRE «EL CUARTO DESTINO».
//
// La barra tenía cinco lugares y el cuarto cambiaba con el avance: decía «Mi
// ADN» hasta el día 29 y «Campañas» desde ahí. La intención era no gastar un
// lugar en algo que todavía dice «todavía no». El efecto era que la
// navegación se movía debajo del cliente, y lo que aprendió a encontrar
// dejaba de estar.
//
// Ahora son cuatro fijos y `destinoDelMomento.ts` no existe. Campañas vive
// dentro de El Camino, que es de lo que es parte: se usa EL día que toca
// montar, no cualquier día.
console.log('\n══ la navegación no se mueve ══');
const nav = codigoDe('src/components/BottomTabBar.tsx');
ok(!/destinoQueCambia/.test(nav),
  'la barra no cambia con el avance: lo que aprendiste a encontrar sigue donde estaba');
ok((nav.match(/id: '[a-z]+', label:/g) ?? []).length === 4,
  'y son cuatro, los mismos en el teléfono y en la computadora');

// ── 4 · Las entregas del equipo ────────────────────────────────────────────
console.log('\n══ las entregas ══');
ok(ENTREGAS.length === 3, 'son tres: el alta, los sitios, y las automatizaciones');
ok(ENTREGAS.every((e) => e.queSeEntrega.length >= 3 && e.queDesbloquea.trim()),
  'cada una dice qué se instala y qué va a poder hacer el cliente cuando esté');
ok(entregaPendiente(5, []) !== null && entregaPendiente(5, [])!.dia === 0,
  'quien va por el día 5 tiene pendiente el alta');
ok(entregaPendiente(5, [0]) === null,
  'y con el alta hecha, nada más hasta el día 11');
ok(entregaPendiente(12, [0])!.dia === 11, 'en el día 12 toca la entrega 2');
ok(entregaPendiente(31, [0, 11])!.dia === 29, 'y en el 31, la 3');

const av = avisoAlCliente(ENTREGAS[1]);
ok(av.titulo.includes('Entrega 2') && /vas a poder/.test(av.descripcion),
  'al cliente se le dice qué recibe y qué va a poder hacer');
const tr = tareaDelEquipo(ENTREGAS[2], 'Rosana');
ok(tr.titulo.startsWith('Rosana') && tr.descripcion.includes('WhatsApp'),
  'y al equipo le llega ejecutable, con el nombre adelante');

const cron = codigoDe('api/cron/alarmas-inactividad.ts');
ok(/entregaPendiente\(diaDeTrabajo/.test(cron),
  'el cron las dispara por el día del TRABAJO: montarle los formularios a quien no escribió su oferta es trabajo que se hace dos veces');
ok(/clave: `entrega-\$\{e\.dia\}`/.test(cron),
  'y queda la clave, para que no salga dos veces');
ok(/crear_tarea_del_sistema/.test(cron),
  'la tarea entra en la lista de quien la tiene que hacer');

// ── 5 · La segunda mitad del Camino ────────────────────────────────────────
console.log('\n══ los días 50 al 90 ══');
const seed = JSON.parse(readFileSync('src/lib/roadmap.seed.json', 'utf-8')) as {
  jornadas: Array<{ dia: number; tipo: string; minutos: number; titulo: string; pasos: string[]; dias_sumados?: number[] }>;
};
const tramo = seed.jornadas.filter((j) => j.dia >= 50 && j.dia <= 90);
const minutos = tramo.reduce((t, j) => t + (j.minutos || 0), 0);
ok(minutos >= 1000, `${minutos} minutos de trabajo en el tramo (eran 735)`);
// Las doce que entraron en días que estaban vacíos. Desde la semana de tres
// (9 dic 2026) viven sumadas a la jornada de al lado: ninguna se perdió.
const DIAS_NUEVOS = [51, 53, 54, 58, 60, 61, 65, 67, 68, 72, 74, 79];
const conTrabajo = new Set(tramo.filter((j) => j.tipo !== 'campo')
  .flatMap((j) => [j.dia, ...(j.dias_sumados ?? [])]));
ok(DIAS_NUEVOS.every((d) => conTrabajo.has(d)), 'las doce siguen en el Camino, sumadas a su jornada');
ok(tramo.filter((j) => j.tipo !== 'campo').every((j) => j.pasos.length >= 1),
  'cada una trae sus pasos: una sesión sin pasos es un título');

// La semana de tres: lunes, miércoles y viernes. Martes, jueves y el fin de
// semana quedan libres para atender (la graduación del 90 cae en sábado).
const DIA_SEMANA = (d: number) => (d - 1) % 7; // 0 = lunes
ok(tramo.filter((j) => j.tipo !== 'campo' && j.dia !== 90).every((j) => [0, 2, 4].includes(DIA_SEMANA(j.dia))),
  'del 50 al 89 se trabaja lunes, miércoles y viernes');
ok(tramo.filter((j) => j.tipo === 'campo').length >= 20,
  'y quedan días enteros libres para atender');

console.log('\n══ y cada una se puede juzgar ══');
for (const cod of ['P9B.d53', 'P9B.d58', 'P9B.d61', 'P9B.d67', 'P9B.d79']) {
  const r = rubricaDe(cod);
  ok(!!r && r.criterios.length >= 3 && !!r.descalificador && !!r.donde_se_arregla,
    `${cod}: criterios, descalificador y a dónde se manda si no sale`);
}

// ── 6 · El cambio de etapa ─────────────────────────────────────────────────
console.log('\n══ el día que enciende ══');
const dash = codigoDe('src/pages/Dashboard.tsx');
const tab = codigoDe('src/components/TableroDeLaSemana.tsx');
const mont = codigoDe('src/components/campanas/MontajeCupos.tsx');
ok(/yaEncendio\(\)/.test(dash) && /<TableroDeLaSemana/.test(dash),
  'la pantalla de Hoy abre con sus números desde que enciende');
ok(/paises=\{paisesDelCliente\}/.test(dash),
  'y juzga el costo contra la banda de SUS países, no la de México');
ok(/encontrarDomino\(cadena\)/.test(tab),
  'con la frase que dice dónde se corta: seis números sin eso son seis números');
ok(/PanelDeCeremonia/.test(mont) && /Cambia tu etapa/.test(mont),
  'y el momento está marcado: hasta hoy construiste, desde hoy sostienes');

const mig = readFileSync('supabase/migrations/20261021_sus_numeros_son_suyos.sql', 'utf-8');
ok(/cliente_id = auth\.uid\(\)/.test(mig),
  'el cliente puede leer sus propios números: la tabla solo la leía el equipo');
ok(/Cada uno carga sus propios números/.test(mig),
  'y no puede escribirle los números a otro');

console.log(`\n${fallas === 0 ? '✓ TODO EN VERDE' : `✗ ${fallas} FALLAS`}`);
process.exit(fallas === 0 ? 0 : 1);
