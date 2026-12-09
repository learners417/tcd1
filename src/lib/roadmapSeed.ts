// datos/roadmapSeed.ts
// Tipos y export tipado del camino TCD.
// FUENTE ÚNICA: roadmap.seed.json — este archivo no duplica datos, los tipa.
// Para cambiar el camino: editar datos/generar_seed.py y correrlo. Nunca editar
// el JSON a mano.

import seed from './roadmap.seed.json'
import { esPasoDelCliente } from './diaPrograma.js'

// ── primitivas ──────────────────────────────────────────────────────────────

export type SetGrabacion =
  | 'montaña' | 'lago' | 'pizarra' | 'oficina' | 'pantalla' | 'voz'

export type EstadoPieza = 'NUEVO' | 'REGRABAR' | 'CERO' | 'MANTIENE'

export type TipoJornada =
  | 'entrega_tecnica' | 'sesion' | 'protocolo'
  | 'rodaje' | 'campo' | 'ciclo' | 'cierre'

export type TipoEvidencia =
  | 'numero' | 'texto' | 'imagen' | 'url' | 'archivo' | 'evento'

export type EstadoJornada =
  | 'pendiente' | 'en_curso' | 'evidencia' | 'en_revision'
  | 'a_corregir' | 'completa' | 'frenada' | 'campo'

export type EstadoEvidencia =
  | 'pendiente' | 'en_revision' | 'aprobada' | 'a_corregir'

export type AgenteId =
  | 'espejo' | 'critico' | 'escriba' | 'camara'
  | 'sparring' | 'tablero' | 'arquitecto' | 'estratega'

export type CinturonId =
  | '10gup' | '9gup' | '8gup' | '7gup' | '6gup' | '5gup'
  | '4gup' | '3gup' | '2gup' | '1gup' | '1dan'

export type FrenoId =
  | 'F-ORDEN' | 'F-PAGINA' | 'F-RODAJE' | 'F-14DIAS' | 'F-TABLERO'
  | 'F-COMPRA' | 'F-PRECIO' | 'F-ADN' | 'F-ORGANICO'

export type RamaTrafico = 'frio' | 'tibio'

// ── entidades del seed ──────────────────────────────────────────────────────

export interface Sistema {
  n: 1 | 2 | 3 | 4 | 5
  nombre: string
  dias: string
}

export interface Pieza {
  codigo: string
  titulo: string
  dia: number
  sistema: number
  set: SetGrabacion
  minutos: number
  estado: EstadoPieza
}

export interface Tutorial {
  codigo: string
  titulo: string
  dia: number
  minutos: number
  donde: 'TCD' | 'MCD' | 'Sistema' | 'Meta' | 'Celular'
}

export interface Cinturon {
  id: CinturonId
  nombre: string
  color: string
  punta: string | null
  dia: number
  significado: string
  forma: string
  /** true = depende de que alguien pague. Se otorga cuando ocurre, no por fecha */
  en_ventana: boolean
  /** Derivados al cargar. No están en el JSON y no lo ensucian. */
  orden: number
  metafora: string
  emoji: string
}

export interface Agente {
  id: AgenteId
  nombre: string
  /** En qué entrena. */
  rol?: string
  dia?: number
  /** El día en que suele abrirse. El que abre de verdad es su evidencia. */
  dia_estimado: number
  se_abre_con: string
}

export interface Freno {
  id: FrenoId
  regla: string
  apertura: string
  mensaje: string | null
}

export interface Evidencia {
  /** true = depende de que otro pague. No traba el camino: espera el grado. */
  del_mercado?: boolean
  tipo: TipoEvidencia
  nombre: string
  /** La regla con la que el sistema revisa. NUNCA se le muestra al cliente. */
  valida: string
  /** Lo que la app le pide al cliente, en sus palabras. */
  pide: string
}

/**
 * LA PAUSA DE 5 · una práctica de cinco minutos con su nivel de evidencia.
 *
 * La marca es la del libro y no es decoración: ● sólido (metaanálisis o
 * ensayos grandes), ◐ prometedor (estudios chicos o uno solo), ○ juego o
 * tradición. Lo que no tiene marca no es un dato, así que la app muestra la
 * marca junto al nombre y nunca el nombre solo.
 */
export interface Pausa {
  id: string
  nombre: string
  marca: '●' | '◐' | '○'
  base: string
}

