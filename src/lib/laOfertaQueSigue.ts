/**
 * LA OFERTA QUE SIGUE — qué se le ofrece a quien toca un candado.
 *
 * ═══ QUÉ PROBLEMA RESUELVE ═══
 *
 * EL NÚMERO —la entrada— abre hasta el día 5 y corta ahí, que es donde se gana el
 * grado «Precio digno». Es el mejor momento para ofrecerle seguir: tiene su
 * precio decidido y un grado ganado.
 *
 * Y lo que el candado del día 6 le ofrecía era «Tu Sistema · $497». Más
 * arriba, «El Programa Completo · $997». Esa es la escalera vieja, de cuando
 * los planes se llamaban por color y se cortaban por pilar.
 *
 * La de hoy es La Base, El Ascenso y La Instalación, y sus precios viven en
 * `cuadroTickets` —con fecha, así que en enero suben solos—. Así que el que
 * pagaba la entrada, llegaba al día 6 enganchado, tocaba el botón y veía un
 * nombre y un precio que ya no se venden. La venta automática se cortaba
 * justo ahí.
 *
 * ═══ POR QUÉ ACÁ NO HAY NINGÚN NÚMERO ESCRITO ═══
 *
 * Porque este archivo los pone en pantalla, no los decide. Los de la escalera
 * salen de `cuadroTickets`; el de la entrada no está en la app en ninguna
 * forma, y es a propósito: **la app no cobra, abre acceso.** El precio de la
 * entrada lo pone la página que la vende —hoy 97 USD, con su línea «los 8
 * libros y los cinco primeros días de mi app»— y vive en el repo `landings`.
 *
 * Hasta el 11 de noviembre había catorce comentarios en siete archivos que
 * decían «$27», que fue el precio de la entrada hace tiempo. Ninguno llegaba
 * a una pantalla, pero cualquiera que leyera el código salía creyendo que la
 * app cobra 27 — y eso ya había hecho que este mapa anotara un «conflicto de
 * precios» que no existía. Ahora la entrada se nombra por su nombre.
 *
 * Lo que NO se renombra es el valor guardado `plan = 'ELNUMERO'`: está
 * escrito en la base de clientes reales y es lo que les abre sus cinco días.
 *
 * ═══ POR QUÉ UN ESCALÓN POR VEZ ═══
 *
 * El candado del día 6 ofrece La Base, no las tres. Y el del día 13 ofrece El
 * Ascenso. Cada candado ofrece el escalón que lo abre, no el catálogo: elegir
 * entre tres en el momento de pagar es la forma más cara de no decidir.
 *
 *     (hasta el 6 dic 2026) la entrada ──día 5──▸ La Base ──día 12──▸ El Ascenso
 *     (desde el 6 dic 2026) la entrada ──día 5──▸ Tu Sistema $497, los 90 días
 *
 * ═══ POR QUÉ NO VIVE EN `planes.ts` ═══
 *
 * `planes.ts` gobierna el ACCESO: hasta qué pilar ve cada quien, y eso sigue
 * igual. Esto es otra pregunta —qué se le VENDE— y la respuesta sale de
 * `cuadroTickets`, que es donde están las ofertas de verdad. El día que
 * cambie un precio, cambia en un solo lugar.
 */
import { TICKETS, type Ticket } from './cuadroTickets';
import { NOMBRE_PLAN, PRECIO_FUNDADOR, checkoutUrl, LINK_DE_PAGO_GHL } from './planes';

/*
 * ═══ 6 DE DICIEMBRE DE 2026: EL CANDADO OFRECE TU SISTEMA ═══
 *
 * Javo rehízo la escalera: 97 la entrada, 497 «Tu Sistema» con los 90 días y
 * toda la app, 1.000 «La Base» con lo mismo más tres revisiones suyas por video. Así que
 * el candado del día 6 —y cualquier candado— ofrece el escalón más barato que
 * lo abre: Tu Sistema. La Base, la mentoría y la instalación suman a Javo,
 * no más app, y se venden en la llamada.
 *
 * Tu Sistema no es un ticket de `cuadroTickets`: no lleva trabajo del equipo
 * ni sesiones, solo acceso. Por eso su nombre y su precio salen de
 * `planes.ts`, que es donde se declara el acceso, y no se escriben acá.
 */
