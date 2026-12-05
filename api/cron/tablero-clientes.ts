/**
 * /api/cron/tablero-clientes — LOS NÚMEROS DE CADA CLIENTE, SOLOS
 *
 *   GET   lo llama el cron de Vercel una vez al día (vercel.json). Auth:
 *         `Authorization: Bearer <CRON_SECRET>`.
 *   POST  el botón «Actualizar ahora» de Admin. Auth: el token del dueño
 *         (admin con admin_rol owner). Cuerpo opcional: { slug } para uno solo.
 *
 * Recorre `tablero_clientes` (activos), lee Meta y GHL de cada uno y guarda
 * `datos`, `fallas` y `actualizado`. Un cliente que falla no frena a los demás.
 */
import { getAdminClient } from '../_lib/credits-server.js';
import { withSentry, Sentry } from '../_lib/sentry.js';
import { usuarioDeLaPuerta, SIN_PERMISO } from '../_lib/puerta.js';
import { leerMeta, leerGhl } from '../_lib/tablero-clientes.js';
import type { DatosTablero } from '../../src/lib/tableroClientes.js';

type Fila = { slug: string; meta_cuenta: string | null; ghl_location: string | null };

async function esDueno(req: any): Promise<boolean> {
  const userId = await usuarioDeLaPuerta(req);
  if (!userId) return false;
  const { data } = await getAdminClient().from('profiles')
    .select('rol, admin_rol').eq('id', userId).maybeSingle();
  return data?.rol === 'admin' && (data.admin_rol ?? 'owner') === 'owner';
}

export async function actualizarUno(f: Fila, ahora = new Date()) {
  const [meta, ghl] = await Promise.all([
    f.meta_cuenta ? leerMeta(f.meta_cuenta) : Promise.resolve({ datos: null, fallas: [] as string[] }),
    f.ghl_location ? leerGhl(f.slug, f.ghl_location, ahora) : Promise.resolve({ datos: null, fallas: [] as string[] }),
  ]);
  const datos: DatosTablero = {
    meta: meta.datos,
    ghl: ghl.datos,
    desde: {
      semana: new Date(ahora.getTime() - 7 * 86_400_000).toISOString(),
      mes: new Date(ahora.getTime() - 30 * 86_400_000).toISOString(),
    },
  };
  const fallas = [...meta.fallas, ...ghl.fallas];
  const { error } = await getAdminClient().from('tablero_clientes')
    .update({ datos, fallas, actualizado: ahora.toISOString() }).eq('slug', f.slug);
  if (error) throw new Error(`${f.slug}: ${error.message}`);
  return { slug: f.slug, fallas: fallas.length };
}

async function handler(req: any, res: any) {
  if (req.method === 'POST') {
    if (!(await esDueno(req))) return res.status(401).json(SIN_PERMISO);
  } else {
    const cronSecret = process.env.CRON_SECRET;
    if (cronSecret && req.headers.authorization !== `Bearer ${cronSecret}`) {
      return res.status(401).json({ error: 'UNAUTHORIZED' });
    }
  }

  try {
    const slug = req.method === 'POST' && typeof req.body?.slug === 'string' ? req.body.slug : null;
    let q = getAdminClient().from('tablero_clientes')
      .select('slug, meta_cuenta, ghl_location').eq('activo', true);
    if (slug) q = q.eq('slug', slug);
    const { data, error } = await q;
    if (error) throw new Error(error.message);

    const filas = (data ?? []) as Fila[];
    const hechos: { slug: string; fallas: number }[] = [];
    const errores: string[] = [];
    // De a cuatro: Meta y GHL toleran eso sin cortar por límite.
    for (let i = 0; i < filas.length; i += 4) {
      const tanda = await Promise.allSettled(filas.slice(i, i + 4).map((f) => actualizarUno(f)));
      for (const r of tanda) {
        if (r.status === 'fulfilled') hechos.push(r.value);
        else { errores.push(String(r.reason?.message ?? r.reason)); Sentry.captureException(r.reason); }
      }
    }
    console.log(`[cron/tablero-clientes] ${hechos.length} actualizados, ${errores.length} con error`);
    return res.status(200).json({ ok: true, actualizados: hechos, errores });
  } catch (err) {
    Sentry.captureException(err);
    return res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
}

export default withSentry(handler);
