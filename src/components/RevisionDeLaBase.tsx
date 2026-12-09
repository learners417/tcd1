/**
 * TU REVISIÓN POR VIDEO — el pedido de material de La Base, en Hoy.
 *
 * Aparece cuando el cliente de La Base cierra la jornada del día 12, 31 o 60
 * (ver `revisionesDeLaBase.ts`). Dice qué mandar y adónde: al canal escrito
 * con el equipo. Javo responde con un video; no hay vivo.
 */
import React from 'react';
import { Video } from 'lucide-react';
import type { Profile } from '../lib/supabase';
import { claveDelDia } from '../lib/roadmapSeed';
import { esDeLaBase, revisionPendiente, revisionesEnviadas, marcarEnviada } from '../lib/revisionesDeLaBase';

export default function RevisionDeLaBase({ perfil, onIrAlEquipo }: {
  perfil?: Partial<Profile> | null;
  onIrAlEquipo: () => void;
}) {
  const [enviadas, setEnviadas] = React.useState(() => revisionesEnviadas());
  const hechas = React.useMemo(() => {
    try { return new Set<string>(JSON.parse(localStorage.getItem('tcd_hoja_ruta_v2') ?? '[]')); }
    catch { return new Set<string>(); }
  }, []);
  if (!esDeLaBase(perfil)) return null;
  const r = revisionPendiente((dia) => hechas.has(claveDelDia(dia)), enviadas);
  if (!r) return null;

  return (
    <section className="card-panel rounded-2xl p-5 border border-gold/25" aria-label="Tu revisión por video">
      <p className="text-sm font-bold uppercase tracking-[0.16em] text-goldhi flex items-center gap-2">
        <Video className="w-4 h-4" /> Tu revisión {r.n} de 3 · por video
      </p>
      <h3 className="mt-2 text-[22px] leading-tight text-cream" style={{ fontFamily: 'var(--font-display)' }}>
        {r.que}
      </h3>
      <p className="mt-2 text-[15px] text-cream/75 leading-relaxed">
        Manda esto al equipo: {r.manda} Javo lo mira y te responde con un video.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button onClick={onIrAlEquipo}
          className="btn-primary text-cream text-sm font-bold px-5 py-3 rounded-xl">
          Mandar mi material →
        </button>
        <button onClick={() => { marcarEnviada(r.n); setEnviadas(revisionesEnviadas()); }}
          className="text-sm text-cream/55 underline underline-offset-2 hover:text-cream">
          Ya lo mandé
        </button>
      </div>
    </section>
  );
}
