import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import react from '@vitejs/plugin-react';
import {sentryVitePlugin} from '@sentry/vite-plugin';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');

  // Sentry source map upload solo si tenemos el auth token.
  // En dev local sin token, salteamos para no romper el build.
  const sentryAuthToken = env.SENTRY_AUTH_TOKEN || process.env.SENTRY_AUTH_TOKEN;
  const sentryOrg = env.SENTRY_ORG || process.env.SENTRY_ORG || 'learners-t3';
  const sentryProject = env.SENTRY_PROJECT || process.env.SENTRY_PROJECT || 'tuclinicadigital';
  const enableSentryUpload = Boolean(sentryAuthToken);

  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
        manifest: {
          name: 'Colección Libres',
          short_name: 'Libres',
          description: 'Colección Libres — los libros y el camino de 90 días.',
          // El crema del tema claro, que es el único que ve el cliente: la
          // pantalla de arranque abría en negro para entrar a una app crema.
          theme_color: '#F1EBE0',
          background_color: '#F1EBE0',
          display: 'standalone',
          orientation: 'portrait',
          // `id` fija la identidad de la app instalada (y la de Play) aunque
          // mañana cambie el start_url. No se cambia nunca.
          id: '/',
          scope: '/',
          start_url: '/',
          lang: 'es',
          dir: 'ltr',
          categories: ['education', 'books', 'productivity'],
          // Íconos de la Colección (11 dic 2026): la «L» en Literata sobre el
          // azul noche, con el sol y el horizonte del sur. Los «maskable»
          // dejan aire alrededor para que Android los recorte en círculo o
          // gota sin comerse la letra; antes un mismo PNG hacía de los dos y
          // Android lo cortaba. Cómo se rehacen: PLAY-STORE.md.
          icons: [
            { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: 'icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
            { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
          maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
          // Las letras se bajan en cirílico, griego y vietnamita aunque la app
          // está en castellano: el navegador nunca las pide, pero el service
          // worker las guardaba todas al instalarse (20 archivos de más).
          // El Admin lo abre solo TCD: no se guarda en el teléfono de cada cliente.
          globIgnores: ['**/*-{cyrillic,cyrillic-ext,greek,greek-ext,vietnamese}-*.woff2', '**/assets/Admin-*.js'],
          // Páginas sueltas que NO son la app: sin esto, quien ya tiene la app
          // instalada pide /privacidad.html y el service worker le contesta
          // con la app. Google Play revisa estas dos URLs y la de assetlinks.
          navigateFallbackDenylist: [/^\/privacidad\.html$/, /^\/borrar-cuenta\.html$/, /^\/\.well-known\//],
        },
      }),
      ...(enableSentryUpload ? [sentryVitePlugin({
        org: sentryOrg,
        project: sentryProject,
        authToken: sentryAuthToken,
        sourcemaps: {
          // Subir todos los source maps generados por Vite.
          filesToDeleteAfterUpload: ['./dist/**/*.map'],
        },
        release: {
          // Usa el commit SHA de Vercel como nombre del release.
          name: env.VERCEL_GIT_COMMIT_SHA || process.env.VERCEL_GIT_COMMIT_SHA,
        },
      })] : []),
    ],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      // Inyecta el commit SHA como release de Sentry. Tiene que coincidir con
      // el release que usa @sentry/vite-plugin para subir source maps, sino
      // Sentry no sabe matchear los errores con los maps.
      'import.meta.env.VITE_APP_VERSION': JSON.stringify(
        env.VERCEL_GIT_COMMIT_SHA || process.env.VERCEL_GIT_COMMIT_SHA || 'dev'
      ),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      // Generar source maps (necesario para que Sentry los pueda subir).
      // Despues del upload, el plugin los borra del bundle (filesToDeleteAfterUpload).
      sourcemap: true,
      // Optimización: separar las librerías grandes en chunks propios.
      // Reduce el bundle inicial → la app carga más rápido en la primera visita.
      chunkSizeWarningLimit: 900,
      rollupOptions: {
        output: {
          manualChunks: {
            'react-vendor': ['react', 'react-dom'],
            'charts': ['recharts'],
            'sentry': ['@sentry/react'],
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify - file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
