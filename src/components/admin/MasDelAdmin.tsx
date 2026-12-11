/**
 * MÁS — todo lo que no se usa todos los días, en una lista simple.
 *
 * 11 dic 2026: el Admin tenía 21 pantallas repartidas en cuatro momentos y
 * varias mostraban lo mismo. Las que no son de todos los días se juntan acá,
 * con una línea que dice para qué sirve cada una. No se borró ninguna.
 */
import { ChevronRight } from 'lucide-react';

export interface EntradaMas { id: string; label: string; para: string; grupo: string }

export default function MasDelAdmin({ entradas, ir }: {
  entradas: EntradaMas[];
  ir: (id: string) => void;
}) {
  const grupos = [...new Set(entradas.map((e) => e.grupo))];
  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {grupos.map((g) => (
        <section key={g} className="rounded-2xl border border-cream/12 overflow-hidden">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-cream/55 px-5 pt-4 pb-2">{g}</p>
          <ul className="divide-y divide-cream/10">
            {entradas.filter((e) => e.grupo === g).map((e) => (
              <li key={e.id}>
                <button onClick={() => ir(e.id)}
                  className="w-full text-left px-5 py-3 flex items-center gap-3 min-h-[44px] hover:bg-gold/[0.05] group">
                  <span className="flex-1">
                    <span className="block text-[15px] text-cream group-hover:text-gold">{e.label}</span>
                    <span className="block text-sm text-cream/60">{e.para}</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-cream/45" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
