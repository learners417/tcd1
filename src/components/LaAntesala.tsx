import { useState } from 'react';
import { ArrowLeft, Check, Loader2, Moon, Smartphone, Utensils, Footprints, Wind, Droplets } from 'lucide-react';
import {
  AREAS, DIAS_MAXIMOS, DIAS_MINIMOS, MOVIDAS_MAXIMAS,
  abreLaSesionUno, diasHechos, faltaEnLaAntesala, movidasValidas,
  protocoloListo, sePuedeTildar, tildar, type Antesala, type Movida,
} from '../lib/antesala';

/**
 * LA ANTESALA — la pantalla de los cinco a siete días de antes.
 *
 * ═══ POR QUÉ ESTA PANTALLA Y NO UNA JORNADA MÁS ═══
 *
 * Porque una jornada en el Camino se lee como una tarea, y acá la tarea es
 * justamente la que no hay. Tiene su propia pantalla, sin cronómetro, sin
 * evidencias que subir y sin rúbrica: elige, escribe, y después tilda.
 *
 * ═══ LAS DOS PANTALLAS ═══
 *
 *   1. Mientras lo diseña: las seis áreas, y elige de tres a cinco.
 *   2. Mientras lo hace: el contador de días y el botón de hoy.
 *
 * El contador no muestra un porcentaje. Muestra «3 de 5», porque lo que
 * importa es cuántas noches faltan, no qué parte del total representan.
 */

const ICONOS: Record<string, typeof Moon> = {
  sueno: Moon, pantallas: Smartphone, alimentacion: Utensils,
  movimiento: Footprints, silencio: Wind, agua: Droplets,
};

interface Props {
  antesala: Antesala;
  /** Guarda y resuelve cuando quedó escrito. La pantalla no asume que salió. */
  onGuardar: (a: Antesala) => Promise<void>;
  /** Se llama cuando los cinco días están hechos y el Camino puede abrir. */
  onAbrirCamino?: () => void;
  nombre?: string;
}

