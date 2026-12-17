/**
 * LA LISTA DE HOY — una sola tarjeta, tres renglones como máximo.
 *
 * Antes Hoy apilaba la línea de ritmo, la regla de «si te caíste», la tarjeta
 * del paso, el paso de afuera y la tarjeta del domingo: cuatro cajas con cuatro
 * tonos para decir una sola cosa, qué hago hoy. Ahora es una lista con casillas
 * y un número: «0 de 2». Lo principal es lo primero y tiene el único botón
 * grande; lo demás se tilda.
 */
import { useState } from 'react';
import { Check, Clock } from 'lucide-react';
import { leerPasosAfuera, marcarPasoAfuera } from '../../lib/elJuegoDelSur';
import { VOC } from '../../lib/vocabulario';
import { primeraOracion, type PasoDeHoy } from './TarjetaDeHoy';

interface Props {
  hoy: PasoDeHoy;
  /** El ritmo, una línea: qué paso toca y cuánto lleva. */
  ritmo?: string;
  /** Si hay atraso, la regla de reenganche en una línea. */
  reenganche?: string | null;
  esFinde: boolean;
  /** Domingo: el Diario como tercer renglón, si está abierto. */
  onAbrirDiario?: (() => void) | null;
  onEmpezar: () => void;
}

function Casilla({ hecha, onClick, etiqueta }: { hecha: boolean; onClick?: () => void; etiqueta: string }) {
  const circulo = (
    <span
      className="w-7 h-7 rounded-full grid place-items-center border"
      style={hecha
        ? { background: 'var(--tilde, #4A7C59)', borderColor: 'var(--tilde, #4A7C59)' }
        : { borderColor: 'var(--line2, #DFD3BC)' }}
    >
      {hecha && <Check className="w-4 h-4" style={{ color: '#FFFDF7' }} />}
    </span>
  );
  /* Sin acción es solo un círculo que muestra el estado; con acción, el área
     que se toca mide 44 px aunque el círculo se vea de 28. */
  if (!onClick) {
    return <span role="img" aria-label={etiqueta} className="shrink-0 mt-0.5">{circulo}</span>;
  }
  return (
    <button type="button" onClick={onClick} aria-pressed={hecha} aria-label={etiqueta}
      className="shrink-0 w-11 h-11 -m-2 grid place-items-center">
      {circulo}
    </button>
  );
}

export default function ListaDeHoy({ hoy, ritmo, reenganche, esFinde, onAbrirDiario, onEmpezar }: Props) {
  const dia = hoy.dia ?? null;
  const [afuera, setAfuera] = useState<boolean>(() => (dia ? leerPasosAfuera().includes(dia) : false));
  const tieneAfuera = Boolean(hoy.pasoAfuera && dia);
  const total = 1 + (tieneAfuera ? 1 : 0) + (onAbrirDiario ? 1 : 0);
  const hechas = afuera && tieneAfuera ? 1 : 0;

  return (
    <section className="card-panel p-5 sm:p-6" aria-label="Tu lista de hoy">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[15px] font-bold uppercase tracking-[0.16em] text-goldhi">
          {esFinde ? 'Tu próximo paso' : 'Hoy'}
        </p>
        <p className="text-[15px] text-cream/60">{hechas} de {total}</p>
      </div>
      {ritmo && <p className="mt-1 text-[15px] leading-snug text-cream/65">{ritmo}</p>}

      <ol className="mt-3 space-y-5">
        <li>
          <h2 className="text-[26px] leading-[1.15] text-cream" style={{ fontFamily: 'var(--font-display)', fontStyle: 'normal', fontWeight: 600 }}>
            {VOC(hoy.titulo)}
          </h2>
          {hoy.descripcion && (
            <p className="mt-1.5 text-[16px] leading-relaxed text-cream/70">{VOC(primeraOracion(hoy.descripcion, 90))}</p>
          )}
          {hoy.tiempo && (
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[15px] text-cream/75"
              style={{ borderColor: 'var(--line2, #DFD3BC)' }}>
              <Clock className="w-4 h-4" /> {hoy.tiempo}
            </p>
          )}
          {hoy.salesCon && (
            <p className="mt-3 flex items-start gap-2 text-[16px] leading-snug text-cream/80">
              <Check className="w-4 h-4 mt-1 shrink-0" style={{ color: 'var(--tilde, #4A7C59)' }} />
              <span>Sales con <strong className="text-cream">{VOC(hoy.salesCon)}</strong></span>
            </p>
          )}
          {reenganche && <p className="mt-3 text-[15px] leading-snug text-cream/75">{reenganche}</p>}
          {esFinde && <p className="mt-3 text-[15px] text-cream/70">El fin de semana descansas. Si quieres adelantar, está listo.</p>}
          <div className="mt-4">
            <button type="button" onClick={onEmpezar} className="btn-ios-primary w-full">
              Empezar
            </button>
          </div>
        </li>

        {tieneAfuera && dia && (
          <li className="flex gap-3">
            <Casilla
              hecha={afuera}
              etiqueta="Tu paso afuera"
              onClick={() => setAfuera(marcarPasoAfuera(dia, !afuera).includes(dia))}
            />
            <div className="min-w-0 flex-1">
              <p className="text-[17px] leading-snug text-cream">{hoy.pasoAfuera}</p>
              <p className="mt-1 text-[15px] text-cream/60">10 minutos · si hoy no llegas a lo otro, haz solo esto</p>
            </div>
          </li>
        )}

        {onAbrirDiario && (
          <li className="flex gap-3">
            <Casilla hecha={false} etiqueta="Tu Diario" />
            <div className="min-w-0 flex-1">
              <p className="text-[17px] leading-snug text-cream">Tu Diario, 15 minutos</p>
              <button type="button" onClick={onAbrirDiario} className="mt-1 min-h-[44px] text-[16px] font-semibold text-goldhi">
                Abrir mi Diario →
              </button>
            </div>
          </li>
        )}
      </ol>
    </section>
  );
}
