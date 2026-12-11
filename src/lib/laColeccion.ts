/**
 * LA COLECCIÓN LIBRES, VISTA DESDE EL ADMIN.
 *
 * 11 dic 2026 (TCD): «llevar la parte admin a la altura de todo el negocio».
 * Hasta hoy el Admin miraba a los clientes de alto ticket uno por uno (el
 * Camino, el semáforo, las campañas) y no tenía dónde ver la Colección como
 * negocio: cuántos compraron cada escalón, en qué paisaje del Método LIBRE
 * anda cada uno y qué le toca hacer al equipo esta semana.
 *
 * Todo sale de `profiles`, que ya escribe el alta automática de GHL
 * (`/api/alta-numero`): no hay tabla nueva ni migración. Lo que la app no
 * puede saber (el lector que compró solo los libros, que no tiene cuenta) se
 * lee en el tablero en vivo de GHL, y esta pantalla lo dice.
 *
 * Las cuentas son puras para poder probarlas sin base.
 */
import { diaDelPrograma } from './diaPrograma';
import { REVISIONES_DE_LA_BASE } from './revisionesDeLaBase';

/** Los escalones que una cuenta de la app puede tener. */
export type Escalon =
  | 'precio'       // 47 Navidad / 97 · Tu nuevo precio · días 1 a 5
  | 'sistema'      // 497 · Tu Sistema · 90 días
  | 'base'         // 1.000 · La Base · + 3 revisiones por video
  | 'mentoria'     // 3.000
  | 'instalacion'  // 6.000
  | 'tcd'          // clientes de alto ticket de antes de la escalera
  | 'otro';

export const ESCALONES: Array<{ id: Escalon; nombre: string; precio: string; coleccion: boolean }> = [
  { id: 'precio',      nombre: 'Tu nuevo precio', precio: '47 / 97', coleccion: true },
  { id: 'sistema',     nombre: 'Tu Sistema',      precio: '497',     coleccion: true },
  { id: 'base',        nombre: 'La Base',         precio: '1.000',   coleccion: true },
  { id: 'mentoria',    nombre: 'Mentoría',        precio: '3.000',   coleccion: false },
  { id: 'instalacion', nombre: 'Instalación',     precio: '6.000',   coleccion: false },
  { id: 'tcd',         nombre: 'Clientes TCD',    precio: '—',       coleccion: false },
];

export interface PerfilColeccion {
  id: string;
  nombre?: string | null;
  email?: string | null;
  plan?: string | null;
  plan_comercial?: string | null;
  servicio_contratado?: string | null;
  fecha_inicio?: string | null;
  created_at?: string | null;
  acceso_hasta?: string | null;
  ultimo_ingreso?: string | null;
}

/**
 * Qué compró. El servicio manda sobre el acceso: el de la mentoría también
 * tiene los 90 días abiertos, pero lo que le debe el equipo es la mentoría.
 */
export function escalonDe(p: PerfilColeccion): Escalon {
  if (p.servicio_contratado === 'instalacion') return 'instalacion';
  if (p.servicio_contratado === 'ascenso') return 'mentoria';
  if (p.servicio_contratado === 'base' || p.plan_comercial === 'negro') return 'base';
  if (p.plan_comercial === 'verde') return 'sistema';
  if (p.plan_comercial === 'blanco' || (!p.plan_comercial && p.plan === 'ELNUMERO')) return 'precio';
  if (p.plan_comercial === 'completo' || ['DWY', 'DFY', 'IMPLEMENTACION'].includes(String(p.plan ?? ''))) return 'tcd';
  return 'otro';
}

/** Los cinco paisajes del Método LIBRE, con sus días (mapa canónico, 9 dic). */
export const PAISAJES = [
  { letra: 'L', nombre: 'Lucidez',    libro: 'Lago',    desde: 1,  hasta: 7 },
  { letra: 'I', nombre: 'Itinerario', libro: 'Montaña', desde: 8,  hasta: 14 },
  { letra: 'B', nombre: 'Bandera',    libro: 'Viento',  desde: 15, hasta: 35 },
  { letra: 'R', nombre: 'Ritmo',      libro: 'Río',     desde: 36, hasta: 84 },
  { letra: 'E', nombre: 'Ecosistema', libro: 'Bosque',  desde: 85, hasta: 90 },
] as const;

export type Paisaje = (typeof PAISAJES)[number];

export function paisajeDelDia(dia: number | null): Paisaje | 'antes' | 'despues' {
  if (dia === null || dia < 1) return 'antes';
  return PAISAJES.find((p) => dia >= p.desde && dia <= p.hasta) ?? 'despues';
}

/** Días enteros entre hoy y una fecha (negativo si ya pasó). */
function diasHasta(iso: string, hoy: Date): number {
  return Math.ceil((new Date(iso).getTime() - hoy.getTime()) / 86400000);
}

function diasDesde(iso: string, hoy: Date): number {
  return Math.floor((hoy.getTime() - new Date(iso).getTime()) / 86400000);
}

export interface Aviso {
  id: string;
  /** La persona, para abrir su ficha. */
  personaId: string;
  nombre: string;
  /** Qué tiene que hacer el equipo, dicho en una línea. */
  que: string;
  tipo: 'vence' | 'revision' | 'subcuenta' | 'quieto';
  /** Para ordenar: lo más urgente primero. */
  urgencia: number;
}