/**
 * LA LECCIÓN DEL DÍA · el hilo de adentro.
 *
 * Es la lección del libro de la estación que se lee ese día. El número y el
 * título no cambian nunca —19 videos del rodaje los nombran y muestran el
 * libro abierto en esa página—: lo único que cambia es el día en que cae.
 * Un día puede traer dos: la semana 1 lee dos por día, y los sábados 6 y 13
 * también.
 */
export interface LeccionDelDia {
  /** El libro de la estación: hoy solo el lago; las otras cuatro llegan. */
  libro: string
  numero: number
  titulo: string
  /** El freno que esa lección trabaja. */
  freno: string
  /** Id de la pausa en el repertorio, o null si esa lección no trae. */
  pausa: string | null
  /** La pausa como la dice esa lección («Seis por minuto, antes de escribirlo»). */
  pausa_dicha: string | null
  logro: string
}

/**
 * El libro de cada estación, como lo nombran los libros y la home.
 *
 * Hoy el seed solo trae lecciones del lago: las otras cuatro tablas las pasa
 * LIBROS cuando cierre cada libro. Si llega un id que no está acá, la
 * pantalla muestra el id tal cual en vez de quedarse muda.
 */
export const NOMBRE_DEL_LIBRO: Record<string, string> = {
  lago: 'El lago',
  montana: 'La montaña',
  viento: 'El viento',
  rio: 'El río',
  bosque: 'El bosque',
}

/** La pausa de un día: la del repertorio, más cómo la dice su lección. */
export interface PausaDelDia extends Pausa {
  dicha: string
}

export interface Jornada {
  dia: number
  tipo: TipoJornada
  titulo: string
  sistema: number | null
  minutos: number
  piezas: string[]
  tutoriales: string[]
  agente: AgenteId | null
  manual: string | null
  acceso: string | null
  pasos: string[]
  evidencias: Evidencia[]
  adn_escribe: string[]
  freno_activa: FrenoId[]
  freno_levanta: FrenoId[]
  cinturon: CinturonId | null
  jornada_larga: boolean
  /**
   * true = toda su evidencia depende de que otro pague. El paso se puede dar
   * igual y lo que queda pendiente es el grado, no el camino.
   */
  avanza_sin_evidencia?: boolean
  /** La semana de tres: los días que se sumaron a esta jornada. */
  dias_sumados?: number[]
  /** Cuántos días de trabajo de antes trae (1 si no se sumó nada). */
  dias_de_trabajo?: number
  acciones_campo: string[]
  nota: string | null
  /** Lo que se lleva, en una línea. */
  lleva?: string | null
  /** La lectura que devuelve la app al subir la evidencia. */
  veredicto?: string | null
  /**
   * CUÁNTOS pasos tiene el día. El nombre engaña y por eso está escrito acá:
   * el generador lo llena con `len(pasos)`, no con el índice del paso que
   * produce la evidencia. Leerlo como índice da siempre el último.
   */
  paso_esencial: number | null
  /** Adentro · la lección del libro de ese día. Vacío mientras LIBROS no la pase. */
  leccion: LeccionDelDia[]
  /** Adentro · la pausa de 5 de ese día, con su marca. */
  pausa: PausaDelDia | null
  /** Afuera · la micro-tarea opcional de 10 min, solo los días sin nada visible. */
  paso_afuera: string | null
  /**
   * Cómo se empieza cada tarea de este día. Va por posición: micro[i] son
   * los micro pasos de pasos[i], y el generador se planta si no coinciden.
   *
   * Los días sin tarea —fines de semana, días de atender, la graduación—
   * no traen el campo.
   */
  micro?: string[][]
}

export interface Roadmap {
  version: string
  idioma: string
  dias: number
  promesa: { consultantes: number; jornada_horas: number; dias_semana: number }
  sistemas: Sistema[]
  piezas: Pieza[]
  tutoriales: Tutorial[]
  cinturones: Cinturon[]
  agentes: Agente[]
  frenos: Freno[]
  /** El repertorio de pausas, una sola vez. */
  pausas: Pausa[]
  jornadas: Jornada[]
}

// ── export ──────────────────────────────────────────────────────────────────

/** Emoji por grado. Es presentación, no dato: sale del orden de la planta. */
const EMOJI_GRADO = [
  '\u{1F311}', '\u{1F330}', '\u{1F331}', '\u{1F33F}', '\u{1F33E}', '\u{1F33B}',
  '\u{1F333}', '\u{1F334}', '\u{1F344}', '\u{1F340}', '\u{1F332}',
]

