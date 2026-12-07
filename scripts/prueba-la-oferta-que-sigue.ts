/**
 * prueba-la-oferta-que-sigue.ts — la escalera que ve el cliente cuando toca
 * un candado o se le cierra el acceso.
 *
 * ═══ QUÉ PROTEGE ═══
 *
 * EL NÚMERO ($27) abre hasta el día 5 y corta ahí. Los cinco puntos donde la
 * app le ofrece seguir —los dos candados del Camino, la puerta del ADN, el
 * cartel del Dashboard y la pantalla de acceso vencido— ofrecían «Tu Sistema
 * · $497» y «El Programa Completo · $997»: la escalera de cuando los planes
 * se llamaban por color. El que pagaba los $27 llegaba al día 6 enganchado y
 * veía un nombre y un precio que ya no se venden.
 *
 * Esta prueba sostiene tres cosas:
 *
 *   1. Que lo que se ofrece sale de `cuadroTickets`, que es donde están las
 *      ofertas de verdad, y nunca de un nombre escrito a mano.
 *   2. Que cada candado ofrece UN escalón —el que lo abre— y no el catálogo.
 *   3. Que un `plan_reservado` de la escalera vieja NO se traduce a un ticket
 *      de hoy. Ese puente ya existió en `cuadroTickets` y se quitó: pegar las
 *      dos escaleras hizo que un cliente de $497 figurara con $5.000 de
 *      instalación contratada.
 */
import {
  precioDe, textoDelBoton, queAbreLaOferta, laOfertaDeTuSistema,
  laOferta, laOfertaQueSigue, laOfertaTrasElAcceso, ofertaReservada,
} from '../src/lib/laOfertaQueSigue';
import { TICKETS } from '../src/lib/cuadroTickets';
import { LO_QUE_VENDE } from './prueba-los-precios-tienen-fecha';
import { PILAR_MAX, NOMBRE_PLAN, PRECIO_FUNDADOR } from '../src/lib/planes';

let fallas = 0;
const ok = (c: boolean, m: string, d = '') => { console.log(`${c ? '✓' : '✗'} ${m}${c || !d ? '' : ' — ' + d}`); if (!c) fallas++; };

console.log('\n── el candado ofrece Tu Sistema (6 dic 2026) ──');
/*
 * Javo rehízo la escalera el 6 de diciembre: 497 «Tu Sistema» abre los 90
 * días y toda la app, y La Base (997) suma tres sesiones con él. Así que
 * cualquier candado ofrece el escalón más barato que lo abre: Tu Sistema.
 * La Base, la mentoría y la instalación suman a Javo y se venden en la
 * llamada, no en un candado.
 */
const sistema = laOfertaDeTuSistema();
ok(sistema.nombre === NOMBRE_PLAN.verde && sistema.nombre === 'Tu Sistema', 'se llama Tu Sistema', sistema.nombre);
ok(sistema.precio === PRECIO_FUNDADOR.verde && sistema.precio === '$497', 'y vale $497', sistema.precio);
ok(PILAR_MAX.verde >= PILAR_MAX.negro, 'y abre lo mismo que el plan de arriba: los 90 días');
ok([0, 1, 2, 3, 5, 10].every((p) => laOfertaQueSigue(p).ticket === 'sistema'),
  'todos los candados ofrecen Tu Sistema');
ok(sistema.abre.includes('90 días'), 'y le dice que abre los 90 días');
ok(sistema.boton.includes('Tu Sistema') && sistema.boton.includes('$497'), 'el botón dice qué y cuánto');

console.log('\n── los precios salen del cuadro de tickets ──');
ok(precioDe('base') === `$${LO_QUE_VENDE.base.hoy.toLocaleString('es-AR')}`, 'La Base dice lo que vende', precioDe('base'));
ok(precioDe('ascenso') === '$3.000', 'El Ascenso dice $3.000', precioDe('ascenso'));
/*
 * El precio NO se clava acá.
 *
 * Esta línea decía `=== '$5.000'`, y era verdad cuando se escribió. Javo pasó
 * La Instalación a 6.000 y esta lente quedó defendiendo el precio viejo: con
 * dos lugares declarando lo que vale, el que se olvida gana.
 *
 * Lo que vende está declarado en UN lugar —`prueba-los-precios-tienen-fecha.ts`,
 * la tabla LO_QUE_VENDE— y acá se compara contra eso. Esta lente sigue
 * cuidando lo suyo: que el precio llegue armado a la pantalla. Cuánto es, lo
 * dice la otra.
 */
ok(precioDe('instalacion') === `$${LO_QUE_VENDE.instalacion.hoy.toLocaleString('es-AR')}`,
   `La Instalación dice $${LO_QUE_VENDE.instalacion.hoy.toLocaleString('es-AR')}`,
   precioDe('instalacion'));
