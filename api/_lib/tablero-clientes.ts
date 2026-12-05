/**
 * LEER LOS NÚMEROS DE UN CLIENTE — Meta y GHL, directo a sus APIs.
 *
 * Las llaves salen solo de las variables de entorno (regla del CLAUDE.md del
 * repo: nunca los conectores de claude.ai, nunca una llave en el código):
 *
 *   META_SYSTEM_TOKEN    token de un usuario del sistema del portafolio de TCD,
 *                        con `ads_read` y acceso de socio a cada cuenta.
 *   META_API_VERSION     opcional, por defecto v26.0.
 *   GHL_TOKEN_<SLUG>     integración privada de la subcuenta del cliente
 *                        (slug en mayúsculas y con _: GHL_TOKEN_MARIA_LAURA).
 *   GHL_AGENCY_TOKEN     opcional: llave de la agencia, para pedir la de cada
 *   GHL_COMPANY_ID       subcuenta con /oauth/locationToken cuando no hay una propia.
 *
 * Cada lectura devuelve datos o una falla escrita en castellano, nunca tira:
 * que la cuenta de un cliente falle no puede dejar a los demás sin tablero.
 */
import type {
  DatosMeta, DatosGhl, NumerosMeta, NumerosGhl, FilaCampana, FilaAnuncio,
} from '../../src/lib/tableroClientes.js';
import { NUMEROS_META_VACIOS, NUMEROS_GHL_VACIOS } from '../../src/lib/tableroClientes.js';

const GHL_BASE = 'https://services.leadconnectorhq.com';
const GHL_VERSION = '2021-07-28';

type Resultado<T> = { datos: T | null; fallas: string[] };

async function pedir(url: string, init: RequestInit = {}, ms = 20_000): Promise<any> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { ...init, signal: ctrl.signal });
    const texto = await r.text();
    let cuerpo: any = null;
    try { cuerpo = texto ? JSON.parse(texto) : null; } catch { cuerpo = texto; }
    if (!r.ok) {
      const msg = cuerpo?.error?.message || cuerpo?.message || (typeof cuerpo === 'string' ? cuerpo.slice(0, 160) : '');
      throw new Error(`${r.status} ${msg}`.trim());
    }
    return cuerpo;
  } finally {
    clearTimeout(t);
  }
}

// ─── META ────────────────────────────────────────────────────────────

const ACCIONES_RESULTADO = [
  // Primero el agregado; si no está, los de píxel. Nunca se suman dos del mismo tipo.
  ['lead', 'offsite_conversion.fb_pixel_lead', 'onsite_conversion.lead_grouped'],
  ['schedule_total', 'offsite_conversion.fb_pixel_schedule', 'schedule_website', 'schedule'],
];

function valorAccion(acciones: any[] | undefined, tipo: string): number {
  const a = acciones?.find((x) => x?.action_type === tipo);
  return a ? Number(a.value) || 0 : 0;
}

export function numerosDeInsight(fila: any): NumerosMeta {
  if (!fila) return { ...NUMEROS_META_VACIOS };
  const acciones = fila.actions as any[] | undefined;
  let resultados = 0;
  for (const grupo of ACCIONES_RESULTADO) {
    const primero = grupo.map((t) => valorAccion(acciones, t)).find((v) => v > 0);
    resultados += primero ?? 0;
  }
  return {
    gasto: Number(fila.spend) || 0,
    impresiones: Number(fila.impressions) || 0,
    clics: Number(fila.inline_link_clicks) || 0,
    visitas: valorAccion(acciones, 'landing_page_view'),
    resultados,
  };
}

