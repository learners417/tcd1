/**
 * MIS NEGOCIOS — la puerta del momento «El Negocio».
 *
 * Las mismas carpetas que «Mis pizarras» (lib/misNegocios.ts), con la cifra
 * viva de los dos negocios que la app ve por dentro: cuántos clientes de
 * Tu Clínica Digital y cuántas cuentas de la Colección hay hoy.
 */
import { useMemo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  CARPETAS, MIS_PIZARRAS, TABLERO_EN_VIVO, DIRECTIVAS, type Carpeta,
} from '../../lib/misNegocios';
import { escalonDe, resumir, type PerfilColeccion } from '../../lib/laColeccion';

interface Props {
  perfiles: PerfilColeccion[];
  /** Abre otra pantalla del Admin. */
  irA: (tab: 'libres' | 'clientes' | 'numeros') => void;
}

const fuera = { target: '_blank', rel: 'noopener noreferrer' } as const;

function Tapa({ c, vivo, onAdentro, adentro }: {
  c: Carpeta; vivo?: { cifra: string; nota: string }; onAdentro?: () => void; adentro?: string;
}) {
  return (
    <div className="relative pt-3">
      <span aria-hidden className="absolute top-0 left-0 h-4 w-2/5 rounded-t-lg" style={{ background: c.color }} />
      <div className="rounded-b-xl rounded-tr-xl p-4 text-[#F7F1E6] shadow-lg flex flex-col gap-1.5 min-h-[170px]"
        style={{ background: c.color }}>
        <a href={c.url} {...fuera} className="group">
          <b className="block text-xl leading-tight group-hover:underline" style={{ fontFamily: 'var(--font-display)' }}>
            {c.nombre}
          </b>
          <span className="block text-sm opacity-85">{c.negocio}</span>
        </a>
        <div className="mt-auto pt-2 border-t border-[#F0E2C4]/40 flex items-baseline justify-between gap-2">
          <strong className="text-lg font-normal text-[#F0E2C4]" style={{ fontFamily: 'var(--font-display)' }}>
            {vivo?.cifra ?? c.cifra}
          </strong>
          <span className="text-xs opacity-85 text-right">{vivo?.nota ?? c.cifraNota}</span>
        </div>
        {onAdentro && (
          <button onClick={onAdentro}
            className="self-start mt-1 text-sm font-semibold text-[#F0E2C4] underline underline-offset-2 min-h-[44px]">
            {adentro}
          </button>
        )}
      </div>
    </div>
  );
}

export default function MisNegocios({ perfiles, irA }: Props) {
  const vivo = useMemo(() => {
    const r = resumir(perfiles);
    const tcd = perfiles.filter((p) => ['tcd', 'mentoria', 'instalacion'].includes(escalonDe(p))).length;
    const libres = r.porEscalon.precio + r.porEscalon.sistema + r.porEscalon.base;
    return {
      tcd: { cifra: `${tcd} ${tcd === 1 ? 'cliente' : 'clientes'}`, nota: 'en la app hoy' },
      libres: { cifra: `${libres} ${libres === 1 ? 'cuenta' : 'cuentas'}`, nota: `${r.nuevas7} nuevas en 7 días · ${r.avisos.length} avisos` },
    };
  }, [perfiles]);

  const mios = CARPETAS.filter((c) => c.grupo === 'mio');
  const socios = CARPETAS.filter((c) => c.grupo === 'socio');
  const clientes = CARPETAS.filter((c) => c.grupo === 'cliente');

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { t: 'Tablero en vivo', d: 'Agendas, embudos, clientes y caja de GHL y Meta', u: TABLERO_EN_VIVO },
          { t: 'Mis pizarras', d: 'Todas las carpetas y el archivo con buscador', u: MIS_PIZARRAS },
          { t: 'Directivas', d: 'Lo que se decidió y quién lo ejecuta', u: DIRECTIVAS },
        ].map((x) => (
          <a key={x.t} href={x.u} {...fuera}
            className="rounded-2xl border border-gold/30 bg-gold/[0.05] p-4 hover:bg-gold/[0.09] transition-colors flex gap-3 items-start">
            <div className="flex-1">
              <p className="text-cream text-base" style={{ fontFamily: 'var(--font-display)' }}>{x.t}</p>
              <p className="text-sm text-cream/60 mt-0.5">{x.d}</p>
            </div>
            <ArrowUpRight className="w-4 h-4 text-gold shrink-0 mt-1" />
          </a>
        ))}
      </div>

      <section className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-[0.25em] text-cream/50">Mis negocios</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {mios.map((c) => (
            <div key={c.id} className="space-y-2">
              <Tapa c={c}
                vivo={c.id === 'tcd' ? vivo.tcd : c.id === 'libres' ? vivo.libres : undefined}
                onAdentro={c.id === 'tcd' ? () => irA('clientes') : c.id === 'libres' ? () => irA('libres') : undefined}
                adentro={c.id === 'tcd' ? 'Ver sus clientes' : 'Ver la Colección por dentro'} />
              {c.vigentes && (
                <ul className="px-1 space-y-1">
                  {c.vigentes.map((v) => (
                    <li key={v.url}>
                      <a href={v.url} {...fuera} className="text-sm text-cream/75 hover:text-cream hover:underline">
                        {v.titulo}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-[0.25em] text-cream/50">Socios</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {socios.map((c) => <Tapa key={c.id} c={c} />)}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-3 flex-wrap">
          <h3 className="text-sm font-bold uppercase tracking-[0.25em] text-cream/50">Clientes</h3>
          <button onClick={() => irA('numeros')} className="text-sm text-gold underline underline-offset-2 min-h-[44px]">
            Sus números de la semana
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {clientes.map((c) => <Tapa key={c.id} c={c} />)}
        </div>
      </section>
    </div>
  );
}
