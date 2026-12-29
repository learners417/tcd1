/**
 * TUS AUDIOS — la sección de la Biblioteca (29 dic 2026).
 *
 * Arriba las seis meditaciones, que son de todos los que entraron y se
 * escuchan cuando uno quiere. Abajo los «Antes del viento» que ya se abrieron
 * en su Camino, para volver a escuchar uno; los que vienen se ven con candado,
 * con el día en que se abren, para que se sepa que hay más.
 */
import { Lock } from 'lucide-react';
import ReproductorAudio from './ReproductorAudio';
import { AUDIOS_DEL_DIA, MEDITACIONES, SERIES, duracion } from '../lib/audiosColeccion';
import { PILAR_MAX, planDelCliente } from '../lib/planes';

export default function TusAudios({ diaActual }: { diaActual: number | null }) {
  const plan = planDelCliente();
  const hoy = diaActual ?? 1;
  const delPlan = AUDIOS_DEL_DIA.filter((a) => a.pilar <= PILAR_MAX[plan]);
  const abiertos = delPlan.filter((a) => a.dia <= hoy).reverse();
  const proximos = delPlan.filter((a) => a.dia > hoy).slice(0, 3);

  return (
    <section aria-label="Tus audios" className="space-y-6">
      <div>
        <h2 className="text-sm font-bold uppercase tracking-widest text-cream/55">Tus audios</h2>
        <p className="text-[17px] text-cream/75 mt-1">Con la voz de Javo. Con auriculares suenan mejor.</p>
      </div>

      {(Object.keys(SERIES) as Array<keyof typeof SERIES>).map((serie) => (
        <div key={serie} className="space-y-2">
          <h3 className="text-[19px] text-cream" style={{ fontFamily: 'var(--font-display)' }}>{SERIES[serie]}</h3>
          <div className="grid gap-2 sm:grid-cols-3">
            {MEDITACIONES.filter((m) => m.serie === serie).map((m) => (
              <ReproductorAudio key={m.clave} clave={m.clave} titulo={m.titulo}
                rotulo={`${m.numero} de 3`} segundos={m.segundos} compacto />
            ))}
          </div>
        </div>
      ))}

      <div className="space-y-2">
        <h3 className="text-[19px] text-cream" style={{ fontFamily: 'var(--font-display)' }}>Antes del viento</h3>
        <p className="text-[15px] text-cream/65">Siete minutos para empezar cada jornada. Se abre uno el día de su jornada.</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {abiertos.map((a) => (
            <ReproductorAudio key={a.clave} clave={a.clave} titulo={a.titulo}
              rotulo={`Día ${a.dia}`} segundos={a.segundos} compacto />
          ))}
          {proximos.map((a) => (
            <div key={a.clave} className="rounded-2xl border border-cream/10 p-3 flex items-center gap-3 text-cream/55">
              <span className="w-11 h-11 rounded-full border border-cream/15 flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4" />
              </span>
              <span className="text-[15px]">Día {a.dia} · se abre en esa jornada · {duracion(a.segundos)}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
