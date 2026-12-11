# Colección Libres en Google Play

Guía para subir la app a Play Store. Escrita el 11 dic 2026.

## La vía elegida: TWA con PWABuilder

La app ya es una PWA (app.tuclinica.digital). La forma más simple de llevarla a Play es una
**Trusted Web Activity (TWA)**: una cáscara Android mínima que abre la web a pantalla completa,
sin barra del navegador. La arma **PWABuilder** (pwabuilder.com) en el navegador, sin instalar nada.

Por qué TWA y no Capacitor:

- **Un solo código.** Cada cambio que se publica en Vercel llega solo a la app de Play. No hay que
  volver a subir la app salvo para cambiar el ícono, el nombre o la versión de Android.
- **Sin Android Studio.** PWABuilder entrega el archivo `.aab` firmado listo para subir.
- Capacitor sirve cuando hace falta algo nativo (notificaciones push de Android, cámara, compras
  dentro de la app con Google). Hoy no hace falta nada de eso.

## Lo que ya quedó hecho en el repo

| Qué | Dónde |
| --- | --- |
| Sin botones de pago en la app de Play | `src/lib/tiendaPlay.ts` y las pantallas que venden |
| Manifest completo (id, idioma, categorías, íconos separados normal y recortable) | `vite.config.ts` |
| Íconos nuevos de la Colección (la «L» sobre azul noche) | `public/icon-*.png`, `public/apple-touch-icon.png` |
| Ícono 512 y gráfico destacado 1024×500 para la ficha | `android/play-listing/` |
| Textos de la ficha de la tienda | `android/play-listing/ficha.md` |
| Política de privacidad pública | `public/privacidad.html` → app.tuclinica.digital/privacidad.html |
| Página para pedir el borrado de la cuenta | `public/borrar-cuenta.html` → app.tuclinica.digital/borrar-cuenta.html |
| Configuración de Bubblewrap (plan B a PWABuilder) | `android/twa-manifest.json` |
| Plantilla del archivo que une la web con la app | `android/assetlinks.plantilla.json` |
| La llave de firma nunca entra al repo | `.gitignore` |

### Por qué la app de Play no vende

Google no deja que una app de Play cobre contenido digital con otro medio de pago que el suyo, ni que
lleve con un botón o un link a pagar afuera. El acceso a la Colección se compra con links de GHL y
PayPal, así que la app de Play funciona como Kindle o Netflix: **se compra en la web y en la app solo
se entra con la cuenta.**

La app de Play abre la web en `/?origen=play`. Con eso, `tiendaPlay.ts` esconde en esa ventana:
los botones de pago, los precios de los escalones, el WhatsApp de venta, los tres pases del día 91 y
la compra de créditos. En la web y en la PWA instalada desde Chrome todo sigue igual.

Para ver cómo queda: abrir `https://app.tuclinica.digital/?origen=play` en una pestaña nueva.

## Lo que solo TCD puede hacer