const crudo = seed as unknown as Omit<Roadmap, 'cinturones'> & {
  cinturones: Omit<Cinturon, 'orden' | 'metafora' | 'emoji'>[]
}

export const roadmap: Roadmap = {
  ...crudo,
  cinturones: crudo.cinturones.map((c, i) => ({
    ...c,
    orden: i + 1,
    metafora: c.significado,
    emoji: EMOJI_GRADO[i] ?? EMOJI_GRADO[EMOJI_GRADO.length - 1],
  })),
}

// ── índices, para no recorrer el array en cada render ────────────────────────

export const jornadaPorDia = new Map<number, Jornada>(
  roadmap.jornadas.map(j => [j.dia, j]),
)

export const piezaPorCodigo = new Map<string, Pieza>(
  roadmap.piezas.map(p => [p.codigo, p]),
)

export const tutorialPorCodigo = new Map<string, Tutorial>(
  roadmap.tutoriales.map(t => [t.codigo, t]),
)

export const cinturonPorId = new Map<CinturonId, Cinturon>(
  roadmap.cinturones.map(c => [c.id, c]),
)

export const agentePorId = new Map<AgenteId, Agente>(
  roadmap.agentes.map(a => [a.id, a]),
)

export const frenoPorId = new Map<FrenoId, Freno>(
  roadmap.frenos.map(f => [f.id, f]),
)

// ── helpers ─────────────────────────────────────────────────────────────────

/** La jornada de hoy. Siempre existe entre 0 y 90. */
export const jornadaDe = (dia: number): Jornada | undefined =>
  jornadaPorDia.get(dia)

/** El día siguiente con contenido, para la línea "Mañana" de la pantalla Hoy. */
export const jornadaSiguiente = (dia: number): Jornada | undefined => {
  for (let d = dia + 1; d <= roadmap.dias; d++) {
    const j = jornadaPorDia.get(d)
    if (j) return j
  }
  return undefined
}

/** El grado que corresponde a un día, si ese día otorga uno. */
export const cinturonDeDia = (dia: number): Cinturon | undefined => {
  const id = jornadaPorDia.get(dia)?.cinturon
  return id ? cinturonPorId.get(id) : undefined
}

/** Agentes abiertos a un día dado. El desbloqueo real lo valida la evidencia. */
export const agentesHasta = (dia: number): Agente[] =>
  roadmap.agentes.filter(a => (a.dia ?? a.dia_estimado) <= dia)

/** Frenos activos a un día dado, según lo que activa y levanta cada jornada. */
export const frenosActivos = (dia: number): FrenoId[] => {
  const activos = new Set<FrenoId>()
  for (let d = 0; d <= dia; d++) {
    const j = jornadaPorDia.get(d)
    if (!j) continue
    j.freno_activa.forEach(f => activos.add(f))
    j.freno_levanta.forEach(f => activos.delete(f))
  }
  return [...activos]
}

/** Minutos de la jornada. Para el chip de duración de la tarjeta de hoy. */
export const minutosDe = (dia: number): number =>
  jornadaPorDia.get(dia)?.minutos ?? 0

/** Las cuatro jornadas largas, para avisarlas con fecha desde la bienvenida. */
export const jornadasLargas = (): Jornada[] =>
  roadmap.jornadas.filter(j => j.jornada_larga)

/*
 * ACÁ VIVÍA `pasoEsencialDe`, Y DEVOLVÍA EL ÚLTIMO PASO SIEMPRE.
 *
 * Leía `j.paso_esencial` como si fuera el índice del paso que hay que hacer
 * cuando solo tienes quince minutos. No lo es: el generador lo escribe como
 * `len(r["pasos"])`, o sea CUÁNTOS pasos tiene el día. Leído como índice,
 * `pasos[paso_esencial - 1]` es siempre el último — y el último del día 5 es
 * «Si recién empiezas: escribe a quién no vas a atender», no «Sella el precio
 * y crea tu link de pago», que es para lo que existe ese día.
 *
 * No llegó a romper nada porque no lo llamaba nadie, archivo por archivo. Se
 * saca para que no lo llame el que venga a hacer el reenganche —«vuelves al
 * primer día sin terminar y haces solo su paso esencial»—, que es justo lo
 * que necesita este dato y lo que recibiría mal.
 *
 * Cuál es el paso esencial de cada día lo marca El Camino en papel, en
 * negrita. La app no lo puede deducir: lo pasa LIBROS.
 */

