/**
 * LA CABECERA DE HOY (17 dic 2026) — la pintura del paisaje a sangre, con el
 * saludo encima.
 *
 * Diseño de TCD (APP-NUEVA-capturas): la tarjeta ES el cuadro. Arriba el sol y
 * el pico; abajo, el saludo en Playfair, el lema en itálica y la barra del
 * Camino. Un medallón con el número del día, a la derecha.
 *
 * ═══ EL CONTRASTE NO DEPENDE DEL DIBUJO ═══
 *
 * La pintura se funde con una máscara hacia el lecho del paisaje: en la franja
 * de las letras el fondo es el color plano de la tapa, más de 7 a 1 con blanco
 * en los cinco. El dibujo se ve entero arriba, donde no hay texto.
 */
import type { Paisaje } from '../lib/losCincoPaisajes';
import PinturaDelPaisaje from './PinturaDelPaisaje';

export default function CabeceraDelDia({
  paisaje, saludo, nombre, dia, total = 90,
}: {
  paisaje: Paisaje;
  /** «Buenos días», «Buenas tardes» o «Buenas noches». Lo decide la hora. */
  saludo: string;
  nombre?: string | null;
  /** Qué día del Camino es hoy. */
  dia?: number | null;
  total?: number;
}) {
  const lecho = paisaje.color.lecho;
  const avance = typeof dia === 'number' ? Math.min(100, Math.max(2, (dia / total) * 100)) : 0;
  return (
    <section className="relative rounded-[24px] overflow-hidden fade-rise min-h-[270px] sm:min-h-[310px] flex flex-col justify-end"
      style={{ background: lecho, boxShadow: '0 18px 40px -18px rgba(28,51,69,0.55)' }}
      aria-label="Tu día">
      {/* El cuadro se funde con el lecho hacia abajo con una máscara, no con
          un degradé de fondo: el texto queda sobre el color plano de la tapa
          y el contraste se mide contra ese color, no contra la pintura. */}
      <div className="absolute inset-0"
        style={{
          WebkitMaskImage: 'linear-gradient(180deg, #000 0%, #000 30%, transparent 72%)',
          maskImage: 'linear-gradient(180deg, #000 0%, #000 30%, transparent 72%)',
        }}>
        <PinturaDelPaisaje id={paisaje.id} />
      </div>

      {typeof dia === 'number' && (
        <div className="absolute top-4 right-4 w-[76px] h-[76px] rounded-full grid place-items-center text-center"
          style={{
            background: 'rgba(28,51,69,0.55)', border: '2px solid #E3B965',
            backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)',
          }}>
          <span className="num-tab leading-none !text-white"
            style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 600, fontVariantNumeric: 'lining-nums tabular-nums' }}>
            {dia}
            <span className="block mt-1 text-[15px] !text-white" style={{ fontFamily: 'var(--font-body, inherit)', fontWeight: 600 }}>
              de {total}
            </span>
          </span>
        </div>
      )}

      <div className="relative p-5 sm:p-7 pt-28">
        <p className="text-[15px] font-bold uppercase tracking-[0.18em] !text-[#F6DFA6]">
          {paisaje.nombre} · {paisaje.sistema}
        </p>
        <h1 className="mt-1 !text-white"
          style={{ fontFamily: 'var(--font-display)', fontSize: 34, lineHeight: 1.08, fontWeight: 700, letterSpacing: '-0.01em' }}>
          {saludo}{nombre ? `, ${nombre}` : ''}.
        </h1>
        <p className="mt-1 text-[17px] !text-[#F2E9D8]" style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic' }}>
          {paisaje.ensena}
        </p>
        {typeof dia === 'number' && (
          <div className="mt-3 flex items-center gap-3">
            <span className="text-[15px] whitespace-nowrap !text-white">Día {dia} de {total}</span>
            <span className="relative flex-1 h-[5px] rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.28)' }}>
              <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${avance}%`, background: '#E3B965' }} />
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
