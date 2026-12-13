/** Prueba: el bloque del momento y la pausa de 24 h. Se corre con `npx tsx`. */
import assert from 'node:assert/strict';
const mem = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, v),
};
const m = await import('../src/lib/agents/momento');
const { AGENTES } = await import('../src/lib/agents');

const b = m.bloqueDelMomento({ dia_programa: 3 } as any, new Set(), 'Caro');
assert.match(b, /Hoy es el día \d+ de 90/);
assert.match(b, /No hay «modo libre»/);
assert.ok(b.includes(m.MARCA_BLOQUEO));
assert.equal(m.momentoDeLaPersona({ dia_programa: 3 } as any, new Set()).paisaje.length > 0, true);

// La marca se saca del texto y se detecta.
const r = m.leerMarcaDeBloqueo(`Seguimos mañana.\n${m.MARCA_BLOQUEO}`);
assert.equal(r.bloquear, true);
assert.equal(r.texto, 'Seguimos mañana.');
assert.equal(m.leerMarcaDeBloqueo('hola').bloquear, false);

// La pausa dura 24 h y no mezcla entrenadores ni personas.
const t0 = 1_000_000;
m.bloquearEntrenador('u1', 'caro', t0);
assert.ok(m.pausadoHasta('u1', 'caro', t0 + 23 * 3_600_000));
assert.equal(m.pausadoHasta('u1', 'caro', t0 + 25 * 3_600_000), null);
assert.equal(m.pausadoHasta('u1', 'lucas', t0), null);
assert.equal(m.pausadoHasta('u2', 'caro', t0), null);

// Ningún entrenador conserva un modo libre.
for (const a of AGENTES) {
  assert.ok(!a.initialQuickReplies.some((q) => q.id === 'libre'), a.id);
  assert.ok(!/MODO 2 · (PRÁCTICA )?LIBRE/.test(a.sistemPrompt({}, undefined)), a.id);
}
console.log('ok · el momento de los entrenadores');
