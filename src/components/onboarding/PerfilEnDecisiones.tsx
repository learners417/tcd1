import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { PREGUNTAS, TOTAL_PREGUNTAS, leerPerfil, guardarPerfil, numerosDelObjetivo, type Respuestas } from '../../lib/perfilDecisiones';

const BLOQUES: Record<string, string> = {
  'tu-ritmo': 'Tu ritmo', 'tu-negocio': 'Tu negocio', 'tu-forma': 'Tu forma de ser',
  'tu-freno': 'Tu freno', 'tu-meta': 'Tu objetivo',
};

/**
 * Una pregunta por pantalla, de 3 a 5 opciones, un toque y listo.
 * Al final: su objetivo con los números detrás, y puede cambiarlo.
 */
export default function PerfilEnDecisiones({ onListo }: { onListo: () => void }) {
  const [r, setR] = useState<Respuestas>(() => leerPerfil());
  const [i, setI] = useState(() => {
    const prim = PREGUNTAS.findIndex((q) => !leerPerfil()[q.id]);
    return prim === -1 ? TOTAL_PREGUNTAS : prim;
  });

  const elegir = (id: string, v: string) => {
    const nuevo = { ...r, [id]: v };
    setR(nuevo); guardarPerfil(nuevo);
    setTimeout(() => setI((x) => Math.max(x, 0) + 1), 180);
  };

  if (i >= TOTAL_PREGUNTAS) {
    const n = numerosDelObjetivo(r);
    const meta = PREGUNTAS.find((q) => q.id === 'meta')!;
    return (
      <div className="bg-panel border rounded-3xl p-8 space-y-5" style={{ borderColor: 'var(--line, rgba(142,104,36,0.18))' }}>
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-gold">Tu objetivo</p>
        {n ? (
          <>
            <p className="text-2xl font-serif text-cream">{n.meta.toLocaleString('es-AR')} USD por mes en 90 días</p>
            <ul className="space-y-2 text-[17px] text-cream/80">
              <li>Tiempo: {n.horasPorSemana} h por semana. El método pide unas 56 h: te lleva {n.semanasNecesarias} semanas{n.entraEn90 ? '.' : ', más de los 90 días.'}</li>
              {n.clientesPorMes && <li>Con tu valor actual necesitas unas {n.clientesPorMes} personas por mes.</li>}
            </ul>
            <p className="text-sm text-cream/55">Es un objetivo, no una promesa. Si te parece mucho o poco, cámbialo ahora.</p>
          </>
        ) : null}
        <div className="grid gap-2">
          {meta.opciones.map((o) => (
            <button key={o.id} onClick={() => { const nv = { ...r, meta: o.id }; setR(nv); guardarPerfil(nv); }}
              className={`min-h-[48px] rounded-xl border px-4 text-left text-[17px] ${r.meta === o.id ? 'border-gold text-gold' : 'border-[var(--line2,#DFD3BC)] text-cream/80'}`}>
              {o.texto}
            </button>
          ))}
        </div>
        <button onClick={onListo} className="w-full min-h-[48px] btn-primary rounded-xl text-[17px] font-bold">Sigue</button>
      </div>
    );
  }

  const q = PREGUNTAS[i];
  return (
    <div className="bg-panel border rounded-3xl p-8 space-y-5" style={{ borderColor: 'var(--line, rgba(142,104,36,0.18))' }}>
      <div className="flex items-center justify-between">
        <button onClick={() => setI((x) => Math.max(0, x - 1))} disabled={i === 0} aria-label="Volver"
          className="min-h-[44px] min-w-[44px] flex items-center text-cream/50 disabled:opacity-20"><ArrowLeft className="w-5 h-5" /></button>
        <p className="text-sm uppercase tracking-[0.2em] text-gold">{BLOQUES[q.bloque]} · {i + 1} de {TOTAL_PREGUNTAS}</p>
      </div>
      <h2 className="text-2xl font-serif text-cream leading-snug">{q.texto}</h2>
      {q.ayuda && <p className="text-sm text-cream/55">{q.ayuda}</p>}
      <div className="grid gap-2">
        {q.opciones.map((o) => (
          <button key={o.id} onClick={() => elegir(q.id, o.id)}
            className={`min-h-[52px] rounded-xl border px-4 text-left text-[17px] ${r[q.id] === o.id ? 'border-gold text-gold' : 'border-[var(--line2,#DFD3BC)] text-cream/85 active:border-gold'}`}>
            {o.texto}
          </button>
        ))}
      </div>
    </div>
  );
}
