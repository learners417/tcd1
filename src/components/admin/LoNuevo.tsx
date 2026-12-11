/**
 * LO NUEVO — la parte de arriba de la Bandeja.
 *
 * 11 dic 2026 (TCD): «es un caos, no me permite operar ni gestionar nada».
 * Lo primero que tiene que ver quien abre el Admin es lo que pide una mano:
 * quién compró en la última semana y qué le toca a cada persona de la
 * Colección. Cada fila abre la ficha de esa persona.
 */
import { useMemo } from 'react';
import { ChevronRight } from 'lucide-react';
import { ESCALONES, escalonDe, resumir, type Aviso, type PerfilColeccion } from '../../lib/laColeccion';

const ETIQUETA: Record<Aviso['tipo'] | 'compra', string> = {
  compra: 'Compra nueva',
  vence: 'Momento del 497',
  revision: 'Revisión de La Base',
  subcuenta: 'Subcuenta GHL',
  quieto: 'Se frenó',
};

interface Fila { id: string; personaId: string; nombre: string; tipo: keyof typeof ETIQUETA; que: string }

export default function LoNuevo({ perfiles, onAbrir }: {
  perfiles: PerfilColeccion[];
  onAbrir: (id: string) => void;
}) {
  const filas = useMemo<Fila[]>(() => {
    const hoy = Date.now();
    const compras: Fila[] = perfiles
      .filter((p) => p.created_at && hoy - new Date(p.created_at).getTime() <= 7 * 86400000)
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
      .map((p) => {
        const e = ESCALONES.find((x) => x.id === escalonDe(p));
        const fecha = new Date(String(p.created_at)).toLocaleDateString('es', { day: 'numeric', month: 'short' });
        return {
          id: `${p.id}-compra`, personaId: p.id, nombre: p.nombre || p.email || 'Sin nombre', tipo: 'compra' as const,
          que: `${e ? `${e.nombre} · USD ${e.precio}` : 'Alta'} · entró el ${fecha}`,
        };
      });
    const avisos: Fila[] = resumir(perfiles).avisos.map((a) => ({
      id: a.id, personaId: a.personaId,
      nombre: a.nombre, tipo: a.tipo, que: a.que,
    }));
    return [...compras, ...avisos];
  }, [perfiles]);

  return (
    <section className="rounded-2xl border border-gold/25 bg-gold/[0.04] p-5 mb-4">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold/80 mb-1">Lo nuevo</p>
      {filas.length === 0 ? (
        <p className="text-sm text-cream/75">Ninguna compra en 7 días y nada pendiente con la Colección.</p>
      ) : (
        <ul className="divide-y divide-cream/10">
          {filas.map((f) => (
            <li key={f.id}>
              <button onClick={() => onAbrir(f.personaId)}
                className="w-full text-left py-2.5 flex items-center gap-3 min-h-[44px] group">
                <span className="text-xs rounded-full border border-gold/35 text-gold px-2 py-0.5 shrink-0">{ETIQUETA[f.tipo]}</span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm text-cream group-hover:text-gold">{f.nombre}</span>
                  <span className="block text-sm text-cream/65">{f.que}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-cream/45 shrink-0" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
