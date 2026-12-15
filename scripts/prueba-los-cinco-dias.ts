/**
 * LOS CINCO DÍAS DEL QUE COMPRA SOLO
 *
 * ═══ QUÉ CUIDA ═══
 *
 * Javo pidió el 9 de noviembre una sola cosa para hoy: que lo básico funcione.
 * Que el que compra en la página entre solo, que esos cinco días corran sin
 * trabas y sin pisarse, y que lo que la página promete sea lo que la app abre.
 *
 * La página dice, textual: «Los 8 libros y los cinco primeros días de mi app.»
 * Eso es una promesa medible, y esta lente la mide contra el Camino de verdad.
 *
 * ═══ QUÉ SE ENCONTRÓ AL MEDIRLO ═══
 *
 * La primera tarjeta del Camino es el día 0, «Entrega técnica y llamada de
 * bienvenida», y su evidencia dice **«Se marca solo: primer ingreso.»** No se
 * marcaba sola: nadie en toda la app escribía esa fila. Quien compraba por la
 * página —solo, sin llamada de nadie— veía arriba de su Camino una tarea de
 * una llamada que no existió y que no podía cerrar. No le trababa el avance
 * (`dondeVa` hace `Math.max(1, …)`), pero le quedaba abierta para siempre.
 * Lo cierra `elPrimerIngreso.ts`, y acá se cuida que siga pasando.
 *
 * Dos sustos que NO eran bugs, y quedan anotados para que nadie los vuelva a
 * «arreglar»: el día 5 activa el freno `F-PRECIO` y ninguna jornada lo
 * levanta —se abre por su condición, `oferta.precio >= numeros.precio_digno`,
 * que es como funciona ese tipo de freno—; y `planDe({plan:'blanco'})`
 * devuelve 'completo' porque 'blanco' va en `plan_comercial`, no en `plan`:
 * son dos columnas distintas a propósito.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pilarDelDia, codigoDelDia, roadmap } from '../src/lib/roadmapSeed';
import { PILAR_MAX, planDe } from '../src/lib/planes';
import { estacionDelDia } from '../src/lib/estaciones';
import { jornadaDelPrimerIngreso, DIA_DEL_PRIMER_INGRESO } from '../src/lib/elPrimerIngreso';
import { DIAS_DE_ACCESO } from '../src/lib/laVentanaDeAcceso';

const raiz = join(import.meta.dirname, '..');
let fallas = 0;
const mal = (m: string) => { fallas += 1; console.log(`  ✗ ${m}`); };
const bien = (m: string) => console.log(`  ✓ ${m}`);

/** Los cinco días que la página promete. */
const LOS_CINCO = [1, 2, 3, 4, 5];
/** Los días de calendario de la ventana, que dicen el alta y el webhook. */
const DIAS_DE_LA_VENTANA = 21;

console.log('\n── los cinco días del que compra solo ──');

/* ── 1 · La entrada abre exactamente los cinco días ──
 *
 * Ni cuatro ni seis. Uno menos y la página promete algo que no entrega; uno
 * más y el siguiente escalón ya no tiene nada que ofrecerle, que es el
 * agujero por el que el turno 8 encontró los noventa días regalados.
 */
const plan = planDe({ plan: 'ELNUMERO' } as never);
const abiertos: number[] = [];
for (let d = 1; d <= roadmap.dias; d += 1) {
  const p = pilarDelDia(d);
  if (p !== null && p <= PILAR_MAX[plan]) abiertos.push(d);
}
if (plan !== 'blanco') mal(`el que entra por la entrada queda en '${plan}' y no en 'blanco'`);
if (JSON.stringify(abiertos) !== JSON.stringify(LOS_CINCO)) {
  mal(`la entrada abre los días ${abiertos.join(', ')} y la página promete los cinco primeros`);
} else {
  bien('la entrada abre los días 1 al 5, que es lo que promete la página');
}

/* ── 2 · La ventana de calendario es UNA SOLA declaración ──
 *
 * Antes esta comprobación buscaba el número a mano en cada ruta, y pasaba en
 * verde porque las dos rutas automáticas decían 21. Lo que no miraba era el
 * tercer lugar donde el número estaba escrito: el botón del Admin, que daba
 * 7 días —y que es el ÚNICO camino que se usa mientras GHL no esté conectado,
 * así que era el único número que llegaba al cliente—.
 *
 * Por eso ahora no cuenta números repetidos: pide que haya uno solo y que los
 * tres lugares lo lean. Un número que vive en un lugar no puede desfasarse.
 */
