/**
 * EL REPRODUCTOR DE LOS AUDIOS DE LA COLECCIÓN (29 dic 2026).
 *
 * Un botón grande de play, el tiempo y una barra para adelantar o volver.
 * El MP3 no se pide hasta que el cliente toca play: pedir el pase y bajar el
 * archivo en la pantalla de inicio sería gastarle datos a quien no lo va a
 * escuchar hoy.
 *
 * La dirección del archivo la da `api/audio.ts` con una firma de seis horas,
 * después de mirar quién es y qué pagó.
 */
import { useEffect, useRef, useState } from 'react';
import { Loader2, Pause, Play, RotateCcw } from 'lucide-react';
import { cabecerasConToken } from '../lib/tokenSesion';
import { duracion } from '../lib/audiosColeccion';

type Estado = 'quieto' | 'cargando' | 'sonando' | 'pausa' | 'error';

/** Lo último que escuchó de cada audio, para retomar donde lo dejó. */
const KEY = 'tcd_audios_posicion_v1';
function leerPos(clave: string): number {
  try { return Number(JSON.parse(localStorage.getItem(KEY) ?? '{}')[clave]) || 0; } catch { return 0; }
}
function guardarPos(clave: string, t: number): void {
  try {
    const all = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    all[clave] = Math.floor(t);
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch { /* sin navegador que guarde, arranca del principio */ }
}

export default function ReproductorAudio({
  clave, titulo, rotulo, segundos, compacto = false,
}: {
  clave: string;
  titulo: string;
  /** La línea chica de arriba: «Antes del viento · Día 5». */
  rotulo?: string;
  segundos: number;
  compacto?: boolean;
}) {
  const ref = useRef<HTMLAudioElement | null>(null);
  const [estado, setEstado] = useState<Estado>('quieto');
  const [t, setT] = useState(() => leerPos(clave));
  const [total, setTotal] = useState(segundos);
  const [mensaje, setMensaje] = useState<string | null>(null);

  useEffect(() => () => { ref.current?.pause(); }, []);

  async function cargar(): Promise<HTMLAudioElement | null> {
    setEstado('cargando');
    setMensaje(null);
    try {
      const r = await fetch('/api/audio', {
        method: 'POST',
        headers: await cabecerasConToken(),
        body: JSON.stringify({ clave }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.url) {
        setMensaje(j.message ?? 'No se pudo abrir el audio. Probá de nuevo en un rato.');
        setEstado('error');
        return null;
      }
      const a = new Audio(j.url);
      a.preload = 'auto';
      a.addEventListener('timeupdate', () => {
        setT(a.currentTime);
        if (Math.floor(a.currentTime) % 5 === 0) guardarPos(clave, a.currentTime);
      });
      a.addEventListener('loadedmetadata', () => { if (Number.isFinite(a.duration)) setTotal(a.duration); });
      a.addEventListener('playing', () => setEstado('sonando'));
      a.addEventListener('pause', () => { setEstado((e) => (e === 'error' ? e : 'pausa')); guardarPos(clave, a.currentTime); });
      a.addEventListener('waiting', () => setEstado('cargando'));
      a.addEventListener('ended', () => { guardarPos(clave, 0); setT(0); setEstado('quieto'); });
      a.addEventListener('error', () => {
        setMensaje('Se cortó la conexión. Tocá play para seguir.');
        setEstado('error');
        ref.current = null;
      });
      const desde = leerPos(clave);
      if (desde > 0 && desde < segundos - 5) a.currentTime = desde;
      ref.current = a;
      return a;
    } catch {
      setMensaje('Sin conexión. Probá de nuevo cuando tengas señal.');
      setEstado('error');
      return null;
    }
  }

  async function alternar() {
    let a = ref.current;
    if (a && !a.paused) { a.pause(); return; }
    if (!a) a = await cargar();
    if (!a) return;
    try { await a.play(); } catch { setEstado('pausa'); }
  }

  function mover(valor: number) {
    setT(valor);
    guardarPos(clave, valor);
    if (ref.current) ref.current.currentTime = valor;
  }

  function volver15() {
    mover(Math.max(0, (ref.current?.currentTime ?? t) - 15));
  }

  const sonando = estado === 'sonando';

  return (
    <div className={`rounded-2xl border border-gold/25 bg-gold/[0.06] ${compacto ? 'p-3' : 'p-4 sm:p-5'}`}>
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => { void alternar(); }}
          aria-label={sonando ? `Pausar ${titulo}` : `Escuchar ${titulo}`}
          className={`shrink-0 rounded-full bg-gold text-black flex items-center justify-center hover:bg-goldhi transition-colors ${compacto ? 'w-11 h-11' : 'w-14 h-14'}`}
        >
          {estado === 'cargando'
            ? <Loader2 className="w-5 h-5 animate-spin" />
            : sonando ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
        </button>
        <div className="min-w-0 flex-1">
          {rotulo && (
            <p className="text-[13px] font-bold uppercase tracking-widest text-gold truncate">{rotulo}</p>
          )}
          <p className={`text-cream leading-snug ${compacto ? 'text-[16px]' : 'text-[18px]'}`}
            style={{ fontFamily: 'var(--font-display)' }}>
            {titulo}
          </p>
          <p className="text-[13px] text-cream/60 tabular-nums">
            {t > 0 ? `${duracion(t)} de ${duracion(total)}` : duracion(total)}
          </p>
        </div>
        {t > 0 && (
          <button type="button" onClick={volver15} aria-label="Volver 15 segundos"
            className="shrink-0 w-10 h-10 rounded-full text-cream/70 hover:text-cream flex items-center justify-center">
            <RotateCcw className="w-5 h-5" />
          </button>
        )}
      </div>
      {(t > 0 || estado !== 'quieto') && (
        <input
          type="range"
          min={0}
          max={Math.max(1, Math.floor(total))}
          step={1}
          value={Math.floor(t)}
          onChange={(e) => mover(Number(e.target.value))}
          aria-label="Adelantar o volver"
          className="w-full mt-3 accent-[var(--oro,#B0822E)]"
        />
      )}
      {mensaje && <p className="text-[14px] text-cream/75 mt-2">{mensaje}</p>}
    </div>
  );
}