/** Total de trabajo del cliente, en minutos. Verificado: 4265 ≈ 71 horas. */
export const cargaTotal = (): number =>
  roadmap.jornadas.reduce((s, j) => s + j.minutos, 0)

// ── vista por pilares ───────────────────────────────────────────────────────
// Los componentes leen el camino agrupado por pilar. Esa estructura no está
// en el JSON: vive en supabase.ts (PILAR_ORDER / NIVEL_UMBRALES_V3), que es la
// que usa la base. Acá se cruzan las dos fuentes sin duplicar ninguna: el
// agrupamiento sale de los códigos de pieza (P4.3 → pilar P4) y todo lo demás
// se deriva de las jornadas. No hay datos nuevos.

import { PILAR_ORDER, NIVEL_UMBRALES_V3, type PilarId } from './supabase.js'

export interface RoadmapMeta {
  codigo: string
  titulo: string
  descripcion: string
  /** La nota del equipo. No se le muestra al cliente. */
  nota_equipo?: string
  /** La lectura que devuelve la app al subir la evidencia. */
  veredicto?: string
  orden: number
  dia_asignado: number
  tiempo_estimado: string
  /** Vocabulario de pantalla: decide qué componente Task se renderiza. */
  tipo: 'VIDEO' | 'COACH' | 'TAREA'
  /** El tipo real de la jornada en el seed. */
  tipo_jornada: TipoJornada
  sistema: number | null
  pasos: string[]
  /**
   * Cómo se empieza cada tarea: micro[i] son los micro pasos de pasos[i].
   * Reemplaza a `checklist`, que era una copia textual de `pasos` que no
   * dibujaba ninguna pantalla.
   */
  micro: string[][]
  agente: AgenteId | null
  usa_ia: boolean
  cinturon: CinturonId | null
  es_estrella: boolean
  /** El paso se cierra aunque la evidencia no llegue: la espera es del grado. */
  avanza_sin_evidencia: boolean
  /** La semana de tres: los días que se sumaron a esta jornada (vacío si ninguno). */
  dias_sumados: number[]
  adn_field: string | null
  adn_fields: string[]
  evidencia_requerida: Evidencia & { descripcion: string }
  evidencias: Evidencia[]
  coach_instruccion: string
  /** Sin origen en el seed: el video se identifica por su pieza. */
  video_youtube_id: string | null
  /** Sin origen en el seed. Queda vacío hasta que el generador lo produzca. */
  requiere_datos_de: string[]
  /** Los dos hilos de adentro y el de afuera. El del sistema son los `pasos`. */
  leccion: LeccionDelDia[]
  pausa: PausaDelDia | null
  paso_afuera: string | null
}

export interface RoadmapPilar {
  numero: number
  numero_orden: number
  id: PilarId
  nombre: string
  titulo: string
  subtitulo: string
  icon: string
  fase: number | null
  metas: RoadmapMeta[]
  es_hito: boolean
  hito_tipo: 'urgent' | 'checkpoint' | null
  hito_mensaje: string
  mentor_pregunta: string
  desbloqueo: string
  estrellas_requeridas: number
}

/** El pilar de una jornada, leído del prefijo de su primera pieza. */
const pilarDeJornada = (j: Jornada): PilarId | null => {
  for (const cod of j.piezas) {
    const m = /^(P\d+[A-C]?)\./.exec(cod)
    if (m && (PILAR_ORDER as string[]).includes(m[1])) return m[1] as PilarId
  }
  return null
}

/**
 * Jornadas agrupadas por tramo de grado. Los once grados tienen día de entrega,
 * y cada jornada cae en el tramo que cierra con el grado siguiente. Es el único
 * agrupamiento que el seed nuevo tiene de verdad: el arrastre por pieza dejaba
 * un pilar con un tercio del camino y cuatro vacíos.
 */
const agruparPorPilar = (): Map<PilarId, Jornada[]> => {
  const mapa = new Map<PilarId, Jornada[]>()
  PILAR_ORDER.forEach(p => mapa.set(p, []))
  const cortes = roadmap.cinturones.map(c => c.dia)
  for (const j of [...roadmap.jornadas].sort((a, b) => a.dia - b.dia)) {
    let tramo = cortes.findIndex(d => j.dia <= d)
    if (tramo === -1) tramo = cortes.length - 1
    mapa.get(PILAR_ORDER[tramo] ?? PILAR_ORDER[PILAR_ORDER.length - 1])!.push(j)
  }
  return mapa
}

