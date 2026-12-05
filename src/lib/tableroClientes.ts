/**
 * EL TABLERO DE CADA CLIENTE — la forma de los datos y las cuentas.
 *
 * Lo usan las dos puntas: la tarea diaria (`api/cron/tablero-clientes.ts`),
 * que arma `datos`, y la vista de Admin (`TableroClientes.tsx`), que los
 * dibuja. Las cuentas viven acá, en un solo lugar, para que el semáforo de la
 * lista y el del detalle no puedan decir dos cosas distintas.
 *
 * Nada de esto llama a una API: son funciones puras, se prueban sin red
 * (`scripts/prueba-tablero-clientes.ts`).
 */

/** Lo que Meta dice de un período (7 o 30 días). */
export type NumerosMeta = {
  gasto: number;
  impresiones: number;
  clics: number;
  visitas: number;        // landing_page_view
  resultados: number;     // leads + agendas que Meta atribuye
};

export type FilaCampana = NumerosMeta & {
  id: string;
  nombre: string;
  estado?: string | null;
};

export type FilaAnuncio = NumerosMeta & {
  id: string;
  nombre: string;
  campana: string;
};

export type DatosMeta = {
  moneda: string;
  semana: NumerosMeta;
  mes: NumerosMeta;
  campanas: FilaCampana[];   // 30 días, con gasto
  anuncios: FilaAnuncio[];   // 7 días, con gasto
};

export type NumerosGhl = {
  contactos: number;
  agendas: number;       // citas creadas para el período (no canceladas)
  asistencias: number;   // citas con estado «showed»
  ausencias: number;     // «noshow»
  ventas: number;        // oportunidades ganadas en el período
  vendido: number;       // monto de esas oportunidades
  cobrado: number;       // transacciones exitosas en GHL
};

export type DatosGhl = {
  semana: NumerosGhl;
  mes: NumerosGhl;
  abiertas: number;            // oportunidades abiertas hoy
  abiertasValor: number;
};

export type DatosTablero = {
  meta: DatosMeta | null;
  ghl: DatosGhl | null;
  desde: { semana: string; mes: string };   // fechas ISO de inicio de cada período
};

export type Metas = {
  ventas_mes?: number | null;
  cobrado_mes?: number | null;
  agendas_semana?: number | null;
  costo_agenda_max?: number | null;
  precio?: number | null;
};

export type FilaTablero = {
  slug: string;
  nombre: string;
  marca: string | null;
  relacion: 'cliente' | 'socia';
  servicio: string | null;
  meta_cuenta: string | null;
  ghl_location: string | null;
  metas: Metas;
  proxima_accion: string | null;
  activo: boolean;
  orden: number;
  datos: DatosTablero | null;
  fallas: string[];
  actualizado: string | null;
};

export const NUMEROS_META_VACIOS: NumerosMeta = { gasto: 0, impresiones: 0, clics: 0, visitas: 0, resultados: 0 };
export const NUMEROS_GHL_VACIOS: NumerosGhl = {
  contactos: 0, agendas: 0, asistencias: 0, ausencias: 0, ventas: 0, vendido: 0, cobrado: 0,
};

/** División que no explota: sin denominador no hay costo, hay «—». */
export function dividir(a: number, b: number): number | null {
  return b > 0 ? a / b : null;
}

/** Costo por agenda de la semana: gasto de Meta sobre agendas de GHL. */
export function costoPorAgenda(d: DatosTablero | null): number | null {
  if (!d?.meta || !d?.ghl) return null;
  return dividir(d.meta.semana.gasto, d.ghl.semana.agendas);
}

/** Los pasos del embudo del mes, del primero al último. */
export type PasoEmbudo = { clave: string; nombre: string; valor: number | null };

export function pasosDelEmbudo(d: DatosTablero | null): PasoEmbudo[] {
  const m = d?.meta?.mes ?? null;
  const g = d?.ghl?.mes ?? null;
  return [
    { clave: 'gasto',       nombre: 'Inversión',    valor: m ? m.gasto : null },
    { clave: 'visitas',     nombre: 'Visitas',      valor: m ? m.visitas : null },
    { clave: 'contactos',   nombre: 'Contactos',    valor: g ? g.contactos : null },
    { clave: 'agendas',     nombre: 'Agendas',      valor: g ? g.agendas : null },
    { clave: 'asistencias', nombre: 'Asistencias',  valor: g ? g.asistencias : null },
    { clave: 'ventas',      nombre: 'Ventas',       valor: g ? g.ventas : null },
  ];
}

/**
 * El paso que frena: el primer salto (entre dos pasos de personas, sin contar
 * la inversión) donde se pierde más de lo esperado. Se devuelve la clave del
 * paso que NO llega. `null` si no hay datos para decirlo.
 */
