/**
 * MI LAGO — el trabajo de uno mismo, adentro de la app.
 *
 * ═══ QUÉ ES ═══
 *
 * La app tenía todo para armar un negocio y ningún lugar para trabajar lo de
 * adentro: las creencias, los miedos, los límites, cuándo expandirse y cuándo
 * enfriarse, y las rutinas propias. «Mi Lago» es ese lugar, y es para cualquier
 * lector con la app completa, no solo para sanadores.
 *
 * El Lago es el libro de «mirarte antes de moverte»: acá se mira.
 *
 * ═══ CUATRO MOVIMIENTOS ═══
 *
 *   1. Mirar    — nombrar una creencia o un miedo, y escribir lo que se ve en cambio.
 *   2. Límites  — lo que dije que no y lo que dije que sí, para cuidarme.
 *   3. La semana — expandir, sostener o enfriar, según cómo está la energía.
 *   4. Rutinas  — hábitos que la persona arma y marca sola. Sin dietas ni
 *                 indicaciones médicas: son sus decisiones, no las nuestras.
 *
 * ═══ DÓNDE VIVE ═══
 *
 * Primera versión: en el dispositivo (localStorage), sin tablas nuevas. Lo que
 * se escribe acá es íntimo, así que no sale del teléfono hasta que se decida
 * un lugar seguro donde guardarlo. Es lo primero que hay que resolver antes de
 * sincronizarlo.
 */

const CLAVE = 'tcd_mi_lago_v1';

export type TipoMirada = 'creencia' | 'miedo';
export type TipoLimite = 'no' | 'si';
export type Rumbo = 'enfriar' | 'sostener' | 'expandir';
export type Categoria = 'sueño' | 'movimiento' | 'comida' | 'descanso' | 'otro';

export interface Mirada { id: string; tipo: TipoMirada; texto: string; enCambio: string; fecha: string }
export interface Limite { id: string; tipo: TipoLimite; texto: string; fecha: string }
export interface Semana { energia: number; rumbo: Rumbo; paso: string }
export interface Rutina { id: string; nombre: string; categoria: Categoria; dias: string[] }

export interface Paso { id: string; texto: string; fecha: string }

/** Los seis tramos del Lago, en el orden del libro. Cada uno es una pantalla de la app. */
export type TramoId = 'enfriar' | 'limites' | 'creencias' | 'miedos' | 'rutinas' | 'sistema';
export const TRAMOS: { id: TramoId; nombre: string; lecciones: string; frase: string }[] = [
  { id: 'enfriar',   nombre: 'Enfriar',            lecciones: '1 a 5',   frase: 'Bajar el calor antes de decidir.' },
  { id: 'limites',   nombre: 'Límites',            lecciones: '6 a 11',  frase: 'Un no a tiempo cuida un sí.' },
  { id: 'creencias', nombre: 'Creencias',          lecciones: '12 a 16', frase: 'Lo que te dices, a la luz.' },
  { id: 'miedos',    nombre: 'Miedos y expansión', lecciones: '17 a 22', frase: 'Un paso más chico que el miedo.' },
  { id: 'rutinas',   nombre: 'Rutinas',            lecciones: '23 a 28', frase: 'Lo que repites te sostiene.' },
  { id: 'sistema',   nombre: 'Mi sistema',         lecciones: '29 a 33', frase: 'Todo junto, a tu manera.' },
];

export interface DatosMiLago {
  /** Pasos de expansión: algo un poco más grande que el miedo. */
  expansion: Paso[];
  /** Tramos cerrados: id → fecha en que la persona los selló. */
  tramos: Partial<Record<TramoId, string>>;
  /** «Mi frase»: la del tramo final. */
  frase: string;
  miradas: Mirada[];
  limites: Limite[];
  semanas: Record<string, Semana>;   // clave: lunes de la semana, AAAA-MM-DD
  rutinas: Rutina[];
}

const VACIO: DatosMiLago = { miradas: [], limites: [], semanas: {}, rutinas: [], expansion: [], tramos: {}, frase: '' };