export type OfertaArmada = {
  ticket: Ticket | 'sistema';
  nombre: string;
  precio: string;
  boton: string;
  abre: string;
  /**
   * Lo que cuesta además, dicho ANTES de pagar (marketing sincero, 9 dic
   * 2026). Vacío si no cuesta nada más.
   */
  aparte?: string;
  checkout: string;
  mensaje: string;
};

export function laOfertaDeTuSistema(): OfertaArmada {
  const nombre = NOMBRE_PLAN.verde;
  const precio = PRECIO_FUNDADOR.verde;
  return {
    ticket: 'sistema',
    nombre,
    precio,
    boton: `Abrir ${nombre} · ${precio}`,
    abre: 'Los 90 días completos y toda la app, a tu ritmo.',
    /*
     * 9 dic 2026 (TCD): el 497 trae un mes de subcuenta de GHL sin costo y
     * desde el mes 2 la paga el cliente. Y la pauta la pone él desde que
     * enciende sus campañas (día 31 del seed). Se dice acá, junto al botón,
     * no después de cobrar.
     */
    aparte: 'Aparte, para que lo sepas antes: el primer mes de tu cuenta en el sistema de agenda y cobros (GHL) va sin costo, y desde el mes 2 la pagas tú: 97 USD por mes, y la cancelas cuando quieras. Y desde el día 31, cuando enciendes tus campañas, la pauta en Meta también es tuya, con el presupuesto que elijas.',
    checkout: checkoutUrl('verde'),
    mensaje: `Hola · Quiero abrir ${nombre} (${precio})`,
  };
}

/**
 * El link de pago de cada escalón.
 *
 * Se configuran en Vercel sin tocar código: VITE_CHECKOUT_BASE y
 * VITE_CHECKOUT_ASCENSO. Con la URL vacía, el botón cae al WhatsApp de
 * siempre, así que el candado nunca queda sin salida.
 */
const env = (import.meta as { env?: Record<string, string | undefined> }).env ?? {};

export function checkoutDeOferta(t: Ticket): string {
  // 10 dic 2026: sin variable en Vercel, el link de pago de GHL (ver planes.ts).
  if (t === 'base') return env.VITE_CHECKOUT_BASE || LINK_DE_PAGO_GHL.laBase;
  if (t === 'ascenso') return env.VITE_CHECKOUT_ASCENSO || LINK_DE_PAGO_GHL.mentoria;
  return env.VITE_CHECKOUT_INSTALACION || LINK_DE_PAGO_GHL.instalacion;
}

/** El precio como se escribe: 1.000, no 1000 ni 1,000. */
export function precioDe(t: Ticket): string {
  return `$${TICKETS[t].precio.toLocaleString('es-AR')}`;
}

/** Lo que dice el botón del candado. */
export function textoDelBoton(t: Ticket): string {
  return `Abrir ${TICKETS[t].nombre} · ${precioDe(t)}`;
}

