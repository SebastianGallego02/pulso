import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'
import vueDevTools from 'vite-plugin-vue-devtools'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    // Importa automáticamente solo los componentes de Vuetify que se usan.
    vuetify({ autoImport: true }),
    vueDevTools(),
    // PWA: manifest, iconos y service worker (solo en el build; en `npm run dev` no se activa).
    VitePWA({
      // El usuario decide cuándo actualizar (aviso "Hay una versión nueva").
      registerType: 'prompt',
      pwaAssets: { config: true, overrideManifestIcons: true },
      manifest: {
        id: '/',
        name: 'Pulso — Workout Routine Builder',
        short_name: 'Pulso',
        description: 'Planifica rutinas, entrena con cronómetro y revisa tu historial.',
        lang: 'es',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#F8F9FF',
        background_color: '#F8F9FF',
        categories: ['health', 'fitness', 'sports'],
        shortcuts: [
          { name: 'Nueva rutina', url: '/rutinas/nueva' },
          { name: 'Historial', url: '/historial' },
        ],
      },
      workbox: {
        // Precarga la app entera para usarla sin conexión (los mockups de referencia no).
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        globIgnores: ['**/resources/**'],
        // SPA: cualquier ruta (/rutinas/123, /historial…) sirve index.html sin conexión.
        navigateFallback: 'index.html',
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.origin === 'https://fonts.googleapis.com',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'google-fonts-stylesheets' },
          },
          {
            urlPattern: ({ url }) => url.origin === 'https://fonts.gstatic.com',
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-webfonts',
              cacheableResponse: { statuses: [0, 200] },
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
