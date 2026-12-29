/**
 * «ANTES DEL VIENTO» EN LA PANTALLA DE HOY (29 dic 2026).
 *
 * Siete minutos con la voz de Javo para empezar la jornada. Va arriba, antes
 * de la tarea, porque está pensado para escucharse antes de hacerla.
 *
 * Qué audio: el de la jornada que le toca (el paso de trabajo, no el día del
 * calendario: si volvió después de unos días, el audio es el de donde quedó).
 * Si esa jornada no tiene audio —los días de campo no tienen—, el último que
 * ya se abrió, para que la tarjeta no desaparezca un día sí y otro no.
 *
 * Nunca muestra uno de una jornada que su plan no abre: el de entrada abre los
 * días 1 a 5. La ruta lo vuelve a mirar del lado del servidor.
 */
import ReproductorAudio from './ReproductorAudio';
import { AUDIOS_DEL_DIA } from '../lib/audiosColeccion';
import { PILAR_MAX, type PlanComercial } from '../lib/planes';

export function audioParaLaJornada(dia: number, plan: PlanComercial) {
  const abiertos = AUDIOS_DEL_DIA.filter((a) => a.dia <= dia && a.pilar <= PILAR_MAX[plan]);
  return abiertos.length ? abiertos[abiertos.length - 1] : null;
}

export default function AntesDelVientoHoy({ dia, plan }: { dia: number; plan: PlanComercial }) {
  const audio = audioParaLaJornada(dia, plan);
  if (!audio) return null;
  const deHoy = audio.dia === dia;
  return (
    <section aria-label="Antes del viento" className="fade-rise">
      <ReproductorAudio
        clave={audio.clave}
        titulo={audio.titulo}
        rotulo={deHoy ? `Antes del viento · Día ${audio.dia}` : `Antes del viento · El último, del día ${audio.dia}`}
        segundos={audio.segundos}
      />
    </section>
  );
}