const comoMeta = (
  j: Jornada, pilar: PilarId, i: number, usados: Set<string>,
): RoadmapMeta => ({
  // El día es único en todo el camino: garantiza que dos jornadas del mismo
  // pilar nunca compartan clave de progreso.
  codigo: (() => {
    const c = j.piezas.find(x => x.startsWith(pilar + '.'))
    if (c && !usados.has(c)) { usados.add(c); return c }
    return `${pilar}.d${j.dia}`
  })(),
  titulo: j.titulo,
  descripcion: j.lleva ?? '',
  nota_equipo: j.nota ?? '',
  veredicto: j.veredicto ?? '',
  orden: i + 1,
  dia_asignado: j.dia,
  tiempo_estimado: `${j.minutos} min`,
  // Una jornada con entrenador se practica CON ÉL (COACH). Antes se marcaba
  // como HERRAMIENTA y se le pasaba el id del entrenador al catálogo de
  // herramientas: ninguna existía con ese id, así que el panel quedaba vacío
  // en las 31 jornadas con entrenador.
  tipo:
    j.agente !== null ? 'COACH'
    : j.piezas.length > 0 ? 'VIDEO'
    : j.tipo === 'sesion' ? 'COACH'
    : 'TAREA',
  tipo_jornada: j.tipo,
  sistema: j.sistema,
  pasos: j.pasos,
  micro: j.micro ?? [],
  agente: j.agente,
  usa_ia: j.agente !== null,
  cinturon: j.cinturon,
  es_estrella: j.cinturon !== null || j.jornada_larga,
  avanza_sin_evidencia: j.avanza_sin_evidencia === true,
  dias_sumados: j.dias_sumados ?? [],
  adn_field: j.adn_escribe[0] ?? null,
  adn_fields: j.adn_escribe,
  evidencia_requerida: {
    ...(j.evidencias[0] ?? { tipo: 'texto' as TipoEvidencia, nombre: '', valida: '', pide: '' }),
    // Al cliente se le muestra `pide`. `valida` queda para el sistema.
    descripcion: j.evidencias[0]?.pide ?? '',
  },
  evidencias: j.evidencias,
  coach_instruccion: j.manual ?? '',
  video_youtube_id: null,
  requiere_datos_de: [],
  // Los tres hilos viajan con la jornada hasta la pantalla: el día los
  // muestra, no los deduce.
  leccion: j.leccion ?? [],
  pausa: j.pausa ?? null,
  paso_afuera: j.paso_afuera ?? null,
})

/** El camino agrupado por pilar. Fuente única: el mismo JSON. */
export const SEED_ROADMAP_V3: RoadmapPilar[] = (() => {
  const grupos = agruparPorPilar()
  return PILAR_ORDER.map((id, n) => {
    const js = grupos.get(id)!
    const usados = new Set<string>()
    const metas = js.map((j, i) => comoMeta(j, id, i, usados))
    const conGrado = metas.find(m => m.cinturon !== null)
    const grado = conGrado ? cinturonPorId.get(conGrado.cinturon!) : undefined
    // El grupo se nombra por sus días, no por su primera jornada: si no, el
    // título del grupo y el de la jornada se repiten en la misma pantalla.
    const primera = js[0]
    const sistemaNum = js.find(j => j.sistema !== null && j.sistema !== undefined)?.sistema
    const sistema = roadmap.sistemas.find(x => x.n === sistemaNum)
    const nombre = primera ? `Días ${primera.dia} a ${js[js.length - 1].dia}` : id
    return {
      numero: n,
      numero_orden: n,
      id,
      nombre,
      titulo: nombre,
      subtitulo: sistema ? `Sistema ${sistema.n} · ${sistema.nombre}` : '',
      icon: '',
      fase: metas.find(m => m.sistema !== null)?.sistema ?? null,
      metas,
      es_hito: conGrado !== undefined,
      hito_tipo: grado ? (grado.en_ventana ? 'urgent' : 'checkpoint') : null,
      hito_mensaje: grado?.forma ?? '',
      mentor_pregunta: '',
      desbloqueo: js.length ? `Día ${js[0].dia}` : '',
      estrellas_requeridas: metas.filter(m => m.es_estrella).length,
    }
  })
})()

