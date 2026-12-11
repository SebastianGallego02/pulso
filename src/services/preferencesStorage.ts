import { isRecord } from './storageCollection'

/**
 * Preferencias de la app (tema e idioma), guardadas en localStorage.
 * Se leen de forma síncrona al arrancar, antes de montar la app, para que no
 * haya un parpadeo de tema o de idioma en la primera pintura.
 */
export const THEME_PREFERENCES = ['system', 'light', 'dark'] as const
export type ThemePreference = (typeof THEME_PREFERENCES)[number]

export const APP_LOCALES = ['es', 'en'] as const
export type AppLocale = (typeof APP_LOCALES)[number]

export interface Preferences {
  theme: ThemePreference
  /** null = seguir el idioma del dispositivo. */
  locale: AppLocale | null
}

export const PREFERENCES_STORAGE_KEY = 'workout-routine-builder:preferences:v1'

const DEFAULTS: Preferences = { theme: 'system', locale: null }

function isOneOf<T extends string>(options: readonly T[], value: unknown): value is T {
  return typeof value === 'string' && (options as readonly string[]).includes(value)
}

export function readPreferences(storage: Storage | undefined = globalThis.localStorage): Preferences {
  try {
    const raw: unknown = JSON.parse(storage?.getItem(PREFERENCES_STORAGE_KEY) ?? 'null')
    if (!isRecord(raw)) return { ...DEFAULTS }
    return {
      theme: isOneOf(THEME_PREFERENCES, raw.theme) ? raw.theme : DEFAULTS.theme,
      locale: isOneOf(APP_LOCALES, raw.locale) ? raw.locale : DEFAULTS.locale,
    }
  } catch {
    return { ...DEFAULTS }
  }
}

export function writePreferences(
  preferences: Preferences,
  storage: Storage | undefined = globalThis.localStorage,
): void {
  try {
    storage?.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences))
  } catch {
    // Sin almacenamiento (modo privado estricto): la preferencia dura solo esta visita.
  }
}

/** Idioma del dispositivo: inglés si lo pide, si no español (idioma principal de la app). */
export function detectDeviceLocale(languages: readonly string[] = globalThis.navigator?.languages ?? []): AppLocale {
  const first = languages[0]?.toLowerCase() ?? 'es'
  return first.startsWith('en') ? 'en' : 'es'
}
