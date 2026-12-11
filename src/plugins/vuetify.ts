import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import { createVuetify, type ThemeDefinition } from 'vuetify'
import { en, es } from 'vuetify/locale'
import { initialLocale } from '@/i18n'
import { readPreferences, type ThemePreference } from '@/services/preferencesStorage'

/**
 * Tema "Pulso": tokens de color del diseño (estilo Material 3) registrados en Vuetify.
 * Cada color genera clases `bg-*`, `text-*` y la variable `--v-theme-*`,
 * que también se usan en `styles/main.css`.
 */
const pulsoLight: ThemeDefinition = {
  dark: false,
  colors: {
    background: '#F8F9FF',
    'on-background': '#0B1C30',
    surface: '#F8F9FF',
    'on-surface': '#0B1C30',
    'surface-dim': '#CBDBF5',
    'surface-bright': '#F8F9FF',
    'surface-container-lowest': '#FFFFFF',
    'surface-container-low': '#EFF4FF',
    'surface-container': '#E5EEFF',
    'surface-container-high': '#DCE9FF',
    'surface-container-highest': '#D3E4FE',
    'surface-variant': '#E9DEF4',
    'on-surface-variant': '#4A4455',
    primary: '#630ED4',
    'on-primary': '#FFFFFF',
    'primary-container': '#7C3AED',
    'on-primary-container': '#EDE0FF',
    secondary: '#565E74',
    'on-secondary': '#FFFFFF',
    'secondary-container': '#DAE2FD',
    'on-secondary-container': '#5C647A',
    tertiary: '#7D3D00',
    'on-tertiary': '#FFFFFF',
    error: '#BA1A1A',
    'on-error': '#FFFFFF',
    'error-container': '#FFDAD6',
    'on-error-container': '#93000A',
    outline: '#7B7487',
    'outline-variant': '#CCC3D8',
    'inverse-surface': '#213145',
    'on-inverse-surface': '#EAF1FF',
    'inverse-primary': '#D2BBFF',
    success: '#2E7D32',
    info: '#565E74',
    warning: '#A15100',
  },
  variables: {
    'border-color': '#CCC3D8',
    'border-opacity': 1,
  },
}


/**
 * Versión oscura de la misma paleta (pares Material 3 "tono 80 sobre tono 20").
 * Ojo: en las pantallas, las tarjetas usan `surface-container-lowest` y el fondo
 * `surface-container-low`; en oscuro las tarjetas deben ser MÁS claras que el fondo,
 * por eso aquí "lowest" es el tono elevado.
 */
const pulsoDark: ThemeDefinition = {
  dark: true,
  colors: {
    background: '#0B1322',
    'on-background': '#D8E2FA',
    surface: '#0B1322',
    'on-surface': '#D8E2FA',
    'surface-dim': '#0B1322',
    'surface-bright': '#313A4F',
    'surface-container-lowest': '#172136',
    'surface-container-low': '#0B1322',
    'surface-container': '#1D2840',
    'surface-container-high': '#26314A',
    'surface-container-highest': '#303B55',
    'surface-variant': '#2E2A3B',
    'on-surface-variant': '#C3BBD0',
    primary: '#D2BBFF',
    'on-primary': '#3F008E',
    'primary-container': '#5A00C6',
    'on-primary-container': '#EDE0FF',
    secondary: '#BEC6E0',
    'on-secondary': '#283044',
    'secondary-container': '#3B4560',
    'on-secondary-container': '#DAE2FD',
    tertiary: '#FFB784',
    'on-tertiary': '#4F2500',
    error: '#FFB4AB',
    'on-error': '#690005',
    'error-container': '#93000A',
    'on-error-container': '#FFDAD6',
    outline: '#958DA1',
    'outline-variant': '#36334A',
    'inverse-surface': '#D8E2FA',
    'on-inverse-surface': '#213145',
    'inverse-primary': '#630ED4',
    success: '#8BD68E',
    info: '#BEC6E0',
    warning: '#FFB784',
  },
  variables: {
    'border-color': '#36334A',
    'border-opacity': 1,
  },
}

export const THEME_NAMES = { light: 'pulsoLight', dark: 'pulsoDark' } as const

/** Tema efectivo: "system" se resuelve con la preferencia del sistema operativo. */
export function resolveThemeName(preference: ThemePreference): string {
  const prefersDark =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches
  const mode = preference === 'system' ? (prefersDark ? 'dark' : 'light') : preference
  return THEME_NAMES[mode]
}

// Los componentes se importan automáticamente (tree-shaking) con vite-plugin-vuetify.
export default createVuetify({
  theme: {
    // Se aplica antes del primer render: sin parpadeo de tema al abrir la app.
    defaultTheme: resolveThemeName(readPreferences().theme),
    themes: { pulsoLight, pulsoDark },
  },
  // Textos internos de Vuetify (p. ej. "Cargando…" o "Cerrar"); se sincroniza con vue-i18n.
  locale: { locale: initialLocale(), fallback: 'es', messages: { es, en } },
  defaults: {
    VBtn: { rounded: 'pill', class: 'text-none' },
    VTextField: { color: 'primary' },
    VTextarea: { color: 'primary' },
  },
})
