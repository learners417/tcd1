/**
 * LA TAPA DE UN LIBRO — un libro se reconoce por su tapa, no por su párrafo.
 *
 * ═══ QUÉ REEMPLAZA ═══
 *
 * El estante eran ocho tarjetas de texto, una debajo de otra: una versalita,
 * el título, y dos o tres renglones explicando de qué trata. Doscientas
 * palabras para decir ocho títulos, en la pantalla de los LIBROS — que es lo
 * más visual que tiene esta casa y lo único que ya estaba ilustrado.
 *
 * Porque las cinco ilustraciones ya existían: son las de los cinco paisajes,
 * las mismas de las tapas de imprenta, y estaban usándose solo como cabecera
 * de sección dentro del Camino. El id de cada libro de la colección ES el id
 * de su paisaje —lago, montaña, viento, río, bosque—, así que la tapa de cada
 * uno estaba a una línea de distancia.
 *
 * ═══ LAS DOS FAMILIAS DE TAPA ═══
 *
 * · Los cinco del sur llevan su paisaje, con el color de su lecho.
 * · Los otros tres —la raíz, el de esta app y el compañero— llevan tapa
 *   tipográfica: tinta, una regla de oro de 1px y el título en la serif. Es
 *   la misma convención de una colección de ensayo, y evita inventarles una
 *   ilustración que no existe.
 *
 * En los dos casos la proporción es 2:3, que es la de un libro de verdad. Una
 * tapa cuadrada se lee como un ícono.
 */
import { paisajePorId, TINTA_LIBRO, COLECCION } from '../lib/losCincoPaisajes';
import PaisajeIlustrado from './PaisajeIlustrado';

/**
 * EL CUERPO QUE ENTRA EN LA TAPA.
 *
 * Con la letra de título en Manrope (15 nov 2026), «Las siete libertades
 * fundamentales» se salía de su tapa: la palabra más larga pide más ancho
 * del que hay. Partir la palabra se ve mal en una tapa, y recortarla con
 * puntos suspensivos es peor: una tapa que no dice su título no es una tapa.
 *
 * Así que lo que cede es el cuerpo, y cede por la palabra MÁS LARGA, que es
 * la que decide si entra o no entra. Nunca baja de 17, que es el piso de la
 * casa para lo que se lee.
 */
function cuerpoQueEntra(titulo: string, ancho: number): number {
  /* El ancho útil: la tapa menos sus dos márgenes de 12 px. */
  const util = ancho - 24;
  const masLarga = titulo.split(/\s+/).reduce((a, b) => (b.length > a.length ? b : a), '');
  /* Manrope a peso 600 mide algo menos de 0,58 em por letra en minúscula.
     Se mide la palabra larga contra el ancho útil y se baja de a un paso. */
  for (const cuerpo of [20, 19, 18, 17]) {
    if (masLarga.length * cuerpo * 0.58 <= util) return cuerpo;
  }
  return 17;
}

/**
 * LAS TAPAS IMPRESAS (8 dic 2026) — la app muestra la misma tapa que se vende.
 *
 * Las páginas de venta de la Colección Libres ya usan las ocho tapas finales
 * (manual de marca v3). La app seguía dibujando las suyas, y quien compraba
 * el 97 veía un libro en la página y otro distinto en el estante. Ahora cada
 * libro con tapa impresa la muestra entera, en su proporción, sin recortarla.
 * Los archivos son copia de learners417/landings `imgs/tapas4` y viven en
 * `public/tapas/`: `<clave>.webp` (≈340 px) y `<clave>-grande.webp` (≈480 px).
 * Un libro sin tapa impresa sigue con la tapa dibujada de abajo.
 */
const TAPA_IMPRESA: Record<string, string> = {
  'siete-libertades': 'libertades',
  'sanadores-libres': 'sanadores',
  lago: 'lago',
  montana: 'montana',
  viento: 'viento',
  rio: 'rio',
  bosque: 'bosque',
  'heroe-descapado': 'heroe',
};

/** Si el libro tiene su tapa impresa (y por lo tanto su título ya está en la tapa). */
export function tieneTapaImpresa(id: string): boolean {
  return id in TAPA_IMPRESA;
}