export async function leerMeta(cuenta: string): Promise<Resultado<DatosMeta>> {
  const token = process.env.META_SYSTEM_TOKEN;
  if (!token) return { datos: null, fallas: ['Falta la llave de Meta (META_SYSTEM_TOKEN)'] };
  const v = process.env.META_API_VERSION || 'v26.0';
  const base = `https://graph.facebook.com/${v}/act_${cuenta}`;
  const auth = { headers: { Authorization: `Bearer ${token}` } };
  const campos = 'spend,impressions,inline_link_clicks,actions';
  const q = (o: Record<string, string>) => new URLSearchParams(o).toString();

  try {
    const [cuentaInfo, semana, mes, campanas, anuncios] = await Promise.all([
      pedir(`${base}?${q({ fields: 'currency' })}`, auth),
      pedir(`${base}/insights?${q({ date_preset: 'last_7d', fields: campos })}`, auth),
      pedir(`${base}/insights?${q({ date_preset: 'last_30d', fields: campos })}`, auth),
      pedir(`${base}/insights?${q({ date_preset: 'last_30d', level: 'campaign', limit: '100',
        fields: `campaign_id,campaign_name,${campos}` })}`, auth),
      pedir(`${base}/insights?${q({ date_preset: 'last_7d', level: 'ad', limit: '200',
        fields: `ad_id,ad_name,campaign_name,${campos}` })}`, auth),
    ]);
    const filasCampana: FilaCampana[] = (campanas?.data ?? [])
      .map((c: any) => ({ id: String(c.campaign_id), nombre: String(c.campaign_name ?? ''), ...numerosDeInsight(c) }))
      .filter((c: FilaCampana) => c.gasto > 0)
      .sort((a: FilaCampana, b: FilaCampana) => b.gasto - a.gasto);
    const filasAnuncio: FilaAnuncio[] = (anuncios?.data ?? [])
      .map((a: any) => ({ id: String(a.ad_id), nombre: String(a.ad_name ?? ''), campana: String(a.campaign_name ?? ''),
        ...numerosDeInsight(a) }))
      .filter((a: FilaAnuncio) => a.gasto > 0)
      .sort((a: FilaAnuncio, b: FilaAnuncio) => b.gasto - a.gasto);
    return {
      datos: {
        moneda: String(cuentaInfo?.currency ?? 'USD'),
        semana: numerosDeInsight(semana?.data?.[0]),
        mes: numerosDeInsight(mes?.data?.[0]),
        campanas: filasCampana.slice(0, 20),
        anuncios: filasAnuncio.slice(0, 40),
      },
      fallas: [],
    };
  } catch (e) {
    return { datos: null, fallas: [`Meta no respondió: ${(e as Error).message}`] };
  }
}

// ─── GHL ─────────────────────────────────────────────────────────────

export function nombreDeLlaveGhl(slug: string): string {
  return `GHL_TOKEN_${slug.toUpperCase().replace(/[^A-Z0-9]+/g, '_')}`;
}