export const CAIDA_ESPERADA: Record<string, number> = {
  contactos: 0.05,     // de visitas a contactos: al menos 5 %
  agendas: 0.15,       // de contactos a agendas: al menos 15 %
  asistencias: 0.6,    // de agendas a asistencias: al menos 60 %
  ventas: 0.2,         // de asistencias a ventas: al menos 20 %
};

export function pasoQueFrena(d: DatosTablero | null): string | null {
  const pasos = pasosDelEmbudo(d).filter((p) => p.clave !== 'gasto');
  for (let i = 1; i < pasos.length; i++) {
    const antes = pasos[i - 1].valor;
    const ahora = pasos[i].valor;
    const minimo = CAIDA_ESPERADA[pasos[i].clave];
    if (antes === null || ahora === null || minimo === undefined) continue;
    if (antes === 0) continue;
    if (ahora / antes < minimo) return pasos[i].clave;
  }
  return null;
}

export type Color = 'verde' | 'amarillo' | 'rojo' | 'gris';

export type Semaforo = { color: Color; motivo: string };

/**
 * El color del cliente en la lista. Sale de hechos, en este orden:
 *   gris     → no hay de dónde leer (ni Meta ni GHL) o nunca corrió.
 *   rojo     → gasta y no agenda, o el costo por agenda pasa su máximo.
 *   amarillo → va por debajo de su meta del mes o de agendas, o algo falló al leer.
 *   verde    → lo demás.
 * `hoy` entra como parámetro para poder probarlo.
 */
export function semaforoDe(f: Pick<FilaTablero, 'datos' | 'metas' | 'fallas' | 'meta_cuenta' | 'ghl_location' | 'actualizado'>,
                           hoy: Date = new Date()): Semaforo {
  if (!f.meta_cuenta && !f.ghl_location) return { color: 'gris', motivo: 'Sin Meta ni GHL cargados' };
  if (!f.datos || !f.actualizado) return { color: 'gris', motivo: 'Todavía no se leyeron sus números' };

  const d = f.datos;
  const gastoSemana = d.meta?.semana.gasto ?? 0;
  const agendasSemana = d.ghl?.semana.agendas ?? null;

  if (d.meta && d.ghl && gastoSemana >= 30 && agendasSemana === 0) {
    return { color: 'rojo', motivo: `Gastó ${redondo(gastoSemana)} en 7 días y no agendó` };
  }
  const cpa = costoPorAgenda(d);
  const max = f.metas?.costo_agenda_max ?? null;
  if (cpa !== null && max && cpa > max) {
    return { color: 'rojo', motivo: `Agenda a ${redondo(cpa)}, su máximo es ${redondo(max)}` };
  }

  const metaVentas = f.metas?.ventas_mes ?? null;
  if (metaVentas && d.ghl) {
    // Lo esperado a esta altura del mes, en proporción a los días que pasaron.
    const dia = hoy.getUTCDate();
    const diasMes = new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth() + 1, 0)).getUTCDate();
    const esperado = metaVentas * (dia / diasMes);
    if (d.ghl.mes.ventas < Math.floor(esperado)) {
      return { color: 'amarillo', motivo: `${d.ghl.mes.ventas} ventas en 30 días, su meta es ${metaVentas} al mes` };
    }
  }
  const metaAgendas = f.metas?.agendas_semana ?? null;
  if (metaAgendas && agendasSemana !== null && agendasSemana < metaAgendas) {
    return { color: 'amarillo', motivo: `${agendasSemana} agendas en 7 días, su meta es ${metaAgendas}` };
  }
  if (f.fallas?.length) return { color: 'amarillo', motivo: f.fallas[0] };

  const horas = (hoy.getTime() - new Date(f.actualizado).getTime()) / 3_600_000;
  if (horas > 48) return { color: 'amarillo', motivo: 'Los números tienen más de dos días' };

  return { color: 'verde', motivo: 'En camino' };
}

export function redondo(n: number): string {
  return n >= 100 ? Math.round(n).toLocaleString('es') : (Math.round(n * 100) / 100).toLocaleString('es');
}

/** El mejor y el peor anuncio de la semana, por costo por resultado (con gasto mínimo). */
export function mejorYPeor(anuncios: FilaAnuncio[], gastoMinimo = 10): { mejor: FilaAnuncio | null; peor: FilaAnuncio | null } {
  const conGasto = anuncios.filter((a) => a.gasto >= gastoMinimo);
  if (!conGasto.length) return { mejor: null, peor: null };
  const costo = (a: FilaAnuncio) => (a.resultados > 0 ? a.gasto / a.resultados : Number.POSITIVE_INFINITY);
  const orden = [...conGasto].sort((a, b) => costo(a) - costo(b) || b.clics - a.clics);
  const mejor = orden[0];
  const peor = orden.length > 1 ? orden[orden.length - 1] : null;
  return { mejor, peor };
}

/** Normaliza un slug a partir de un nombre: «María Laura» → «maria-laura». */
export function slugDe(nombre: string): string {
  return nombre.normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
