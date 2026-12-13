/**
 * EL INFORME DE IDENTIDAD — lo que el onboarding sabe de la persona, junto.
 *
 * Junta lo que contestó en la radiografía, en el perfil por decisiones, su
 * origen, su rueda y su pacto, y lo escribe como un informe que el equipo lee
 * en una página. Se guarda en `informes_identidad` (una fila por persona).
 * Solo cuenta lo que la persona contestó: lo que no contestó se dice como
 * «sin respuesta» y no se inventa.
 */
import { supabase } from './supabase';
import { PREGUNTAS, leerPerfil, pistaDeEneagrama, numerosDelObjetivo } from './perfilDecisiones';
import { tipo } from './eneagrama';
import { getOrigen } from './origen';
import { cabecerasConToken } from './tokenSesion';

const leerJSON = <T,>(k: string, vacio: T): T => {
  try { return JSON.parse(localStorage.getItem(k) ?? '') as T; } catch { return vacio; }
};

const fila = (et: string, v: unknown) => {
  const t = typeof v === 'string' ? v.trim() : v == null ? '' : String(v);
  return `- ${et}: ${t || 'sin respuesta'}`;
};

export function armarInforme(p: { nombre?: string; email?: string; especialidad?: string }): { datos: Record<string, unknown>; informe: string } {
  const dec = leerPerfil();
  const dx = leerJSON<Record<string, string>>('tcd_diagnostico', {});
  const sit = leerJSON<Record<string, unknown>>('tcd_situacion', {});
  const pacto = leerJSON<{ texto?: string; fecha?: string }>('tcd_pacto', {});
  const o = getOrigen();
  const pista = pistaDeEneagrama(dec).map((id) => `${id} · ${tipo(id)?.nombre ?? ''}`);
  const n = numerosDelObjetivo(dec);

  const datos = { decisiones: dec, diagnostico: dx, situacion: sit, origen: o, pacto, pistaEneagrama: pista, objetivo: n };

  const L: string[] = [];
  L.push(`# Informe de identidad · ${p.nombre || 'Sin nombre'}`, '');
  L.push('## Quién es', fila('Nombre', p.nombre), fila('Correo', p.email), fila('Especialidad', p.especialidad), '');
  L.push('## Su origen');
  L.push(fila('Por qué eligió esta profesión', o.porque), fila('La herida propia que sanó', o.herida), fila('El paciente que no olvida', o.paciente), '');
  L.push('## Su forma de ser (pista, no diagnóstico)');
  L.push(`- Pista de eneagrama: ${pista.length ? pista.join(' · ') : 'sin respuesta'}. El test del día 3 es el que manda.`);
  for (const id of ['e1', 'e2', 'e3', 'apoyo', 'momento']) {
    const q = PREGUNTAS.find((x) => x.id === id);
    L.push(fila(q?.texto ?? id, q?.opciones.find((x) => x.id === dec[id])?.texto));
  }
  L.push('', '## Su negocio hoy');
  for (const id of ['etapa', 'valor', 'llegan', 'freno']) {
    const q = PREGUNTAS.find((x) => x.id === id);
    L.push(fila(q?.texto ?? id, q?.opciones.find((x) => x.id === dec[id])?.texto));
  }
  for (const [et, k] of [['Su nicho', 'nicho'], ['Su freno al arrancar', 'freno'], ['Dinero', 'dinero'], ['Tiempo', 'tiempo'], ['Cómo llegan', 'llegan'], ['Qué entrega', 'entrega'], ['Qué publica', 'publica']] as const) {
    if (dx[k]) L.push(fila(et, dx[k]));
  }
  L.push('', '## Cómo trabajar con esta persona');
  for (const id of ['horas', 'tecnologia', 'ia']) {
    const q = PREGUNTAS.find((x) => x.id === id);
    L.push(fila(q?.texto ?? id, q?.opciones.find((x) => x.id === dec[id])?.texto));
  }
  L.push('', '## Su objetivo (objetivo, no promesa)');
  if (n) {
    L.push(`- Meta: ${n.meta} USD por mes en 90 días`, `- Tiempo: ${n.horasPorSemana} h por semana → el método (≈56 h) le lleva ${n.semanasNecesarias} semanas${n.entraEn90 ? '' : ' (no entra en 90 días con ese tiempo)'}`);
    if (n.clientesPorMes) L.push(`- Con su valor actual necesita unas ${n.clientesPorMes} personas por mes`);
  } else L.push('- sin respuesta');
  if (pacto.texto) L.push('', '## Su pacto', `"${pacto.texto}"`);
  return { datos, informe: L.join('\n') };
}

/** Guarda el informe; si la tabla aún no existe o falla, no frena el ingreso. */
export async function guardarInforme(userId: string, p: { nombre?: string; email?: string; especialidad?: string }): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { datos, informe } = armarInforme(p);
    const { error } = await supabase.from('informes_identidad').upsert({ user_id: userId, datos, informe, updated_at: new Date().toISOString() });
    if (error) { console.error('[informe] no se guardó:', error); return false; }
    // El correo sale por GHL; si no está configurado o falla, el informe ya quedó guardado.
    void cabecerasConToken().then((h) => fetch('/api/informe-identidad', { method: 'POST', headers: h })).catch(() => {});
    return true;
  } catch (e) { console.error('[informe] no se guardó:', e); return false; }
}