export default function LaAntesala({ antesala, onGuardar, onAbrirCamino, nombre }: Props) {
  const [borrador, setBorrador] = useState<Movida[]>(antesala.protocolo ?? []);
  const [paso, setPaso] = useState(0);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const enMarcha = protocoloListo(antesala);
  const hechos = diasHechos(antesala);
  const abierto = abreLaSesionUno(antesala);
  const puedeHoy = sePuedeTildar(antesala);

  const alternar = (area: string) => {
    setBorrador((prev) =>
      prev.some((m) => m.area === area)
        ? prev.filter((m) => m.area !== area)
        : prev.length >= MOVIDAS_MAXIMAS
          ? prev
          : [...prev, { area, loQueHago: '' }],
    );
  };

  const escribir = (area: string, texto: string) => {
    setBorrador((prev) => prev.map((m) => (m.area === area ? { ...m, loQueHago: texto } : m)));
  };

  const guardar = async (a: Antesala) => {
    setGuardando(true);
    setError(null);
    try {
      await onGuardar(a);
    } catch {
      setError('No se pudo guardar. Prueba de nuevo en un momento.');
    }
    setGuardando(false);
  };

  const listoElBorrador = protocoloListo({ protocolo: borrador });

  // ── Mientras lo diseña: pantallas cortas, una idea por pantalla ─────
  if (!enMarcha) {
    const nAreas = AREAS.length;
    const total = nAreas + 2; // portada + áreas + sello
    const esPortada = paso === 0;
    const esSello = paso === total - 1;
    const area = !esPortada && !esSello ? AREAS[paso - 1] : null;
    const mia = area ? borrador.find((m) => m.area === area.id) : undefined;
    const puesta = !!mia;
    const lleno = borrador.length >= MOVIDAS_MAXIMAS;
    const Icono = area ? ICONOS[area.id] ?? Moon : Moon;
    const sigue = () => setPaso((p) => Math.min(p + 1, total - 1));
    const vuelve = () => setPaso((p) => Math.max(p - 1, 0));

    return (
      <section className="card-panel p-6 border border-gold/30 overflow-hidden">
        {/* El hilo de oro: un punto por pantalla, el actual crece. */}
        <div className="flex items-center gap-1.5" role="img"
          aria-label={`Pantalla ${paso + 1} de ${total}`}>
          {Array.from({ length: total }, (_, i) => (
            <span key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === paso ? 'w-8 bg-gold' : i < paso ? 'w-3 bg-gold/70' : 'w-3 bg-cream/15'
              }`} />
          ))}
        </div>

        <div key={paso} className="fade-rise mt-8 min-h-[260px] flex flex-col">
          {esPortada && (
            <>
              <Moon className="w-10 h-10 text-gold flota" aria-hidden />
              <p className="mt-5 text-[15px] font-bold uppercase tracking-[0.2em] text-gold">
                Antes de tu sesión 1
              </p>
              <h2 className="mt-2 text-[34px] leading-[1.1] text-cream"
                style={{ fontFamily: 'var(--font-display)' }}>
                {nombre ? `${nombre}, ` : ''}cinco días que no construyen nada.
              </h2>
              <p className="mt-4 text-[22px] text-gold"
                style={{ fontFamily: 'var(--font-display)' }}>
                Solo descansan.
              </p>
              <p className="mt-6 text-[17px] text-cream/65">
                Eliges de 3 a 5 movidas. Son tuyas. 6 pantallas, un minuto.
              </p>
            </>
          )}

          {area && (
            <>
              <span className="w-14 h-14 rounded-full grid place-items-center border border-gold/40 text-gold">
                <Icono className="w-7 h-7" aria-hidden />
              </span>
              <p className="mt-5 text-[15px] font-bold uppercase tracking-[0.2em] text-cream/50">
                {paso} de {nAreas}
              </p>
              <h2 className="mt-1 text-[32px] leading-[1.1] text-cream"
                style={{ fontFamily: 'var(--font-display)' }}>
                {area.nombre}
              </h2>
              <p className="mt-3 text-[20px] text-cream/75">{area.pregunta}</p>

              {puesta ? (
                <textarea
                  autoFocus
                  value={mia?.loQueHago ?? ''}
                  onChange={(e) => escribir(area.id, e.target.value)}
                  rows={3}
                  placeholder={area.ejemplo}
                  className="mt-5 w-full rounded-xl bg-black/20 border border-cream/15 p-3
                    text-[17px] text-cream placeholder:text-cream/35
                    focus:border-gold/50 focus:outline-none resize-none"
                />
              ) : (
                <div className="mt-6 flex gap-3">
                  <button type="button" disabled={lleno}
                    onClick={() => alternar(area.id)}
                    className="flex-1 rounded-full px-5 py-3.5 text-[18px] font-semibold
                      border border-gold/60 text-cream hover:bg-gold/10 transition-colors
                      disabled:opacity-40">
                    La sumo
                  </button>
                  <button type="button" onClick={sigue}
                    className="flex-1 rounded-full px-5 py-3.5 text-[18px]
                      border border-cream/20 text-cream/70 hover:bg-cream/5 transition-colors">
                    Hoy no
                  </button>
                </div>
              )}
              {lleno && !puesta && (
                <p className="mt-3 text-[15px] text-cream/55">Ya tienes cinco. Es el tope.</p>
              )}
            </>
          )}

          {esSello && (
            <>
              <p className="text-[15px] font-bold uppercase tracking-[0.2em] text-gold">
                Tu protocolo
              </p>
              <ul className="mt-4 flex flex-col gap-2.5">
                {movidasValidas({ protocolo: borrador }).map((m) => (
                  <li key={m.area} className="flex items-start gap-2.5 text-[17px] text-cream/85">
                    <Check className="w-5 h-5 text-gold shrink-0 mt-0.5" aria-hidden />
                    <span className="min-w-0">{m.loQueHago}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-[17px] text-cream/65">
                {listoElBorrador
                  ? `Elegiste ${movidasValidas({ protocolo: borrador }).length}. Con eso arrancas.`
                  : faltaEnLaAntesala({ protocolo: borrador })}
              </p>
              {listoElBorrador && (
                <span className="estampa mt-5 self-start rounded-full border-2 border-gold text-gold
                  px-4 py-1.5 text-[15px] font-bold uppercase tracking-[0.2em] -rotate-6">
                  Tuyo
                </span>
              )}
            </>
          )}
        </div>

        {error && <p className="mt-3 text-[17px] text-danger">{error}</p>}

        <div className="mt-6 flex items-center gap-3">
          {paso > 0 && (
            <button type="button" onClick={vuelve} aria-label="Volver"
              className="w-12 h-12 rounded-full border border-cream/20 text-cream/70
                grid place-items-center hover:bg-cream/5 transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          {esSello ? (
            <button type="button"
              disabled={!listoElBorrador || guardando}
              onClick={() => guardar({ ...antesala, protocolo: borrador })}
              className="flex-1 rounded-full px-6 py-4 text-[19px] font-semibold
                border border-gold/60 text-cream disabled:opacity-40
                hover:bg-gold/10 transition-colors inline-flex items-center justify-center gap-2">
              {guardando && <Loader2 className="w-5 h-5 animate-spin" />}
              Sellar y empezar
            </button>
          ) : (
            (esPortada || puesta) && (
              <button type="button" onClick={sigue}
                disabled={puesta && !(mia?.loQueHago ?? '').trim()}
                className="flex-1 rounded-full px-6 py-4 text-[19px] font-semibold
                  border border-gold/60 text-cream disabled:opacity-40
                  hover:bg-gold/10 transition-colors">
                {esPortada ? 'Empezar' : 'Sigue'}
              </button>
            )
          )}
        </div>
      </section>
    );
  }

  // ── Mientras lo hace ────────────────────────────────────────────────
  const mias = movidasValidas(antesala);
  return (
    <section className="card-panel p-6 border border-gold/30">
      <p className="text-[15px] font-bold uppercase tracking-[0.2em] text-gold">
        Tu protocolo · día {Math.min(hechos + (puedeHoy ? 1 : 0), DIAS_MAXIMOS)} de {DIAS_MINIMOS}
      </p>
      <h2 className="mt-2 text-[28px] leading-tight text-cream"
        style={{ fontFamily: 'var(--font-display)' }}>
        {abierto ? 'Tu sesión 1 está abierta' : 'Hoy descansas'}
      </h2>

      {/* Los días, como noches contadas y no como barra de progreso. */}
      <div className="mt-4 flex items-center gap-2" role="img"
        aria-label={`${hechos} de ${DIAS_MINIMOS} días hechos`}>
        {Array.from({ length: DIAS_MAXIMOS }, (_, i) => (
          <span key={i}
            className={`h-2.5 flex-1 rounded-full ${
              i < hechos ? 'bg-gold' : i < DIAS_MINIMOS ? 'bg-cream/15' : 'bg-cream/[0.06]'
            }`} />
        ))}
      </div>
      <p className="mt-2 text-[15px] text-cream/55">
        Los cinco primeros abren tu sesión 1. Los dos últimos son tuyos si los quieres.
      </p>

      <ul className="mt-5 flex flex-col gap-2.5">
        {mias.map((m) => (
          <li key={m.area} className="flex items-start gap-2.5 text-[17px] text-cream/80">
            <Check className="w-5 h-5 text-gold shrink-0 mt-0.5" aria-hidden />
            <span className="min-w-0">{m.loQueHago}</span>
          </li>
        ))}
      </ul>

      {error && <p className="mt-4 text-[17px] text-danger">{error}</p>}

      {puedeHoy && (
        <button type="button" disabled={guardando}
          onClick={() => guardar(tildar(antesala))}
          className="mt-5 w-full rounded-full px-6 py-4 text-[19px] font-semibold
            border border-gold/60 text-cream disabled:opacity-40
            hover:bg-gold/10 transition-colors inline-flex items-center justify-center gap-2">
          {guardando && <Loader2 className="w-5 h-5 animate-spin" />}
          Lo hice hoy
        </button>
      )}

      {!puedeHoy && !abierto && (
        <p className="mt-5 text-[17px] text-cream/65">
          Hoy ya quedó marcado. {faltaEnLaAntesala(antesala)}
        </p>
      )}

      {abierto && (
        <button type="button" onClick={onAbrirCamino}
          className="mt-5 w-full rounded-full px-6 py-4 text-[19px] font-semibold
            border border-gold/60 text-cream hover:bg-gold/10 transition-colors">
          Ir a mi sesión 1
        </button>
      )}
    </section>
  );
}
