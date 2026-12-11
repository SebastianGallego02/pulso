import { computed, readonly, ref } from 'vue'
import { applyLocale } from '@/i18n'
import {
  detectDeviceLocale,
  readPreferences,
  writePreferences,
  type AppLocale,
  type Preferences,
  type ThemePreference,
} from '@/services/preferencesStorage'

/** Lo que este composable necesita de Vuetify (se inyecta para poder testearlo sin Vuetify). */
export interface PreferenceTargets {
  /** Aplica un tema por preferencia ("system" se resuelve fuera). */
  setTheme: (preference: ThemePreference) => void
  setFrameworkLocale: (locale: AppLocale) => void
}

/**
 * Tema e idioma elegidos por el usuario: los aplica, los guarda y, en modo "Sistema",
 * sigue en vivo los cambios del dispositivo (p. ej. el modo oscuro automático al anochecer).
 */
export function usePreferences(targets: PreferenceTargets, storage?: Storage) {
  const preferences = ref<Preferences>(readPreferences(storage))
  const effectiveLocale = computed<AppLocale>(() => preferences.value.locale ?? detectDeviceLocale())

  function apply(): void {
    targets.setTheme(preferences.value.theme)
    applyLocale(effectiveLocale.value)
    targets.setFrameworkLocale(effectiveLocale.value)
  }

  function update(patch: Partial<Preferences>): void {
    preferences.value = { ...preferences.value, ...patch }
    writePreferences(preferences.value, storage)
    apply()
  }

  const media =
    typeof window !== 'undefined' ? window.matchMedia?.('(prefers-color-scheme: dark)') : undefined
  media?.addEventListener('change', () => {
    if (preferences.value.theme === 'system') targets.setTheme('system')
  })

  apply()

  return {
    preferences: readonly(preferences),
    effectiveLocale,
    setTheme: (theme: ThemePreference) => update({ theme }),
    setLocale: (locale: AppLocale | null) => update({ locale }),
  }
}
