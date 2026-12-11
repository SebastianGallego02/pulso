import {
  defineConfig,
  minimal2023Preset as preset,
} from '@vite-pwa/assets-generator/config'

/**
 * Iconos de la PWA generados en el build a partir de public/logo.svg:
 * favicon, 64/192/512 px, icono "maskable" (Android) y apple-touch-icon (iOS).
 * El fondo morado rellena el margen de seguridad de los iconos recortados por el sistema.
 */
export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...preset,
    maskable: { ...preset.maskable, resizeOptions: { background: '#630ED4' } },
    apple: { ...preset.apple, resizeOptions: { background: '#630ED4' } },
  },
  images: ['public/logo.svg'],
})