1. **Crear la cuenta de desarrollador de Google Play** (pago único de 25 USD) en
   [play.google.com/console/signup](https://play.google.com/console/signup), con verificación de
   identidad. Elegir cuenta **personal** u **organización** (ver abajo).
2. **Elegir un correo de soporte público** para la ficha (Play lo muestra a todos).
3. **Revisar la política de privacidad** (`public/privacidad.html`): quién es el responsable, el
   contacto y los proveedores. Es un borrador.
4. **Crear una cuenta de prueba con acceso completo** para que Google revise la app (correo y
   contraseña, sin código por correo ni WhatsApp).
5. **Conseguir 12 personas** con Android para la prueba cerrada de 14 días (solo cuenta personal).
6. **Sacar 4 a 8 capturas** del teléfono con la app abierta, sin precios en pantalla.
7. **Guardar la llave de firma** que da PWABuilder en un lugar seguro (Drive privado o gestor de
   contraseñas). Sin ella no se pueden subir actualizaciones del paquete.

### Cuenta personal u organización

| | Personal | Organización |
| --- | --- | --- |
| Requisito | Documento de identidad | Número D-U-N-S de la empresa (gratis, tarda días o semanas) |
| Antes de publicar | Prueba cerrada con 12 testers durante 14 días seguidos | Puede publicar directo |
| Nombre visible | El que elija como desarrollador | El de la empresa |
| Tiempo total estimado | 3 a 4 semanas | 1 a 5 semanas según el D-U-N-S |

Fuentes: [requisitos de prueba para cuentas personales](https://support.google.com/googleplay/android-developer/answer/14151465),
[nivel de API objetivo](https://developer.android.com/google/play/requirements/target-sdk).

## Paso a paso

### 1. Publicar este PR

Fusionar el PR y esperar el deploy de Vercel. Comprobar que abren:

- https://app.tuclinica.digital/manifest.webmanifest
- https://app.tuclinica.digital/privacidad.html
- https://app.tuclinica.digital/borrar-cuenta.html

### 2. Armar el paquete en PWABuilder

1. Entrar a [pwabuilder.com](https://www.pwabuilder.com), pegar `https://app.tuclinica.digital` y
   tocar **Start**.
2. **Package for stores** → **Android** → **Generate package** → **Options**:

   | Campo | Valor |
   | --- | --- |
   | Package ID | `digital.tuclinica.libres` (no se puede cambiar nunca más) |
   | App name | Colección Libres |
   | Launcher name | Libres |
   | App version / version code | 1.0.0 / 1 |
   | Host | app.tuclinica.digital |
   | Start URL | `/?origen=play` (**sin esto la app de Play muestra botones de pago**) |
   | Theme color / Background color | `#F1EBE0` |
   | Navigation color | `#F1EBE0` |
   | Splash fade out | 300 ms |
   | Display mode | Standalone |
   | Notifications | Desactivado |
   | Fallback behavior | Custom Tabs |
   | Signing key | **Create new**, alias `libres`, datos de TCD |

3. Descargar el `.zip`. Adentro vienen:
   - `app-release-bundle.aab`: lo que se sube a Play.
   - `signing.keystore` y `signing-key-info.txt`: **la llave y sus contraseñas. Guardarlas fuera
     del repo.**
   - `assetlinks.json`: con la huella de la llave de subida.

### 3. Crear la app en Play Console

1. **Crear app**: nombre «Colección Libres», idioma español (Latinoamérica), App, Gratis.
2. **Panel > Configura tu app**. Respuestas sugeridas:

   | Formulario | Respuesta |
   | --- | --- |
   | Acceso a la app | «Se requiere acceso»: pegar la cuenta de prueba del punto 4 y explicar que se entra con correo y contraseña |
   | Anuncios | No contiene anuncios |
   | Clasificación de contenido | Categoría «Referencia, noticias o educación»; sin violencia, sin contenido sexual, sin apuestas; sí hay contenido generado por IA (el Mentor) |
   | Público objetivo | Mayores de 18 |
   | Seguridad de los datos | Ver la tabla de abajo |
   | Apps de salud | No es una app de salud: es formación y negocio para profesionales; no guarda datos clínicos de pacientes |
   | Apps de noticias, gobierno, finanzas | No |
   | Política de privacidad | https://app.tuclinica.digital/privacidad.html |

3. **Seguridad de los datos** (tiene que coincidir con la política de privacidad):

   | Dato | ¿Se recoge? | ¿Se comparte? | Para qué |
   | --- | --- | --- | --- |
   | Nombre | Sí | No | Funcionalidad, cuenta |
   | Correo | Sí | No | Funcionalidad, cuenta |
   | Contenido generado por el usuario (jornadas, diario, chats) | Sí | No* | Funcionalidad |
   | Registros de fallos y diagnósticos | Sí | No | Análisis de errores |
   | Ubicación, contactos, fotos, salud | No | | |

   *Los proveedores que procesan datos en nombre de la app (Supabase, Vercel, Sentry, proveedores de
   IA) no cuentan como «compartir» para Play.
   Cifrado en tránsito: Sí. Borrado de cuenta: Sí, con la URL
   https://app.tuclinica.digital/borrar-cuenta.html.

4. **Ficha de la tienda**: copiar de `android/play-listing/ficha.md` y subir el ícono, el gráfico
   destacado y las capturas.

### 4. Unir la web con la app (assetlinks)

Sin este archivo la app abre con una barra de navegador arriba.

1. En Play Console: **Prueba y lanzamiento > Configuración > Integridad de la app > Firma de apps**.
   Copiar la **huella SHA-256 del certificado de la clave de firma de apps** (la de Google).
2. Tomar `assetlinks.json` del zip de PWABuilder y agregar esa segunda huella a la lista
   `sha256_cert_fingerprints` (queda con dos: la de subida y la de Google). La forma está en
   `android/assetlinks.plantilla.json`.
3. Guardarlo en el repo como `public/.well-known/assetlinks.json`, publicar, y comprobar que abre
   https://app.tuclinica.digital/.well-known/assetlinks.json.

Esto lo puede hacer Claude en un minuto con las dos huellas.

### 5. Prueba cerrada (cuenta personal)

1. **Prueba y lanzamiento > Pruebas > Prueba cerrada > Crear segmento**. Subir el `.aab`.
2. Agregar los correos de Gmail de los 12 testers (una lista de correos).
3. Mandarles el link de suscripción. Cada uno instala desde Play y la usa al menos unos minutos
   varios días. Tienen que quedar suscriptos **14 días seguidos**.
4. A los 14 días: **Panel > Solicitar acceso a producción** y responder el cuestionario sobre la
   prueba.

### 6. Producción

Subir el mismo `.aab` (o uno nuevo con version code 2) a **Producción**, elegir países y enviar a
revisión. La primera revisión suele tardar entre unos días y una semana.

## Después de publicada

- **Cambios en la app web:** no hace falta tocar Play. Llegan solos.
- **Cambios de ícono, nombre o colores de la cáscara:** volver a PWABuilder con la misma llave
  (opción «Use existing»), subir el version code en 1, y subir el `.aab` nuevo.
- **Nivel de API:** Google pide cada año apuntar a la versión de Android más nueva (hoy API 36,
  Android 16; obligatorio para actualizaciones desde el 31 ago 2026). PWABuilder lo hace solo al
  regenerar el paquete: hacerlo una vez por año.

## Riesgos a vigilar

- **El Mentor con IA** podría nombrar precios o mandar a comprar si un usuario le pregunta. Si Google
  lo marca, hay que pasarle al Mentor la misma señal `esAppDePlay()` para que no lo haga.
- **Pantallas nuevas que vendan:** cualquier botón de pago nuevo tiene que ir dentro de
  `sePuedeVender()`.
- **Clientes de Tu Clínica Digital:** usan la misma app. En la versión de Play tampoco ven botones de
  pago; los siguen viendo en la web.

## Rehacer los íconos

`android/iconos.render.cjs` los dibuja con Playwright y la letra Literata del proyecto:

```bash
npm ci
npx -y -p playwright node android/iconos.render.cjs /ruta/de/salida
```