// Con punto de miles y sin decimales: «$1000» o «$1,000» no se leen como precio.
ok(/^\$\d\.\d{3}$/.test(precioDe('ascenso')), 'el miles va con punto, no con coma');
(['base', 'ascenso', 'instalacion'] as const).forEach((t) => {
  ok(precioDe(t) === `$${TICKETS[t].precio.toLocaleString('es-AR')}`,
    `el precio de ${TICKETS[t].nombre} no está escrito a mano`);
  ok(textoDelBoton(t).includes(TICKETS[t].nombre), `el botón nombra ${TICKETS[t].nombre}`);
  ok(textoDelBoton(t).includes(precioDe(t)), `y dice su precio`);
});

console.log('\n── ningún nombre ni precio de la escalera vieja ──');
// 'Tu Sistema' y '$497' volvieron el 6 dic 2026 como su propia oferta, no
// como nombre de un ticket: acá se mira que ningún TICKET los use.
const VIEJO = ['Tu Sistema', 'Programa Completo', 'Tu Base', '$497', '$147', '$1.000',
  'blanco', 'amarillo', 'verde', 'negro'];
const todoElCopy = (['base', 'ascenso', 'instalacion'] as const).flatMap((t) => [
  TICKETS[t].nombre, precioDe(t), textoDelBoton(t), queAbreLaOferta(t), laOferta(t).mensaje,
]).join(' | ');
VIEJO.forEach((v) => ok(!todoElCopy.includes(v), `no aparece «${v}»`));

console.log('\n── un escalón por vez, nunca el catálogo ──');
const oferta = laOfertaQueSigue(2);
const cuantosNombres = (['base', 'ascenso', 'instalacion'] as const)
  .filter((t) => `${oferta.nombre} ${oferta.boton} ${oferta.abre}`.includes(TICKETS[t].nombre)).length;
ok(cuantosNombres === 0, 'la oferta del candado nombra solo Tu Sistema', String(cuantosNombres));
ok(queAbreLaOferta('ascenso') !== queAbreLaOferta('instalacion'),
  'La Instalación no se vende con la frase de El Ascenso');

console.log('\n── el vencimiento del acceso ──');
/*
 * El que pagó la entrada tiene abierto hasta P1 (`PILAR_MAX.blanco`). Cuando
 * se le cierra el acceso, lo que sigue es Tu Sistema, que abre el resto.
 */
const trasLosCincoDias = laOfertaTrasElAcceso(PILAR_MAX.blanco);
ok(trasLosCincoDias.ticket === 'sistema', 'tras los 5 días sigue Tu Sistema', trasLosCincoDias.ticket);
ok(laOfertaTrasElAcceso(PILAR_MAX.amarillo).ticket === 'sistema',
  'y al cliente antiguo de Tu Base también');
ok(trasLosCincoDias.abre.includes('90 días'), 'le dice que abre los 90 días');

console.log('\n── la reserva vieja no se traduce ──');
ok(ofertaReservada('base') === 'base', 'una reserva de hoy se respeta');
ok(ofertaReservada('ascenso') === 'ascenso', 'y El Ascenso también');
ok(ofertaReservada('instalacion') === 'instalacion', 'y La Instalación también');
// El puente que no debe volver: 'verde' NO es 'ascenso', 'negro' NO es nada.
ok(ofertaReservada('verde') === null, 'un «verde» anotado antes no se vuelve un ticket');
ok(ofertaReservada('negro') === null, 'ni un «negro»');
ok(ofertaReservada('amarillo') === null, 'ni un «amarillo»');
ok(ofertaReservada(null) === null, 'sin reserva, nada');
ok(ofertaReservada('') === null, 'y una reserva vacía tampoco');

console.log('\n── el candado nunca queda sin salida ──');
/*
 * Fuera del navegador no hay `import.meta.env`, así que el checkout sale
 * vacío — igual que en Vercel antes de configurar los links. En los dos casos
 * la pantalla tiene que caer al WhatsApp, nunca a un href vacío.
 */
(['base', 'ascenso', 'instalacion'] as const).forEach((t) => {
  const o = laOferta(t);
  ok((o.checkout || o.mensaje).length > 0, `${TICKETS[t].nombre} tiene a dónde ir sin link de pago`);
  ok(o.mensaje.includes(TICKETS[t].nombre), `y el mensaje al equipo dice qué quiere abrir`);
});

ok((sistema.checkout || sistema.mensaje).length > 0, 'Tu Sistema tiene a dónde ir sin link de pago');
ok(sistema.mensaje.includes('Tu Sistema'), 'y el mensaje dice qué quiere abrir');

console.log(fallas === 0 ? '\n✓ la escalera que ve el cliente es la de hoy\n' : `\n✗ ${fallas} fallas\n`);
process.exit(fallas === 0 ? 0 : 1);