/** Desde qué día del programa avisar que el mes gratis de GHL se termina. */
export const DIA_AVISO_SUBCUENTA = 25;
/** Días sin abrir la app para considerar que alguien se frenó. */
export const DIAS_QUIETO = 5;

/**
 * Lo que le toca al equipo con cada persona de la Colección, hoy.
 *
 * - Tu nuevo precio que vence en 3 días o menos: es el momento del 497.
 * - La Base que ya pasó el día 12, 31 o 60: Javo graba esa revisión.
 *   (Si el cliente ya la mandó lo sabe el canal escrito; la app lo guarda en
 *   su teléfono y todavía no lo sube.)
 * - Tu Sistema o La Base desde el día 25: avisar que la subcuenta de GHL
 *   pasa a cobrarse en el mes 2, como se dijo antes de pagar.
 * - Cualquiera que no abre la app hace 5 días o más.
 */
export function avisosDe(p: PerfilColeccion, hoy: Date = new Date()): Aviso[] {
  const out: Aviso[] = [];
  const esc = escalonDe(p);
  const nombre = p.nombre || p.email || 'Sin nombre';
  const dia = diaDelPrograma(p.fecha_inicio ?? null, hoy);

  if (esc === 'precio' && p.acceso_hasta) {
    const d = diasHasta(p.acceso_hasta, hoy);
    if (d <= 3) {
      out.push({
        id: `${p.id}-vence`, personaId: p.id, nombre, tipo: 'vence', urgencia: d <= 0 ? 0 : 1,
        que: d <= 0
          ? 'Se le cerró el acceso. Si no pasó a Tu Sistema, ofrecérselo.'
          : `Le quedan ${d} ${d === 1 ? 'día' : 'días'} de acceso: es el momento de Tu Sistema.`,
      });
    }
  }

  if (esc === 'base' && dia !== null) {
    const toca = [...REVISIONES_DE_LA_BASE].reverse().find((r) => dia >= r.dia);
    if (toca && dia - toca.dia <= 10) {
      out.push({
        id: `${p.id}-rev${toca.n}`, personaId: p.id, nombre, tipo: 'revision', urgencia: 2,
        que: `Revisión ${toca.n} de 3 (${toca.que.toLowerCase()}): se pide desde el día ${toca.dia}, va por el ${dia}.`,
      });
    }
  }

  if ((esc === 'sistema' || esc === 'base') && dia !== null && dia >= DIA_AVISO_SUBCUENTA && dia <= 35) {
    out.push({
      id: `${p.id}-ghl`, personaId: p.id, nombre, tipo: 'subcuenta', urgencia: 3,
      que: `Día ${dia}: su mes de subcuenta GHL sin costo termina cerca del 30. Confirmar que sabe que desde el mes 2 se paga.`,
    });
  }

  if (p.ultimo_ingreso && (dia === null || dia <= 90)) {
    const sin = diasDesde(p.ultimo_ingreso, hoy);
    if (sin >= DIAS_QUIETO) {
      out.push({
        id: `${p.id}-quieto`, personaId: p.id, nombre, tipo: 'quieto', urgencia: 4,
        que: `No abre la app hace ${sin} días.`,
      });
    }
  }

  return out;
}

export interface Resumen {
  porEscalon: Record<Escalon, number>;
  /** Altas de los últimos 7 y 30 días, solo escalones de la Colección. */
  nuevas7: number;
  nuevas30: number;
  /** Personas de la Colección en cada paisaje (solo quien tiene el camino abierto). */
  porPaisaje: Record<string, number>;
  antes: number;
  terminaron: number;
  /** De los que compraron Tu nuevo precio hace más de 5 días, cuántos subieron. */
  subieron: number;
  avisos: Aviso[];
}

export function resumir(perfiles: PerfilColeccion[], hoy: Date = new Date()): Resumen {
  const porEscalon = Object.fromEntries(
    [...ESCALONES.map((e) => e.id), 'otro'].map((k) => [k, 0]),
  ) as Record<Escalon, number>;
  const porPaisaje: Record<string, number> = Object.fromEntries(PAISAJES.map((p) => [p.letra, 0]));
  let nuevas7 = 0, nuevas30 = 0, antes = 0, terminaron = 0, subieron = 0;
  const avisos: Aviso[] = [];
  const coleccion = new Set(ESCALONES.filter((e) => e.coleccion).map((e) => e.id));

  for (const p of perfiles) {
    const esc = escalonDe(p);
    porEscalon[esc] += 1;
    if (!coleccion.has(esc)) continue;

    if (p.created_at) {
      const d = diasDesde(p.created_at, hoy);
      if (d <= 7) nuevas7 += 1;
      if (d <= 30) nuevas30 += 1;
    }
    // El que vino por la puerta de entrada y hoy tiene un escalón más alto.
    if (esc !== 'precio' && p.plan === 'ELNUMERO') subieron += 1;

    if (esc !== 'precio') {
      const pa = paisajeDelDia(diaDelPrograma(p.fecha_inicio ?? null, hoy));
      if (pa === 'antes') antes += 1;
      else if (pa === 'despues') terminaron += 1;
      else porPaisaje[pa.letra] += 1;
    }
    avisos.push(...avisosDe(p, hoy));
  }

  avisos.sort((a, b) => a.urgencia - b.urgencia || a.nombre.localeCompare(b.nombre));
  return { porEscalon, nuevas7, nuevas30, porPaisaje, antes, terminaron, subieron, avisos };
}