if (DIAS_DE_ACCESO.blanco !== DIAS_DE_LA_VENTANA) {
  mal(`la entrada da ${DIAS_DE_ACCESO.blanco} días de ventana y la página promete ${DIAS_DE_LA_VENTANA}`);
}
/**
 * ¿Este archivo llega a `laVentanaDeAcceso`, directo o por lo que importa?
 *
 * Se mira el IMPORT, no el nombre suelto: los tres archivos lo nombran en sus
 * comentarios para explicar por qué existe, y con el nombre suelto esta
 * comprobación se quedaba verde al sacar el import de verdad.
 *
 * Y se SIGUE LA CADENA, no sólo el import de arriba. El 18 de noviembre
 * `ghl-webhook` dejó de importarlo directo: lo que abre cada oferta se mudó a
 * `loQueAbreElPago` —para que `alta-numero` resolviera un cobro con la misma
 * declaración en vez de una copia—, y es ese módulo el que lee la ventana.
 * Esta comprobación se puso roja ahí, y tenía razón en mirar y motivo
 * equivocado: el número seguía siendo uno solo, un salto más allá. Pedir el
 * import directo obligaría a cada ruta a importar la ventana aunque no la
 * use, que es justo la copia que la declaración única vino a evitar.
 *
 * Lo que no cambia es qué se prohíbe: un número de días escrito a mano. Eso
 * se mira abajo, archivo por archivo, sin cadena.
 */
function llegaALaVentana(relativo: string, vistos = new Set<string>()): boolean {
  if (vistos.has(relativo) || vistos.size > 20) return false;
  vistos.add(relativo);
  let t: string;
  try { t = readFileSync(join(raiz, relativo), 'utf8'); } catch { return false; }
  if (/from\s+'[^']*laVentanaDeAcceso(?:\.js)?'/.test(t)) return true;
  // Los imports relativos de este archivo, resueltos contra su carpeta.
  for (const m of t.matchAll(/from\s+'(\.[^']*)'/g)) {
    const crudo = m[1].replace(/\.js$/, '');
    const carpeta = relativo.split('/').slice(0, -1).join('/');
    for (const ext of ['.ts', '.tsx']) {
      const destino = join(carpeta, crudo + ext).replace(/\\/g, '/');
      if (llegaALaVentana(destino, vistos)) return true;
    }
  }
  return false;
}

for (const arch of ['api/alta-numero.ts', 'api/ghl-webhook.ts', 'src/pages/Admin.tsx'] as const) {
  const t = readFileSync(join(raiz, arch), 'utf8');
  if (!llegaALaVentana(arch)) {
    mal(`${arch} no llega a \`laVentanaDeAcceso\`, ni directo ni por lo que importa: tiene su propio número`);
  }
  /* Y que no quede uno escrito a mano al lado del que se importa. */
  const aMano = /(\b(?:7|14|21|30|45|60|90)\b)\s*\*\s*86400000/.exec(t);
  if (aMano) mal(`${arch} todavía calcula una ventana a mano: ${aMano[0]}`);
}
bien(`la ventana es una sola declaración de ${DIAS_DE_ACCESO.blanco} días, y la leen las dos rutas de pago y el Admin`);

/* ── 3 · La primera tarjeta se cierra sola, como dice su evidencia ── */
const j0 = jornadaDelPrimerIngreso();
if (!j0) {
  mal(`no se encuentra la jornada del día ${DIA_DEL_PRIMER_INGRESO}`);
} else {
  const app = readFileSync(join(raiz, 'src/App.tsx'), 'utf8');
  if (!/marcarPrimerIngreso\(/.test(app)) {
    mal('nadie llama a marcarPrimerIngreso: la primera tarjeta queda abierta para siempre');
  } else {
    bien(`la entrega técnica (${j0.clave}) se cierra en el primer ingreso`);
  }
}

/* ── 4 · Cada uno de los cinco días tiene con qué trabajarse ──
 *
 * Un día abierto y vacío es peor que un día cerrado: el cliente lo abre, no
 * encuentra qué hacer, y lo que aprende es que la app no está terminada.
 */
const porDia = new Map(roadmap.jornadas.map((j) => [j.dia, j]));
const entrenadores = new Set(roadmap.agentes.map((a) => a.id));
for (const d of LOS_CINCO) {
  const j = porDia.get(d);
  if (!j) { mal(`el día ${d} no existe en el Camino`); continue; }
  if (!j.titulo?.trim()) mal(`el día ${d} no tiene título`);
  if ((j.pasos ?? []).length === 0) mal(`el día ${d} no tiene pasos: se abre vacío`);
  if ((j.evidencias ?? []).length === 0) mal(`el día ${d} no pide ninguna evidencia`);
  for (const e of j.evidencias ?? []) {
    if (!e.pide?.trim()) mal(`el día ${d} pide una evidencia sin decir qué subir`);
  }
  if ((j.adn_escribe ?? []).length === 0) mal(`el día ${d} no escribe nada en el ADN`);
  if (j.agente && !entrenadores.has(j.agente)) {
    mal(`el día ${d} usa el entrenador «${j.agente}», que no existe en el seed`);
  }
  if (!codigoDelDia(d)) mal(`el día ${d} no tiene código: su video no se puede atar`);
  const est = estacionDelDia(d);
  if (est?.id !== 'lago') mal(`el día ${d} cae en ${est?.nombre ?? 'ninguna estación'} y los cinco son El lago`);
}
bien('los cinco días tienen título, pasos, evidencia con lo que pide, ADN y entrenador');
bien('los cinco caen en El lago, que es el libro que se lee con ellos');

/* ── 4b · La app no escribe el precio de la entrada en ningún lado ──
 *
 * La app no cobra: abre acceso. El precio de la entrada lo pone la página que
 * la vende, y vive en el repo `landings`. Escrito también acá, se desfasa sin
 * que nadie se entere: el 11 de noviembre había catorce comentarios en siete
 * archivos diciendo «$27», que fue el precio hace tiempo. Ninguno llegaba a
 * una pantalla, y aun así alcanzó para que el mapa anotara un conflicto de
 * precios que no existía.
 *
 * Los precios de la escalera sí viven en la app, en `cuadroTickets`, porque
 * los pinta ella. Esta comprobación mira sólo el de la entrada.
 *
 * Y mira el CÓDIGO, no los comentarios. En su primera corrida se marcó a sí
 * misma: el comentario de arriba nombra el 97 y el 27 justamente para contar
 * qué se corrigió. Un comentario no llega a ninguna pantalla; lo que hay que
 * impedir es que el número vuelva al código. Los saltos de línea se conservan
 * —el comentario se vacía, no se borra— para que el número de línea que
 * imprime sea el de verdad.
 */
const soloCodigo = (t: string) => t
  .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
  .replace(/^(\s*)\/\/.*$/gm, '$1');

function bajoSrc(dir: string): string[] {
  const out: string[] = [];
  for (const e of readdirSync(join(raiz, dir), { withFileTypes: true })) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) out.push(...bajoSrc(p));
    else if (/\.tsx?$/.test(e.name)) out.push(p);
  }
  return out;
}