/** Alias histórico. Misma estructura, no una copia. */
export const SEED_ROADMAP_V2 = SEED_ROADMAP_V3

/**
 * ═══ LAS JORNADAS QUE EL CLIENTE HACE ═══
 *
 * `TOTAL_METAS` cuenta TODAS las metas del seed, las del equipo y los días de
 * campo incluidos. Como denominador del avance del cliente no sirve: él puede
 * cerrar sesenta y cuatro de noventa y una, así que terminar el programa le
 * daría un setenta y ocho por ciento.
 *
 * `esPasoDelCliente` ya tenía esto resuelto, y su comentario lo dice: «los
 * días de campo y los fines de semana no se completan… contarlos hacía que el
 * Camino dijera "1 de 90 pasos" cuando las jornadas con trabajo son cincuenta,
 * y esos noventa no se alcanzaban nunca».
 *
 * Ese arreglo llegó al Camino y no a Métricas, que siguió mostrando «71 de 91»
 * mientras el Camino decía «21 de 64» — el mismo dato, dos totales, en dos
 * pantallas que el cliente lee en la misma sesión. Esta constante es el total
 * del cliente, en un solo lugar.
 */
export const TOTAL_JORNADAS_DEL_CLIENTE: number = SEED_ROADMAP_V3.reduce(
  (n, p) => n + (p.metas ?? []).filter(esPasoDelCliente).length,
  0,
);

export const TOTAL_METAS: number = SEED_ROADMAP_V3.reduce(
  (s, p) => s + p.metas.length, 0,
)

/** Las fases son los cinco sistemas del camino. */
export const FASES_ROADMAP = roadmap.sistemas.map(s => ({
  numero: s.n,
  fase: s.n,
  nombre: s.nombre,
  titulo: s.nombre,
  subtitulo: `Días ${s.dias}`,
  dias: s.dias,
  pilares: SEED_ROADMAP_V3
    .filter(p => p.metas.some(m => m.sistema === s.n))
    .map(p => p.id),
}))

/** Los grados, ya con orden, metáfora y emoji. */
export const CINTURONES: Cinturon[] = roadmap.cinturones

export type CinturonConOrden = Cinturon

/** El nivel (1-5) que corresponde a un pilar. Sale de los umbrales de la base. */
export const calcularNivel = (pilar: number | PilarId): 1 | 2 | 3 | 4 | 5 => {
  const id: PilarId = typeof pilar === 'number' ? PILAR_ORDER[pilar] ?? 'P0' : pilar
  for (const n of [5, 4, 3, 2, 1] as const) {
    if (NIVEL_UMBRALES_V3[n].includes(id)) return n
  }
  return 1
}

/** El grado que corresponde a haber cerrado un pilar. */
export const calcularCinturon = (pilar: number | PilarId): CinturonConOrden => {
  const i = typeof pilar === 'number' ? pilar : PILAR_ORDER.indexOf(pilar)
  const idx = Math.max(0, Math.min(CINTURONES.length - 1, i))
  return CINTURONES[idx]
}

/**
 * La primera jornada de cada entrenador. Es lo que lo desbloquea: cerrar esa
 * jornada exige su evidencia, así que el entrenador se abre por lo que el
 * cliente hizo, no por la fecha. Si alguien cierra su método el día 8, Diego
 * está el día 8.
 */
/**
 * El código de una jornada por su DÍA.
 *
 * Los códigos llevan el día adentro ('P2.d10'), así que cada vez que el Camino
 * se reordena cambian todos. Cualquier parte de la app que necesite señalar
 * una jornada la pide por su día y no por su código escrito a mano: el 19 de
 * septiembre había catorce referencias apuntando al vacío por esto.
 */
export function codigoDelDia(dia: number): string {
  for (const p of SEED_ROADMAP_V2) {
    const m = p.metas.find(x => x.dia_asignado === dia)
    if (m) return m.codigo
  }
  return ''
}

/** El día de una jornada, a partir de su código. */
/**
 * El pilar al que pertenece una jornada.
 *
 * Hace falta para saber si el plan de alguien alcanza ese día: `PILAR_MAX`
 * razona en pilares y «lo que ya tienes andando» razona en días.
 */
export function pilarDelDia(dia: number): number | null {
  for (const p of SEED_ROADMAP_V2) {
    if (p.metas.some((x) => x.dia_asignado === dia)) return p.numero
  }
  return null
}

