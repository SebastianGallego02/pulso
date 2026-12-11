import { createI18n } from 'vue-i18n'
import {
  detectDeviceLocale,
  readPreferences,
  type AppLocale,
} from '@/services/preferencesStorage'
import en from './locales/en'
import es, { type MessageSchema } from './locales/es'

/**
 * Internacionalización con vue-i18n (API de composición, sin modo legacy).
 * En plantillas: `$t('clave')`; en scripts y utilidades: `t` de este módulo.
 */
export function initialLocale(): AppLocale {
  return readPreferences().locale ?? detectDeviceLocale()
}

export const i18n = createI18n<[MessageSchema], AppLocale, false>({
  legacy: false,
  locale: initialLocale(),
  fallbackLocale: 'es',
  messages: { es, en },
})

export const t = i18n.global.t

export function currentLocale(): AppLocale {
  return i18n.global.locale.value
}

/** Cambia el idioma de los textos y el atributo `lang` del documento (lectores de pantalla). */
export function applyLocale(locale: AppLocale): void {
  i18n.global.locale.value = locale
  if (typeof document !== 'undefined') document.documentElement.lang = locale
}

// Las claves de `$t` y `t` se comprueban contra el esquema del español.
declare module 'vue-i18n' {
  // Patrón de augmentación documentado por vue-i18n: la interfaz vacía hereda el esquema.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface DefineLocaleMessage extends MessageSchema {}
}