/** Lo que abre, en una línea, para que sepa qué está comprando. */
export function queAbreLaOferta(t: Ticket): string {
  /*
   * La Base decía «Tu Camino hasta el día 12». Era verdad en el código y
   * mentira en la página: el producto que se cobraba a 1.000 (hoy 997) se llama «La Base
   * · 90 días con Javo». Este es el cartel del candado del día 5, o sea la
   * primera frase que lee el que está por subir de la entrada a La Base: si
   * una de las dos estaba mal, era esta.
   *
   * Los tres abren los 90 días. Lo que cambia entre ellos es cuánto Javo hay
   * adentro, y eso es lo que dice cada línea.
   */
  if (t === 'base') return 'Los 90 días completos, y Javo revisa tu trabajo tres veces por video.';
  if (t === 'ascenso') return 'Los 90 días completos, acompañado en la mentoría de cada semana.';
  /*
   * La Instalación también abre los 90 días, pero eso no es lo que se compra:
   * lo que cambia es QUIÉN los monta. Decirle «los 90 días completos» acá
   * sería venderle de nuevo lo que El Ascenso ya le daba por 3.000 menos.
   */
  return 'Los 90 días completos, con tu landing, tus automatizaciones y tus campañas montadas por el equipo.';
}

/** El mensaje de WhatsApp, para cuando el link de pago todavía no está. */
export function mensajeParaElEquipo(t: Ticket): string {
  return `Hola · Quiero abrir ${TICKETS[t].nombre} (${precioDe(t)})`;
}

/** Una oferta armada, que es como la usan las pantallas. */
export function laOferta(t: Ticket): OfertaArmada {
  return {
    ticket: t,
    nombre: TICKETS[t].nombre,
    precio: precioDe(t),
    boton: textoDelBoton(t),
    abre: queAbreLaOferta(t),
    checkout: checkoutDeOferta(t),
    mensaje: mensajeParaElEquipo(t),
  };
}

/**
 * La oferta que abre ese pilar: Tu Sistema, que abre todos. El parámetro se
 * queda porque las pantallas lo pasan y porque el día que un escalón abra
 * menos, el corte va acá y no repartido por las pantallas.
 */
export function laOfertaQueSigue(_pilarNum: number): OfertaArmada {
  return laOfertaDeTuSistema();
}

/**
 * LA OFERTA DE CUANDO SE VENCE EL ACCESO.
 *
 * El que paga la entrada tiene 21 días de calendario para hacer sus 5 sesiones. El
 * día 22 el acceso se cierra, y esa pantalla es el punto de venta más caro de
 * la app: tiene su precio nuevo decidido, su grado ganado, y acaba de perder
 * la puerta.
 *
 * Lo que sigue es el escalón que abre el PRIMER pilar que su plan no abría.
 * Para quien venía de los 5 días, P1 era el tope, así que sigue P2 — desde
 * el 6 dic 2026, Tu Sistema ($497), que abre los 90 días.
 * Se calcula, no se escribe: el día que `PILAR_MAX` cambie, esta pantalla
 * cambia con él.
 */
export function laOfertaTrasElAcceso(pilarMaxDeSuPlan: number): OfertaArmada {
  return laOfertaQueSigue(pilarMaxDeSuPlan + 1);
}

/**
 * EL CUPO QUE EL EQUIPO LE GUARDÓ — solo si es una oferta de hoy.
 *
 * `plan_reservado` lo marca una persona en la ficha del cliente, y durante
 * meses las opciones fueron los colores de la escalera vieja. Los clientes
 * anotados entonces siguen teniendo «verde» o «negro» guardado.
 *
 * ═══ POR QUÉ NO SE TRADUCE ═══
 *
 * Traducir un color a un ticket es exactamente el puente que `cuadroTickets`
 * quitó y documentó para que no vuelva: pegar las dos escaleras hizo que un
 * cliente de $497 figurara con $5.000 de instalación contratada. Acá el daño
 * sería al revés y a la vista del cliente: decirle «tu lugar está reservado ·
 * $497» de un precio que ya no se vende.
 *
 * Así que un valor viejo devuelve `null` y la pantalla ofrece el escalón que
 * sigue, que es verdad siempre. El valor viejo no se borra: sigue siendo lo
 * que esa persona eligió, y el equipo lo ve en la ficha.
 */
export function ofertaReservada(valor: string | null | undefined): Ticket | null {
  return valor === 'base' || valor === 'ascenso' || valor === 'instalacion' ? valor : null;
}
