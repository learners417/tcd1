/**
 * LA COLECCIÓN POR DENTRO — el negocio de la Colección Libres en una pantalla.
 *
 * Tres preguntas, en este orden: qué le toca al equipo hoy (los avisos),
 * cuánto se vendió de cada escalón, y en qué paisaje del Método LIBRE anda la
 * gente. Las cuentas viven en lib/laColeccion.ts.
 */
import { useMemo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ESCALONES, PAISAJES, resumir, type Aviso, type PerfilColeccion } from '../../lib/laColeccion';
import { TABLERO_EN_VIVO } from '../../lib/misNegocios';

const ETIQUETA: Record<Aviso['tipo'], { t: string; c: string }> = {
  vence:     { t: 'Momento del 497', c: 'text-gold border-gold/40' },
  revision:  { t: 'Revisión de La Base', c: 'text-[#C9A2E0] border-[#C9A2E0]/40' },
  subcuenta: { t: 'Subcuenta GHL', c: 'text-[#8FC1E3] border-[#8FC1E3]/40' },
  quieto:    { t: 'Se frenó', c: 'text-danger border-danger/40' },
};

export default function LaColeccion({ perfiles }: { perfiles: PerfilColeccion[] }) {
  const r = useMemo(() => resumir(perfiles), [perfiles]);
  const enCamino = PAISAJES.reduce((s, p) => s + r.porPaisaje[p.letra], 0);
  const maxPaisaje = Math.max(1, ...PAISAJES.map((p) => r.porPaisaje[p.letra]));

  return (
    <div className="max-w-4xl mx-auto space-y-5">

      {/* ── LO QUE TOCA HOY ── */}
      <section className="rounded-2xl border border-gold/25 bg-gold/[0.04] p-5">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-gold/70 mb-1">Lo que toca hoy</p>
        {r.avisos.length === 0 ? (
          <p className="text-sm text-cream/75">Nada pendiente con la Colección. Todo el mundo anda solo.</p>
        ) : (
          <ul className="divide-y divide-cream/10">
            {r.avisos.map((a) => (
              <li key={a.id} className="py-2.5 flex flex-wrap gap-x-3 gap-y-1 items-baseline">
                <span className={`text-xs rounded-full border px-2 py-0.5 ${ETIQUETA[a.tipo].c}`}>{ETIQUETA[a.tipo].t}</span>
                <span className="text-sm text-cream">{a.nombre}</span>
                <span className="text-sm text-cream/65 basis-full sm:basis-auto">{a.que}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ── LA ESCALERA ── */}
      <section className="rounded-2xl border border-cream/12 p-5">
        <div className="flex items-baseline justify-between gap-3 flex-wrap mb-3">
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-cream/50">La escalera, en cuentas de la app</p>
          <p className="text-sm text-cream/60">{r.nuevas7} nuevas en 7 días · {r.nuevas30} en 30</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {ESCALONES.map((e) => (
            <div key={e.id} className={`rounded-xl border p-3 ${e.coleccion ? 'border-gold/25' : 'border-cream/10'}`}>
              <p className="text-2xl text-cream" style={{ fontFamily: 'var(--font-display)' }}>{r.porEscalon[e.id]}</p>
              <p className="text-sm text-cream/80">{e.nombre}</p>
              <p className="text-xs text-cream/45">USD {e.precio}</p>
            </div>
          ))}
        </div>
        <p className="text-sm text-cream/60 mt-3">
          {r.subieron} {r.subieron === 1 ? 'persona entró' : 'personas entraron'} por Tu nuevo precio y hoy {r.subieron === 1 ? 'tiene' : 'tienen'} un escalón más alto.
        </p>
        <a href={TABLERO_EN_VIVO} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm text-gold mt-2 underline underline-offset-2">
          El lector (solo libros) no tiene cuenta: sus compras y la caja están en el tablero en vivo
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </section>

      {/* ── EL MÉTODO LIBRE ── */}
      <section className="rounded-2xl border border-cream/12 p-5">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-cream/50 mb-1">Dónde anda cada uno</p>
        <p className="text-sm text-cream/55 mb-3">
          Quienes tienen los 90 días abiertos (Tu Sistema y La Base), por paisaje del Método LIBRE.
        </p>
        <div className="space-y-2">
          {PAISAJES.map((p) => (
            <div key={p.letra} className="flex items-center gap-3">
              <span className="w-6 text-gold text-lg text-center" style={{ fontFamily: 'var(--font-display)' }}>{p.letra}</span>
              <span className="w-32 sm:w-56 text-sm text-cream/80 shrink-0">{p.nombre} · {p.libro}<span className="text-cream/40"> · {p.desde}-{p.hasta}</span></span>
              <div className="flex-1 h-2 rounded-full bg-cream/10 overflow-hidden">
                <div className="h-full rounded-full bg-gold" style={{ width: `${(r.porPaisaje[p.letra] / maxPaisaje) * 100}%` }} />
              </div>
              <span className="w-8 text-right text-sm text-cream">{r.porPaisaje[p.letra]}</span>
            </div>
          ))}
        </div>
        <p className="text-sm text-cream/55 mt-3">
          {enCamino} en camino · {r.antes} por empezar · {r.terminaron} ya pasaron el día 90
        </p>
      </section>
    </div>
  );
}
