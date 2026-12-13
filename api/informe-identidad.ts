/**
 * /api/informe-identidad — manda el informe de identidad por correo.
 *
 * La persona termina su onboarding, la app guarda su informe en
 * `informes_identidad` y llama acá. Esta ruta lo lee con el token de ella
 * (respeta RLS: solo puede mandar el suyo) y golpea el webhook de entrada de
 * GHL (`GHL_INFORME_WEBHOOK`) con el informe. El correo a Javo lo arma el flujo
 * de GHL. Sin la variable no sale nada: el informe igual queda en la app.
 *
 * Cuerpo que recibe el flujo: { evento: 'informe_identidad', email, nombre, informe, fecha }
 */
import { withSentry } from './_lib/sentry.js';
import { extractJwt } from './_lib/credits-server.js';
import { usuarioDeLaPuerta, SIN_PERMISO } from './_lib/puerta.js';
import { getUserClient } from './_lib/credits-server.js';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'METHOD' });
  const userId = await usuarioDeLaPuerta(req);
  if (!userId) return res.status(401).json(SIN_PERMISO);

  const url = process.env.GHL_INFORME_WEBHOOK;
  if (!url) return res.status(200).json({ enviado: false, motivo: 'sin_webhook' });

  const jwt = extractJwt(req);
  if (!jwt) return res.status(401).json(SIN_PERMISO);
  const db = getUserClient(jwt);
  const [{ data: inf }, { data: perfil }] = await Promise.all([
    db.from('informes_identidad').select('informe').eq('user_id', userId).maybeSingle(),
    db.from('profiles').select('nombre,email').eq('id', userId).maybeSingle(),
  ]);
  if (!inf?.informe) return res.status(200).json({ enviado: false, motivo: 'sin_informe' });

  try {
    const r = await fetch(url, {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        evento: 'informe_identidad',
        email: perfil?.email ?? '',
        nombre: perfil?.nombre ?? '',
        informe: inf.informe,
        fecha: new Date().toISOString(),
      }),
    });
    return res.status(200).json({ enviado: r.ok });
  } catch {
    return res.status(200).json({ enviado: false, motivo: 'fallo_de_red' });
  }
}

export default withSentry(handler);
