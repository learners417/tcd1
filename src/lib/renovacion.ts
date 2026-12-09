/**
 * renovacion.ts — los tres pases del día 91.
 *
 * ═══ QUÉ SON ═══
 *
 * El Camino son noventa días y termina. Lo que sigue es la cuota: seguir
 * usando la app para sostener y expandir lo que quedó construido.
 *
 * Son tres, y lo único que cambia entre ellos es cuánto de Javo viene
 * adentro. La app es la misma en los tres.
 *
 * ═══ OJO CON LOS NÚMEROS ═══
 *
 * 497 y 997 son también números de la escalera de entrada, y son cosas
 * distintas: allá es lo que se paga UNA VEZ para entrar al Camino; acá es lo
 * que se paga POR MES para seguir después del día 90. Mismo número,
 * significado distinto. Por eso cada pase dice «al mes» en pantalla, siempre,
 * y nunca se muestran las dos escaleras juntas.
 *
 * ⚠ Y DESDE EL 15 NOV 2026 HAY UNO QUE SE ROZA DE MÁS. La escalera de entrada
 * dejó de tener un 997: su escalón de arriba es La Base, a 1.000 de una vez.
 * Acá sigue habiendo un pase privado de 997 AL MES. Para el que miró las dos
 * páginas, 997 y 1.000 son el mismo número, y el que paga mil una vez puede
 * leer que le están cobrando casi lo mismo todos los meses.
 *
 * No lo cambio por mi cuenta: es un precio, y los precios los decide Javo.
 * Queda anotado en el MAPA, frente APP, para que lo resuelva con un número
 * que no se confunda con el de al lado.
 *
 * ═══ DÓNDE SE COBRA ═══
 *
 * Igual que los planes: el enlace de cobro se carga por variable de entorno,
 * sin tocar código. Sin enlace, el botón escribe por WhatsApp — que es lo que
 * pasa hoy, y es mejor que un botón que no lleva a ningún lado.
 */

export type PaseId = 'app' | 'grupal' | 'privado';

export interface Pase {
  id: PaseId;
  nombre: string;
  /** Dólares por mes. */
  precio: number;
  /** Qué resuelve, en una línea. */
  para: string;
  /** Lo que incluye, de mayor a menor peso. */
  incluye: string[];
  /** El que se recomienda primero. Uno solo. */
  destacado?: boolean;
}

export const PASES: Pase[] = [
  {
    id: 'app',
    nombre: 'La app',
    precio: 97,
    para: 'Para sostener solo lo que ya construiste.',
    incluye: [
      'Tu Camino completo y tu ADN, siempre abiertos',
      'Tus entrenadores: anuncios, textos, llamadas y números',
      'Tus campañas y tu tablero',
      'Tu propia app, con tus consultantes adentro',
    ],
  },
  /*
   * 9 dic 2026 (TCD): no hay membresía mensual aparte; después del día 90
   * siguen estos tres pases. Y sin vivos: igual que La Base, lo que trae Javo
   * son revisiones de tu trabajo por video. El equipo responde por escrito en
   * la comunidad. Lo que se dice acá es lo que pasa adentro.
   */
  {
    id: 'grupal',
    nombre: 'La app y la comunidad',
    precio: 497,
    para: 'Para no decidir solo lo que viene.',
    destacado: true,
    incluye: [
      'Todo lo de La app',
      'Tu canal en la comunidad, con el equipo respondiendo por escrito',
      'Una revisión de tu trabajo por video, grabada por Javo, cada mes',
    ],
  },
  {
    id: 'privado',
    nombre: 'La app y Javo',
    precio: 997,
    para: 'Para construir lo próximo con Javo mirando tu caso.',
    incluye: [
      'Todo lo de la comunidad',
      'Una revisión por video de Javo cada semana, sobre tu caso',
      'Tus números y tus decisiones revisados en tu caso, no en general',
    ],
  },
];

/** Un pase por su id. */
export function pase(id: PaseId): Pase | undefined {
  return PASES.find((p) => p.id === id);
}

/*
 * Fuera del navegador —pruebas, scripts— estas variables no existen, así que
 * se leen con cuidado: importar este archivo nunca puede romper nada.
 */
const env = (import.meta as { env?: Record<string, string | undefined> }).env ?? {};

export const COBRO_URL: Record<PaseId, string> = {
  app: env.VITE_RENOVACION_APP || '',
  grupal: env.VITE_RENOVACION_GRUPAL || '',
  privado: env.VITE_RENOVACION_PRIVADO || '',
};

/** El enlace de cobro de un pase, vacío mientras no esté cargado. */
export function cobroUrl(id: PaseId): string {
  return COBRO_URL[id] || '';
}

/** Cómo se escribe un precio en pantalla. Siempre con «al mes». */
export function precioEnPantalla(p: Pase): string {
  return `${p.precio} dólares al mes`;
}