/**
 * Cómo se le nombra un tramo del Camino al cliente.
 *
 * «P6» es un identificador de la base: en pantalla no significa nada. El
 * Camino nombra sus tramos por los días que cubren —«Días 27 a 31»— y por el
 * sistema al que pertenecen. Una pantalla que explique qué la abre tiene que
 * decirlo con esas palabras, y derivarlas de acá para que sigan siendo
 * verdad cuando el camino se reordene.
 *
 * Así quedó el Creador diciendo «Necesitas completar P6 (Matriz A→B→C)»: el
 * código es interno y la Matriz A→B→C ya no es una jornada de ningún tramo,
 * así que el cliente leía una instrucción que no podía seguir.
 */
export function comoSeLlamaElTramo(pilar: PilarId): {
  tramo: string
  sistema: string
  abre: string
  jornadas: number
} | null {
  const p = SEED_ROADMAP_V2.find(x => x.id === pilar)
  if (!p) return null
  return {
    tramo: p.titulo,
    sistema: p.subtitulo,
    abre: p.desbloqueo,
    jornadas: p.metas.length,
  }
}

export function diaDelCodigo(codigo: string): number | null {
  for (const p of SEED_ROADMAP_V2) {
    const m = p.metas.find(x => x.codigo === codigo)
    if (m) return m.dia_asignado ?? null
  }
  return null
}

/** La clave de progreso ('2-P2.d10') de la jornada de ese día. */
export function claveDelDia(dia: number): string {
  for (const p of SEED_ROADMAP_V2) {
    const m = p.metas.find(x => x.dia_asignado === dia)
    if (m) return `${p.numero}-${m.codigo}`
  }
  return ''
}

export const PRIMERA_META_POR_AGENTE: Record<string, { pilar: number; codigo: string; dia: number }> =
  (() => {
    const m: Record<string, { pilar: number; codigo: string; dia: number }> = {}
    for (const p of SEED_ROADMAP_V3) {
      for (const meta of p.metas) {
        if (!meta.agente) continue
        const prev = m[meta.agente]
        if (!prev || meta.dia_asignado < prev.dia) {
          m[meta.agente] = { pilar: p.numero, codigo: meta.codigo, dia: meta.dia_asignado }
        }
      }
    }
    return m
  })()

/** La clave de progreso de la jornada que abre a un entrenador. */
export const claveDesbloqueoAgente = (agenteId: string): string | null => {
  for (const [id, m] of Object.entries(PRIMERA_META_POR_AGENTE)) {
    if (agenteId.includes(id)) return `${m.pilar}-${m.codigo}`
  }
  return null
}

/**
 * EL DÍA DE LA PRÓXIMA JORNADA ABIERTA.
 *
 * Es el número que manda sobre lo que la app abre y lo que cierra: quien está
 * en el día 15 del trabajo ve el día 15, aunque el calendario diga 31.
 *
 * Cada pantalla lo calculaba por su cuenta recorriendo pilares y metas, y no
 * todas igual: Campañas ni lo miraba y preguntaba el calendario. Con el cálculo
 * acá, lo que abre Campañas, lo que abre un destino del menú y lo que dice el
 * ritmo salen del mismo número.
 *
 * `null` = cerró todas: terminó el Camino.
 */
export function diaDeLaProximaJornada(hechas: Set<string>): number | null {
  for (const p of SEED_ROADMAP_V2) {
    for (const m of p.metas) {
      // Los días de campo y la entrega del equipo no se cierran: saltarlos es
      // lo que evita que el cliente quede trabado un fin de semana para siempre.
      const minutos = parseInt(String(m.tiempo_estimado ?? '0'), 10) || 0
      const esDelCliente = m.tipo_jornada !== 'entrega_tecnica' && (minutos > 0 || Boolean(m.cinturon))
      if (!esDelCliente) continue
      if (!hechas.has(`${p.numero}-${m.codigo}`)) return m.dia_asignado ?? null
    }
  }
  return null
}

/** Las jornadas cerradas, leídas del espejo local. Nunca lanza. */
export function jornadasCerradas(): Set<string> {
  try {
    const crudo = localStorage.getItem('tcd_hoja_ruta_v2')
    return new Set<string>(crudo ? (JSON.parse(crudo) as string[]) : [])
  } catch { return new Set<string>() }
}
