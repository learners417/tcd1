/**
 * LOS AUDIOS DE LA COLECCIÓN (29 dic 2026).
 *
 * Dos familias, con la voz de Javo:
 *
 *   «Antes del viento»   un audio de 7 minutos por jornada (no por día de
 *                        campo), para empezar el día. Se abre el día de su
 *                        jornada y queda para volver a escucharlo.
 *   Meditaciones          «Ver el fondo del lago» (3) y «Tu relación con el
 *                        dinero» (3). Las tiene todo el que entró a la app.
 *
 * Los archivos NO están en `public/`: viven en `audios/` y los sirve
 * `api/audio.ts`, que pregunta quién es y qué pagó antes de mandar un byte.
 * El acceso a la app es siempre pago; un MP3 en `public/` se podía pasar por
 * WhatsApp a cualquiera.
 *
 * Este módulo no importa nada a propósito: lo leen la pantalla y la ruta.
 *
 * Para sumar un audio: el MP3 en mono a 64 kbps en `audios/…` y una línea acá.
 */

export interface AudioDelDia {
  clave: string;
  dia: number;
  /** El pilar del Camino de esa jornada: decide qué plan lo abre. */
  pilar: number;
  titulo: string;
  archivo: string;
  segundos: number;
}

export interface Meditacion {
  clave: string;
  serie: 'lago' | 'dinero';
  numero: number;
  titulo: string;
  archivo: string;
  segundos: number;
}

const D = (dia: number, pilar: number, titulo: string): AudioDelDia => ({
  clave: `dia-${dia}`,
  dia,
  pilar,
  titulo,
  archivo: `antes-del-viento/dia${dia}.mp3`,
  segundos: 435,
});

export const AUDIOS_DEL_DIA: readonly AudioDelDia[] = [
  D(1, 0, 'Mirarte sin castigo'),
  D(2, 1, 'El agua que heredaste'),
  D(3, 1, 'Las voces del fuego'),
  D(4, 1, 'Hecho está'),
  D(5, 1, 'Tu número'),
  D(8, 2, 'Veinte nombres'),
  D(10, 2, 'Lo que cambia en la persona'),
  D(12, 2, 'El examen'),
  D(15, 3, 'Tres tomas'),
  D(17, 3, 'La puerta abierta'),
  D(19, 4, 'Una vez, sin adornos'),
  D(22, 5, 'La primera objeción'),
  D(24, 5, 'Los tres primeros'),
  D(26, 5, 'Tu primera venta'),
  D(29, 6, 'Viento a favor'),
  D(31, 6, 'Nadie queda a medias'),
  D(33, 7, 'Que el agua se asiente'),
  D(36, 7, 'Empieza el río'),
  D(38, 7, 'A tu nombre'),
  D(40, 8, 'Mitad de camino'),
  D(43, 8, 'Crecer o apagar'),
  D(45, 8, 'El tercer escalón'),
];

export const SERIES = {
  lago: 'Ver el fondo del lago',
  dinero: 'Tu relación con el dinero',
} as const;

export const MEDITACIONES: readonly Meditacion[] = [
  { clave: 'lago-1', serie: 'lago', numero: 1, titulo: 'Enfriar', archivo: 'meditaciones/ver-el-fondo-del-lago-1-enfriar.mp3', segundos: 545 },
  { clave: 'lago-2', serie: 'lago', numero: 2, titulo: 'Soltar la agenda', archivo: 'meditaciones/ver-el-fondo-del-lago-2-soltar-la-agenda.mp3', segundos: 485 },
  { clave: 'lago-3', serie: 'lago', numero: 3, titulo: 'El río que corre solo', archivo: 'meditaciones/ver-el-fondo-del-lago-3-el-rio-que-corre-solo.mp3', segundos: 605 },
  { clave: 'dinero-1', serie: 'dinero', numero: 1, titulo: 'Lo que heredaste', archivo: 'meditaciones/tu-relacion-con-el-dinero-1-lo-que-heredaste.mp3', segundos: 710 },
  { clave: 'dinero-2', serie: 'dinero', numero: 2, titulo: 'Merecer', archivo: 'meditaciones/tu-relacion-con-el-dinero-2-merecer.mp3', segundos: 605 },
  { clave: 'dinero-3', serie: 'dinero', numero: 3, titulo: 'Abundancia', archivo: 'meditaciones/tu-relacion-con-el-dinero-3-abundancia.mp3', segundos: 845 },
];

/** El audio de esa jornada, si la jornada tiene uno. */
export function audioDelDia(dia: number | null | undefined): AudioDelDia | null {
  if (typeof dia !== 'number') return null;
  return AUDIOS_DEL_DIA.find((a) => a.dia === dia) ?? null;
}

/** Cualquier audio por su clave: lo usa la ruta para saber qué archivo mandar. */
export function audioPorClave(clave: string): AudioDelDia | Meditacion | null {
  return AUDIOS_DEL_DIA.find((a) => a.clave === clave)
    ?? MEDITACIONES.find((m) => m.clave === clave)
    ?? null;
}

/** «7:15». */
export function duracion(segundos: number): string {
  const m = Math.floor(segundos / 60);
  const s = Math.round(segundos % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}