async function llaveGhl(slug: string, location: string): Promise<string | null> {
  const propia = process.env[nombreDeLlaveGhl(slug)];
  if (propia) return propia;
  const agencia = process.env.GHL_AGENCY_TOKEN;
  const companyId = process.env.GHL_COMPANY_ID;
  if (!agencia || !companyId) return null;
  const r = await pedir(`${GHL_BASE}/oauth/locationToken`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${agencia}`, Version: GHL_VERSION,
      'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json',
    },
    body: new URLSearchParams({ companyId, locationId: location }).toString(),
  });
  return r?.access_token ?? null;
}

function enPeriodo(fecha: unknown, desde: number, hasta: number): boolean {
  const t = typeof fecha === 'number' ? fecha : Date.parse(String(fecha ?? ''));
  return Number.isFinite(t) && t >= desde && t <= hasta;
}

export async function leerGhl(slug: string, location: string, ahora = new Date()): Promise<Resultado<DatosGhl>> {
  let token: string | null;
  try {
    token = await llaveGhl(slug, location);
  } catch (e) {
    return { datos: null, fallas: [`GHL no dio la llave de la subcuenta: ${(e as Error).message}`] };
  }
  if (!token) return { datos: null, fallas: [`Falta la llave de GHL (${nombreDeLlaveGhl(slug)})`] };

  const h = { Authorization: `Bearer ${token}`, Version: GHL_VERSION, Accept: 'application/json' };
  const hasta = ahora.getTime();
  const semanaDesde = hasta - 7 * 86_400_000;
  const mesDesde = hasta - 30 * 86_400_000;
  const fallas: string[] = [];
  const semana: NumerosGhl = { ...NUMEROS_GHL_VACIOS };
  const mes: NumerosGhl = { ...NUMEROS_GHL_VACIOS };
  let abiertas = 0;
  let abiertasValor = 0;

  // Contactos nuevos
  const contar = async (desde: number) => {
    const r = await pedir(`${GHL_BASE}/contacts/search`, {
      method: 'POST', headers: { ...h, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        locationId: location, page: 1, pageLimit: 1,
        filters: [{ field: 'dateAdded', operator: 'range',
          value: { gte: new Date(desde).toISOString(), lte: new Date(hasta).toISOString() } }],
      }),
    });
    return Number(r?.total) || 0;
  };
  try {
    [semana.contactos, mes.contactos] = await Promise.all([contar(semanaDesde), contar(mesDesde)]);
  } catch (e) { fallas.push(`GHL contactos: ${(e as Error).message}`); }

  // Agendas: citas creadas en el período (no canceladas) y asistencias de citas ya ocurridas.
  try {
    const cals = await pedir(`${GHL_BASE}/calendars/?${new URLSearchParams({ locationId: location })}`, { headers: h });
    const ids: string[] = (cals?.calendars ?? []).map((c: any) => String(c.id));
    const ventana = { startTime: String(mesDesde), endTime: String(hasta + 60 * 86_400_000) };
    const listas = await Promise.all(ids.map((calendarId) =>
      pedir(`${GHL_BASE}/calendars/events?${new URLSearchParams({ locationId: location, calendarId, ...ventana })}`, { headers: h })
        .then((r) => (r?.events ?? []) as any[])));
    for (const ev of listas.flat()) {
      const estado = String(ev?.appointmentStatus ?? '').toLowerCase();
      if (estado === 'cancelled' || estado === 'invalid') continue;
      const creada = ev?.dateAdded ?? ev?.startTime;
      if (enPeriodo(creada, mesDesde, hasta)) mes.agendas++;
      if (enPeriodo(creada, semanaDesde, hasta)) semana.agendas++;
      if (enPeriodo(ev?.startTime, mesDesde, hasta)) {
        if (estado === 'showed') mes.asistencias++;
        if (estado === 'noshow') mes.ausencias++;
      }
      if (enPeriodo(ev?.startTime, semanaDesde, hasta)) {
        if (estado === 'showed') semana.asistencias++;
        if (estado === 'noshow') semana.ausencias++;
      }
    }
  } catch (e) { fallas.push(`GHL agenda: ${(e as Error).message}`); }

  // Oportunidades: ganadas en el período y abiertas hoy.
  try {
    for (let page = 1; page <= 5; page++) {
      const r = await pedir(`${GHL_BASE}/opportunities/search?${new URLSearchParams({
        location_id: location, status: 'won', limit: '100', page: String(page) })}`, { headers: h });
      const opps: any[] = r?.opportunities ?? [];
      for (const o of opps) {
        const cuando = o?.lastStatusChangeAt ?? o?.updatedAt ?? o?.createdAt;
        const monto = Number(o?.monetaryValue) || 0;
        if (enPeriodo(cuando, mesDesde, hasta)) { mes.ventas++; mes.vendido += monto; }
        if (enPeriodo(cuando, semanaDesde, hasta)) { semana.ventas++; semana.vendido += monto; }
      }
      if (opps.length < 100) break;
    }
    const r = await pedir(`${GHL_BASE}/opportunities/search?${new URLSearchParams({
      location_id: location, status: 'open', limit: '100' })}`, { headers: h });
    abiertas = Number(r?.meta?.total) || (r?.opportunities?.length ?? 0);
    abiertasValor = (r?.opportunities ?? []).reduce((s: number, o: any) => s + (Number(o?.monetaryValue) || 0), 0);
  } catch (e) { fallas.push(`GHL oportunidades: ${(e as Error).message}`); }

  // Cobrado en GHL (si la subcuenta cobra por GHL).
  try {
    const r = await pedir(`${GHL_BASE}/payments/transactions?${new URLSearchParams({
      altId: location, altType: 'location', limit: '100',
      startAt: new Date(mesDesde).toISOString(), endAt: new Date(hasta).toISOString() })}`, { headers: h });
    for (const t of (r?.data ?? []) as any[]) {
      const estado = String(t?.status ?? '').toLowerCase();
      if (estado && estado !== 'succeeded') continue;
      const monto = Number(t?.amount) || 0;
      const cuando = t?.createdAt;
      if (enPeriodo(cuando, mesDesde, hasta)) mes.cobrado += monto;
      if (enPeriodo(cuando, semanaDesde, hasta)) semana.cobrado += monto;
    }
  } catch (e) { fallas.push(`GHL cobros: ${(e as Error).message}`); }

  return { datos: { semana, mes, abiertas, abiertasValor }, fallas };
}