/** La fecha local en formato AAAA-MM-DD (nunca UTC: el día es del usuario). */
export function hoyLocal(d: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** El lunes de la semana de una fecha, que es la clave de «La semana». */
export function lunesDe(d: Date = new Date()): string {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dif = (x.getDay() + 6) % 7;
  x.setDate(x.getDate() - dif);
  return hoyLocal(x);
}

/** Los últimos n días terminando hoy, del más viejo al más nuevo. */
export function ultimosDias(n: number, hasta: Date = new Date()): string[] {
  return Array.from({ length: n }, (_, i) => {
    const x = new Date(hasta.getFullYear(), hasta.getMonth(), hasta.getDate() - (n - 1 - i));
    return hoyLocal(x);
  });
}

export function nuevoId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

export function leerMiLago(): DatosMiLago {
  try {
    const raw = JSON.parse(localStorage.getItem(CLAVE) ?? 'null') as Partial<DatosMiLago> | null;
    if (!raw || typeof raw !== 'object') return { ...VACIO, semanas: {}, tramos: {} };
    return {
      miradas: Array.isArray(raw.miradas) ? raw.miradas : [],
      limites: Array.isArray(raw.limites) ? raw.limites : [],
      semanas: raw.semanas && typeof raw.semanas === 'object' ? raw.semanas : {},
      rutinas: Array.isArray(raw.rutinas) ? raw.rutinas : [],
      expansion: Array.isArray(raw.expansion) ? raw.expansion : [],
      tramos: raw.tramos && typeof raw.tramos === 'object' ? raw.tramos : {},
      frase: typeof raw.frase === 'string' ? raw.frase : '',
    };
  } catch {
    return { ...VACIO, semanas: {}, tramos: {} };
  }
}

export function guardarMiLago(d: DatosMiLago): void {
  try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch { /* sin espacio o modo privado: no rompe */ }
}

/**
 * El rumbo que sugiere la energía. Es una sugerencia, no un diagnóstico: la
 * persona puede cambiarlo. Baja energía pide enfriar, no empujar.
 */
export function rumboSugerido(energia: number): Rumbo {
  if (energia <= 2) return 'enfriar';
  if (energia >= 4) return 'expandir';
  return 'sostener';
}

export const TEXTO_RUMBO: Record<Rumbo, { titulo: string; frase: string; pregunta: string }> = {
  enfriar: {
    titulo: 'Enfriar',
    frase: 'Esta semana no toca empujar. Toca soltar lo que no es urgente y descansar.',
    pregunta: '¿Qué una cosa puedo dejar de hacer esta semana?',
  },
  sostener: {
    titulo: 'Sostener',
    frase: 'Esta semana toca mantener lo que ya funciona, sin sumar nada nuevo.',
    pregunta: '¿Qué hábito que ya tengo quiero cuidar?',
  },
  expandir: {
    titulo: 'Expandir',
    frase: 'Hay energía. Es buen momento para probar algo un poco más grande que el miedo.',
    pregunta: '¿Qué paso pequeño me animo a dar esta semana?',
  },
};

/** La pregunta de la tarjeta de Hoy: una sola, que rota por día. */
const PREGUNTAS = [
  '¿Qué creencia sobre ti se coló hoy?',
  '¿A qué le dijiste que sí sin querer?',
  '¿Qué miedo se asomó hoy, y qué te dijo?',
  '¿Qué límite necesitas poner esta semana?',
  '¿Cómo está tu energía hoy, de 1 a 5?',
];
export function preguntaDelDia(d: Date = new Date()): string {
  const dia = Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86400000);
  return PREGUNTAS[dia % PREGUNTAS.length];
}

/** Cuántos días de los últimos n cumplió una rutina. */
export function diasCumplidos(r: Rutina, n = 7): number {
  const ult = new Set(ultimosDias(n));
  return r.dias.filter((x) => ult.has(x)).length;
}