/* Los dos órdenes, porque se escribe de las dos formas: «97 USD» y «USD 97».
   La primera versión solo miraba el primero y el test de mordida lo encontró. */
const ENTRADA_A_MANO = /\$\s?(?:27|97)\b|\b(?:27|97)\s?USD\b(?!\s+por mes)|\bUSD\s?(?:27|97)\b/;
const conPrecio: string[] = [];
for (const f of bajoSrc('src')) {
  const codigo = soloCodigo(readFileSync(join(raiz, f), 'utf8'));
  codigo.split('\n').forEach((l, i) => {
    if (ENTRADA_A_MANO.test(l)) conPrecio.push(`${f}:${i + 1}  ${l.trim().slice(0, 70)}`);
  });
}
if (conPrecio.length) {
  mal(`${conPrecio.length} lugar(es) escriben el precio de la entrada, que es de la página:`);
  for (const c of conPrecio.slice(0, 6)) console.log(`      ${c}`);
} else {
  bien('la app no escribe el precio de la entrada: lo pone la página que la vende');
}

/* ── 5 · El día 5 sella el precio y deja con qué cobrar ──
 *
 * Es el día que la página vende («el lunes cobras tu precio nuevo») y el que
 * sella el ADN. Si deja de escribir el precio digno, el freno F-PRECIO del
 * día 10 se queda sin contra qué comparar y la oferta puede salir más barata
 * que la hora del cliente.
 */
const d5 = porDia.get(5);
for (const campo of ['numeros.precio_digno', 'sistema.link_pago']) {
  if (!(d5?.adn_escribe ?? []).includes(campo)) {
    mal(`el día 5 ya no escribe ${campo}`);
  }
}
bien('el día 5 sella el precio digno y deja su enlace de pago');

/* ── 6 · Los frenos que se activan dentro de los cinco días se pueden abrir ──
 *
 * Un freno se abre de dos formas: porque una jornada lo levanta, o por su
 * propia condición. Lo que no puede pasar es que no tenga ninguna de las dos
 * —ahí queda puesto para siempre y el Camino se corta sin que nadie entienda
 * por qué—.
 */
const frenos = new Map(roadmap.frenos.map((f) => [f.id, f]));
const levantanDespues = new Set(roadmap.jornadas.flatMap((j) => j.freno_levanta ?? []));
for (const d of LOS_CINCO) {
  for (const f of porDia.get(d)?.freno_activa ?? []) {
    const freno = frenos.get(f);
    if (!freno) { mal(`el día ${d} activa el freno «${f}», que no existe`); continue; }
    if (!freno.apertura?.trim() && !levantanDespues.has(f)) {
      mal(`el freno «${f}» se activa el día ${d} y nada lo abre: ni condición ni jornada`);
    }
  }
}
bien('todo freno que se activa en los cinco días tiene con qué abrirse');

console.log(fallas === 0
  ? '\n✓ los cinco días corren sin trabas\n'
  : `\n✗ ${fallas} fallo(s)\n`);
process.exit(fallas === 0 ? 0 : 1);
