/**
 * tiendaPlay.ts — ¿la app se abrió desde la versión de Google Play?
 *
 * ═══ POR QUÉ EXISTE (11 dic 2026) ═══
 *
 * La versión de Play Store es esta misma web, abierta a pantalla completa
 * por una «Trusted Web Activity» (la cáscara Android que arma PWABuilder o
 * Bubblewrap). Google no deja que una app de Play venda contenido digital
 * con otro medio de pago que no sea el suyo, ni que lleve con un botón o un
 * link a pagar afuera (política de Pagos de Play). El acceso a la Colección
 * se compra con los links de GHL/PayPal, así que dentro de la app de Play
 * NO puede haber botones de pago, precios para comprar ni WhatsApp de venta.
 *
 * La regla es la de las apps «solo para consumir» (como Kindle o Netflix):
 * la persona compra en la web y en la app de Play solo entra con su cuenta.
 *
 * ═══ CÓMO SE SABE ═══
 *
 * La cáscara de Play abre la app en `/?origen=play` (es el «start URL» que
 * se pone al empaquetarla). Además Android manda como referrer
 * `android-app://<paquete>`. Con cualquiera de las dos se anota en
 * `sessionStorage`, que vive lo que vive esa ventana: si la misma persona
 * abre la web en Chrome, ahí sí ve los botones de pago (sessionStorage no se
 * comparte entre la app y las pestañas de Chrome; localStorage sí, por eso
 * no se usa).
 *
 * Para probarlo en una compu: abrir `/?origen=play` en una pestaña.
 */

const CLAVE = 'origen_play';
/** El paquete de Android. Tiene que coincidir con el de PLAY-STORE.md. */
export const PAQUETE_ANDROID = 'digital.tuclinica.libres';

let cache: boolean | null = null;

export function esAppDePlay(): boolean {
  if (cache !== null) return cache;
  if (typeof window === 'undefined') return (cache = false);
  try {
    const params = new URLSearchParams(window.location.search);
    const porUrl = params.get('origen') === 'play';
    const porReferrer = (document.referrer || '').startsWith(`android-app://${PAQUETE_ANDROID}`);
    if (porUrl || porReferrer) sessionStorage.setItem(CLAVE, '1');
    cache = sessionStorage.getItem(CLAVE) === '1';
  } catch {
    cache = false;
  }
  return cache;
}

/** Lo contrario, para leer mejor en las pantallas: ¿se puede mostrar una venta? */
export function sePuedeVender(): boolean {
  return !esAppDePlay();
}
