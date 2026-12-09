/**
 * LOS VIDEOS DE LOS DÍAS QUE SE SUMARON (semana de tres, 9 dic 2026).
 *
 * Desde la semana 2 una jornada suma el trabajo de dos días de antes, y cada
 * uno de esos días podía tener su clase grabada. La jornada muestra la suya
 * como siempre; esta pieza muestra la del día que se le sumó, para que no se
 * pierda ninguna clase al juntar las jornadas.
 */
import { videosDeLosDias } from '../../lib/videosCargados';

export default function VideosSumados({ dias }: { dias: number[] }) {
  const videos = videosDeLosDias(dias);
  if (videos.length === 0) return null;
  return (
    <div className="space-y-4">
      {videos.map((v) => (
        <div key={v.id} className="space-y-2">
          <p className="text-[15px] font-bold uppercase tracking-[0.16em] text-goldhi">
            La otra clase de hoy
          </p>
          <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-[var(--line, rgba(142,104,36,0.18))] bg-black">
            <iframe
              src={`https://www.youtube.com/embed/${v.id}`}
              title="La otra clase de hoy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 w-full h-full"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
