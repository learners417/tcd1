/**
 * LA PINTURA DEL PAISAJE (16 dic 2026) — la ilustración del manual de marca.
 *
 * Reemplaza el dibujo vectorial de cada paisaje por la pintura de la tapa
 * nueva (acuarela y gouache con grano de papel), la misma que ve el lector en
 * su libro. Es una imagen a sangre: la caja que la contiene decide el recorte
 * y acá solo se elige qué parte del cuadro queda a la vista, para que cada
 * franja apaisada muestre lo que cuenta de su paisaje (el pico, el cóndor, la
 * araucaria) y no solo cielo.
 */
const FOCO: Record<string, string> = {
  lago: 'center 62%',
  montana: 'center 70%',
  viento: 'center 42%',
  rio: 'center 66%',
  bosque: 'center 58%',
  noche: 'center 68%',
};

export default function PinturaDelPaisaje({ id, className = '' }: { id: string; className?: string }) {
  return (
    <img src={`/paisajes/${id}.webp`} alt="" aria-hidden="true" loading="lazy" decoding="async"
      className={`w-full h-full object-cover ${className}`}
      style={{ objectPosition: FOCO[id] ?? 'center 60%' }} />
  );
}
