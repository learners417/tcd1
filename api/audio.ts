/**
 * LOS AUDIOS — «Antes del viento» y las meditaciones, solo para quien entró.
 *
 * Dos pasos, porque un `<audio src>` no puede mandar el token de la sesión:
 *
 *   1) POST /api/audio  { clave }  con Authorization: Bearer <jwt>
 *      Pregunta quién es (la puerta) y qué pagó (su ficha). Si le toca,
 *      contesta { url } con una firma que vale seis horas.
 *
 *   2) GET /api/audio?clave=…&vence=…&firma=…
 *      La firma se comprueba sin ir a la base, y se manda el MP3 en tramos de
 *      hasta 3 MB (206 Partial Content), que es lo que piden los navegadores
 *      para poder adelantar y volver. Cortar en tramos además deja cada
 *      respuesta lejos del techo de 4,5 MB de las funciones.
 *
 * Los archivos viven en `audios/` y viajan con esta función
 * (`includeFiles` en vercel.json). No están en `public/` a propósito: ahí se
 * los podía pasar cualquiera, y el acceso a la app es siempre pago.
 *
 * Qué abre cada plan: las meditaciones, a todos los que entraron. El audio de
 * una jornada, a quien tiene esa jornada en su plan (el de entrada abre los
 * días 1 a 5).
 */
import { createHmac, timingSafeEqual } from 'node:crypto';
import { open, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { withSentry } from './_lib/sentry.js';
import { usuarioDeLaPuerta, SIN_PERMISO } from './_lib/puerta.js';
import { getAdminClient } from './_lib/credits-server.js';
import { audioPorClave, type AudioDelDia } from '../src/lib/audiosColeccion.js';
import { PILAR_MAX, planDe, accesoVencido } from '../src/lib/planes.js';

const SEIS_HORAS = 6 * 60 * 60;
const TRAMO = 3 * 1024 * 1024;

function secreto(): string | null {
  const base = process.env.AUDIO_FIRMA_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base) return null;
  // Derivado: la llave de la base nunca se usa tal cual como firma.
  return createHmac('sha256', base).update('audios-coleccion-v1').digest('hex');
}

function firmar(clave: string, vence: number, s: string): string {
  return createHmac('sha256', s).update(`${clave}.${vence}`).digest('base64url');
}

function firmaValida(clave: string, vence: number, firma: string, s: string): boolean {
  if (!Number.isFinite(vence) || vence < Math.floor(Date.now() / 1000)) return false;
  const a = Buffer.from(firmar(clave, vence, s));
  const b = Buffer.from(firma);
  return a.length === b.length && timingSafeEqual(a, b);
}

function esDelDia(a: object): a is AudioDelDia {
  return 'dia' in a;
}

async function pedirPase(req: any, res: any) {
  const userId = await usuarioDeLaPuerta(req);
  if (!userId) return res.status(401).json(SIN_PERMISO);

  const clave = String(req.body?.clave ?? req.query?.clave ?? '');
  const audio = audioPorClave(clave);
  if (!audio) return res.status(404).json({ error: 'NO_EXISTE' });

  const s = secreto();
  if (!s) return res.status(500).json({ error: 'SIN_CONFIGURAR' });

  // Lo que pagó manda. Si la ficha no contesta, no se le corta a nadie que ya
  // pasó la puerta: la misma regla que `planDelCliente` en la app.
  let perfil: Record<string, unknown> | null = null;
  try {
    const { data } = await getAdminClient()
      .from('profiles')
      .select('plan, plan_comercial, acceso_hasta')
      .eq('id', userId)
      .maybeSingle();
    perfil = data ?? null;
  } catch { /* la puerta ya dijo que es alguien de la casa */ }

  if (perfil && accesoVencido(perfil as never)) {
    return res.status(403).json({ error: 'ACCESO_VENCIDO', message: 'Tu acceso terminó.' });
  }
  if (esDelDia(audio)) {
    const plan = planDe(perfil as never);
    if (audio.pilar > PILAR_MAX[plan]) {
      return res.status(403).json({ error: 'FUERA_DEL_PLAN', message: 'Este audio es de una jornada que tu plan todavía no abre.' });
    }
  }

  const vence = Math.floor(Date.now() / 1000) + SEIS_HORAS;
  const url = `/api/audio?clave=${encodeURIComponent(clave)}&vence=${vence}&firma=${firmar(clave, vence, s)}`;
  return res.status(200).json({ url, vence });
}

async function mandarAudio(req: any, res: any) {
  const clave = String(req.query?.clave ?? '');
  const vence = Number(req.query?.vence);
  const firma = String(req.query?.firma ?? '');
  const s = secreto();
  const audio = audioPorClave(clave);
  if (!s || !audio || !firmaValida(clave, vence, firma, s)) {
    return res.status(403).json({ error: 'PASE_VENCIDO' });
  }

  const ruta = join(process.cwd(), 'audios', audio.archivo);
  let total: number;
  try {
    total = (await stat(ruta)).size;
  } catch {
    return res.status(404).json({ error: 'NO_EXISTE' });
  }

  // «bytes=inicio-fin»; sin Range se contesta igual el primer tramo como 206,
  // así el navegador sabe el largo y pide el resto.
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers?.range ?? ''));
  let inicio = m && m[1] ? Number(m[1]) : 0;
  let fin = m && m[2] ? Number(m[2]) : total - 1;
  if (m && !m[1] && m[2]) { inicio = Math.max(0, total - Number(m[2])); fin = total - 1; }
  if (inicio >= total || inicio > fin) {
    res.setHeader('Content-Range', `bytes */${total}`);
    return res.status(416).end();
  }
  fin = Math.min(fin, total - 1, inicio + TRAMO - 1);

  const largo = fin - inicio + 1;
  const buf = Buffer.alloc(largo);
  const fh = await open(ruta, 'r');
  try {
    await fh.read(buf, 0, largo, inicio);
  } finally {
    await fh.close();
  }

  res.setHeader('Content-Type', 'audio/mpeg');
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Content-Range', `bytes ${inicio}-${fin}/${total}`);
  res.setHeader('Content-Length', String(largo));
  // Privado: que ningún CDN lo guarde para otro.
  res.setHeader('Cache-Control', 'private, max-age=21600');
  return res.status(206).end(buf);
}

async function handler(req: any, res: any) {
  if (req.method === 'POST') return pedirPase(req, res);
  if (req.method === 'GET' || req.method === 'HEAD') return mandarAudio(req, res);
  res.setHeader('Allow', 'GET, HEAD, POST');
  return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
}

export default withSentry(handler);
