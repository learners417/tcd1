/**
 * LAS TRES REVISIONES DE LA BASE — cuándo se piden y qué se manda.
 *
 * 9 dic 2026 (TCD): La Base (1.000) son tres revisiones por video, sin
 * sesiones en vivo, en fechas fijas: el día 12 (método aprobado), el 31
 * (campañas encendidas) y el 60 (mitad del Río). La app las pide sola: cuando
 * el cliente cierra la jornada de ese día, le aparece qué mandar, y el cron
 * avisa al Sistema (`revision_base`) para que el equipo lo vea.
 *
 * Javo responde cada una con un video. Nada acá promete un vivo.
 */
import type { Profile } from './supabase';

export interface RevisionDeLaBase {
  n: 1 | 2 | 3;
  /** La jornada que, al cerrarse, abre el pedido. */
  dia: 12 | 31 | 60;
  /** Lo que se revisa, dicho corto. */
  que: string;
  /** Lo que el cliente manda, concreto. */
  manda: string;
}

export const REVISIONES_DE_LA_BASE: RevisionDeLaBase[] = [
  { n: 1, dia: 12, que: 'Tu método aprobado',
    manda: 'Tu método con sus etapas, tu programa y su precio. Un documento o un video tuyo de 3 minutos contándolo.' },
  { n: 2, dia: 31, que: 'Tus campañas encendidas',
    manda: 'Captura de tus dos campañas andando, tus tres anuncios y el enlace a tu página.' },
  { n: 3, dia: 60, que: 'Tu Río a mitad de camino',
    manda: 'Tus números de las últimas semanas, tu app con tus consultantes adentro y lo que más te está costando.' },
];

/** Si este perfil compró La Base. */
export function esDeLaBase(perfil?: Partial<Profile> | null): boolean {
  const p = perfil as { plan_comercial?: string | null; servicio_contratado?: string | null } | null | undefined;
  return p?.plan_comercial === 'negro' || p?.servicio_contratado === 'base';
}

/**
 * La revisión que hoy le toca pedir: la última cuya jornada ya cerró y que
 * todavía no marcó como enviada. Null si no hay ninguna pendiente.
 */
export function revisionPendiente(
  cerradas: (dia: number) => boolean,
  enviadas: ReadonlySet<number>,
): RevisionDeLaBase | null {
  const abiertas = REVISIONES_DE_LA_BASE.filter((r) => cerradas(r.dia) && !enviadas.has(r.n));
  return abiertas[abiertas.length - 1] ?? null;
}

export const KEY_REVISIONES_ENVIADAS = 'tcd_revisiones_base_enviadas_v1';

export function revisionesEnviadas(): Set<number> {
  try { return new Set(JSON.parse(localStorage.getItem(KEY_REVISIONES_ENVIADAS) ?? '[]') as number[]); }
  catch { return new Set(); }
}

export function marcarEnviada(n: number): void {
  const s = revisionesEnviadas(); s.add(n);
  try { localStorage.setItem(KEY_REVISIONES_ENVIADAS, JSON.stringify([...s])); } catch { /* noop */ }
}
