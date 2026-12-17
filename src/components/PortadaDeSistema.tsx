/**
 * LA PORTADA DE UN SISTEMA — el momento editorial del Camino.
 *
 * ═══ QUÉ REEMPLAZA ═══
 *
 * El Camino agrupaba las jornadas bajo un encabezado de texto: «Tu reset ·
 * Días 1-5». Correcto, y no dice nada. El cliente lee un rótulo de carpeta en
 * el lugar donde debería entender por qué esos cinco días van juntos.
 *
 * Acá entra el paisaje: el dato real del lago, lo que eso significa para su
 * trabajo, y la ilustración de la tapa del libro que trata ese sistema. Es la
 * misma imagen que va a encontrar en la landing, en el libro y en Bariloche.
 *
 * ═══ POR QUÉ ESTÁ ARMADA COMO UNA PÁGINA DE LIBRO ═══
 *
 * Versalita con tracking amplio arriba, título en Fraunces, una regla de 1px
 * en oro, y el cuerpo en Lora. La capitular del dato va en oro, como la
 * primera letra de cada capítulo.
 *
 * No es nostalgia tipográfica: es que un bloque que respira distinto se lee
 * distinto. El cliente está acostumbrado a saltearse las cabeceras de sección
 * porque las cabeceras de sección no dicen nada. Esta sí, y tiene que
 * parecerlo antes de leerla.
 */
import React from 'react';
import type { Paisaje } from '../lib/losCincoPaisajes';
import { COLECCION, METODO, letraYPaso } from '../lib/losCincoPaisajes';
import PinturaDelPaisaje from './PinturaDelPaisaje';

export default function PortadaDeSistema(
  { paisaje, compacta = false }: { paisaje: Paisaje; compacta?: boolean },
) {
  if (compacta) return <Tira paisaje={paisaje} />;

  return (
    <section
      className="rounded-2xl overflow-hidden border"
      style={{ borderColor: 'rgba(201,168,111,0.3)', background: paisaje.color.lecho }}
    >
      <div className="flex flex-col sm:flex-row">
        {/* LA ILUSTRACIÓN.
            En el teléfono, una franja ancha arriba; en pantalla grande, una
            columna al costado. En los dos casos el dibujo LLENA su marco y
            recorta por abajo, que es donde cada paisaje tiene lo suyo: el
            agua, el río, las raíces. */}
        {/* En el teléfono, la franja apaisada centrada en lo que cuenta de
            cada paisaje. En pantalla grande, la tapa entera al costado. */}
        <div className="shrink-0 w-full h-[170px] overflow-hidden sm:hidden">
          <PinturaDelPaisaje id={paisaje.id} />
        </div>
        <div className="hidden sm:block shrink-0 w-[200px] overflow-hidden">
          <PinturaDelPaisaje id={paisaje.id} />
        </div>

        {/* El lecho: el color de la tapa, oscurecido hasta que el texto se
            lea. Medido: 10 a 1 en blanco y 4,5 en el oro, en los cinco.
            Lo pinta la section, una sola vez. Acá estaba repintado con el
            MISMO color: pintura muerta que el ojo no ve y la cuenta de
            superficies sí. */}
        <div className="flex-1 p-5 sm:p-6">
          <p className="rotulo-libro oro-paisaje">{COLECCION} · {paisaje.n}</p>

          <h2 className="mt-2 sobre-paisaje"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 28, lineHeight: 1.1, fontWeight: 500,
              letterSpacing: '-0.01em',
            }}>
            {paisaje.nombre}
          </h2>

          {/* La regla de 20 mm de la tapa, a escala. */}
          <div className="regla-libro regla-paisaje mt-3 mb-3" />

          <p className="prosa-libro sobre-paisaje-2" style={{ fontStyle: 'italic' }}>
            {paisaje.ensena}
          </p>

          {/* El dato lleva la capitular en oro: es la primera letra del
              capítulo, y es lo que hace que el ojo entre por acá. */}
          <p className="prosa-libro con-capitular sobre-paisaje mt-4">
            {paisaje.dato}
          </p>

          {/* LA BAJADA. Con el borde izquierdo de 1px en oro, que en el libro
              marca el bloque de «Tu acción»: lo que hay que hacer con lo que
              se acaba de leer. */}
          <p className="prosa-libro accion-libro accion-paisaje sobre-paisaje-2 mt-4">
            {paisaje.bajada}
          </p>

          {/* EL LIBRO QUE TOCA (9 dic 2026, decidido por TCD): el Lago se lee
              los 90 días; Montaña, Viento, Río y Bosque se abren al entrar a
              su tramo, sin lecciones atadas a días. */}
          <div className="flex items-center gap-3 mt-5">
            <img src={`/tapas/${paisaje.id}.webp`} alt="" aria-hidden="true" loading="lazy" decoding="async"
              className="shrink-0 w-[46px] h-auto rounded-[3px]"
              style={{ boxShadow: '0 8px 16px -8px rgba(0,0,0,0.6)' }} />
            <p className="text-sm leading-snug sobre-paisaje-2">
              {paisaje.id === 'lago'
                ? <>Tu libro de los 90 días: <strong>{paisaje.libro}</strong>. Lo lees de punta a punta, tramo por tramo.</>
                : <>Lee ahora este libro: <strong>{paisaje.libro}</strong>. A tu ritmo, mientras dura este tramo; el Lago sigue al lado.</>}
            </p>
          </div>

          <p className="rotulo-libro sobre-paisaje-3 mt-4">
            {METODO} · {letraYPaso(paisaje)} · {paisaje.sistema} · {paisaje.dias}
          </p>
        </div>
      </div>
    </section>
  );
}

/**
 * La versión chica: una tira para arriba de una lista.
 *
 * Existe porque la portada entera, repetida en cada sección de una pantalla
 * larga, deja de ser un momento y pasa a ser ruido. El momento se gana una vez.
 */
export function Tira({ paisaje, pie, onClick }: { paisaje: Paisaje; pie?: string; onClick?: () => void }) {
  /* 17 dic 2026, diseño de TCD: la tira ES el cuadro, a sangre, con el nombre
     del sistema y su lema encima. La pintura se funde hacia el lecho por la
     izquierda con una máscara (no con un degradé de fondo), así el texto queda
     sobre el color plano de la tapa y el contraste no depende del dibujo. */
  const Caja = onClick ? 'button' : 'div';
  return (
    <Caja {...(onClick ? { type: 'button' as const, onClick } : {})}
      className="relative w-full text-left rounded-[24px] overflow-hidden min-h-[104px] flex items-center"
      style={{ background: paisaje.color.lecho, boxShadow: '0 10px 24px -14px rgba(28,51,69,0.55)' }}>
      <div className="absolute inset-0"
        style={{
          WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, transparent 28%, #000 78%)',
          maskImage: 'linear-gradient(90deg, transparent 0%, transparent 28%, #000 78%)',
        }}>
        <PinturaDelPaisaje id={paisaje.id} />
      </div>
      <div className="relative p-4 sm:p-5 min-w-0 max-w-[78%]">
        <p className="text-[15px] font-bold uppercase tracking-[0.18em] !text-[#F6DFA6]">{paisaje.nombre}</p>
        <p className="mt-0.5 text-[20px] leading-snug !text-white"
          style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontWeight: 600 }}>
          {paisaje.ensena}
        </p>
        <p className="mt-1 text-[15px] !text-[#F2E9D8]">Sistema {paisaje.n} · {paisaje.sistema}{pie ? ` · ${pie}` : ''}</p>
      </div>
    </Caja>
  );
}