export default function TapaDeLibro({
  id, titulo, orden, ancho = 150,
}: {
  /** El id del libro. Para los cinco del sur, es también el de su paisaje. */
  id: string;
  titulo: string;
  /** Su número en la colección, cuando pertenece a una. */
  orden?: number;
  ancho?: number;
}) {
  const alto = Math.round(ancho * 1.5);
  const paisaje = paisajePorId(id);
  const impresa = TAPA_IMPRESA[id];

  if (impresa) {
    return (
      <div
        className="relative flex items-end justify-center"
        style={{ width: ancho, height: alto }}
      >
        <img
          src={`/tapas/${impresa}.webp`}
          srcSet={`/tapas/${impresa}.webp 340w, /tapas/${impresa}-grande.webp 480w`}
          sizes={`${ancho}px`}
          alt={typeof orden === 'number' ? `${titulo} · ${COLECCION} ${orden}` : titulo}
          loading="lazy"
          decoding="async"
          className="block max-w-full max-h-full w-auto h-auto rounded-[6px]"
          style={{ boxShadow: '0 10px 24px -12px rgba(0,0,0,0.55)' }}
        />
      </div>
    );
  }

  if (paisaje) {
    return (
      <div
        className="relative overflow-hidden rounded-[10px] border"
        style={{ width: ancho, height: alto, background: paisaje.color.lecho, borderColor: 'rgba(201,168,111,0.35)' }}
      >
        {/* La ilustración ocupa los dos tercios de arriba, que es donde va en
            la tapa impresa. Abajo queda el lecho para el texto. */}
        <div className="absolute inset-x-0 top-0 overflow-hidden" style={{ height: Math.round(alto * 0.62) }}>
          <PaisajeIlustrado paisaje={paisaje} alto={Math.round(alto * 0.62)} ancho={ancho} apaisado
            className="w-full h-full" />
        </div>
        {/*
          LA TAPA DECÍA EL NOMBRE DE LA COLECCIÓN Y NO EL DEL LIBRO.

          Arriba iba «LO QUE EL SUR TE ENSEÑA · 1» en versalita espaciada. A
          150 px de ancho eso son TRES renglones, y los tres se comían el 38%
          de abajo entero: el nombre corto —«El lago»— quedaba fuera del
          recorte. Así que las cinco tapas de la colección se veían iguales,
          con el mismo rótulo repetido, y para saber cuál era cada una había
          que leer el pie de abajo.

          En una colección impresa el número va solo, chico, arriba del
          título: el nombre de la colección está en el lomo y en la
          contratapa, no compitiendo con el título en la tapa. Acá igual —el
          número, la regla, y el nombre del libro, que es lo que se busca.
        */}
        <div className="absolute inset-x-0 bottom-0 px-3 pb-3" style={{ top: Math.round(alto * 0.62) }}>
          {typeof orden === 'number' && (
            <p className="rotulo-libro oro-paisaje" style={{ fontSize: 15 }} title={COLECCION}>
              {orden}
            </p>
          )}
          <div className="regla-libro regla-paisaje my-1.5" />
          <p className="sobre-paisaje leading-tight"
            style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 500 }}>
            {paisaje.nombre}
          </p>
        </div>
      </div>
    );
  }

  /* Tapa tipográfica: para los que no tienen paisaje propio. */
  return (
    <div
      className="relative overflow-hidden rounded-[10px] border flex flex-col justify-end px-3 pb-3"
      style={{ width: ancho, height: alto, background: TINTA_LIBRO.tinta, borderColor: 'rgba(201,168,111,0.35)' }}
    >
      {/* La regla de la colección, arriba: es lo que hace que una tapa sin
          dibujo siga perteneciendo al mismo estante. */}
      <div className="absolute left-3 right-3 top-4 h-px" style={{ background: TINTA_LIBRO.oro, opacity: 0.8 }} />
      <p className="leading-tight"
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: cuerpoQueEntra(titulo, ancho),
          fontWeight: 600,
          color: TINTA_LIBRO.papel,
        }}>
        {titulo}
      </p>
    </div>
  );
}
