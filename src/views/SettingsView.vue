<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAppContext } from '@/composables/appContext'
import type { AppLocale, ThemePreference } from '@/services/preferencesStorage'
import AppTopBar from '@/components/AppTopBar.vue'

/** Ajustes: apariencia (sistema/claro/oscuro) e idioma. Se aplican y guardan al instante. */
const { t } = useI18n()
const { preferences } = useAppContext()
const { preferences: current, setTheme, setLocale } = preferences

interface Option<T> {
  value: T
  label: string
  icon: string
}

const themeOptions = computed<Option<ThemePreference>[]>(() => [
  { value: 'system', label: t('settings.themeSystem'), icon: 'mdi-theme-light-dark' },
  { value: 'light', label: t('settings.themeLight'), icon: 'mdi-white-balance-sunny' },
  { value: 'dark', label: t('settings.themeDark'), icon: 'mdi-weather-night' },
])

// Los nombres de idioma se escriben en su propio idioma (convención de accesibilidad).
const localeOptions = computed<Option<AppLocale | null>[]>(() => [
  { value: null, label: t('settings.languageDevice'), icon: 'mdi-cellphone' },
  { value: 'es', label: 'Español', icon: 'mdi-translate' },
  { value: 'en', label: 'English', icon: 'mdi-translate' },
])
</script>

<template>
  <AppTopBar
    :title="$t('settings.title')"
    :back-to="{ name: 'routines' }"
    :back-label="$t('common.backHome')"
  />

  <main class="page page--no-dock">
    <section class="surface-card" aria-labelledby="appearance-title">
      <div class="d-flex flex-column ga-1">
        <h2 id="appearance-title" class="type-title-lg">{{ $t('settings.appearance') }}</h2>
        <p class="type-body text-muted">{{ $t('settings.appearanceHint') }}</p>
      </div>
      <div class="option-grid" role="radiogroup" :aria-label="$t('settings.appearance')">
        <button
          v-for="option in themeOptions"
          :key="option.value"
          type="button"
          role="radio"
          class="option"
          :class="{ 'option--active': current.theme === option.value }"
          :aria-checked="current.theme === option.value"
          @click="setTheme(option.value)"
        >
          <v-icon :icon="option.icon" size="24" />
          <span class="type-label-lg">{{ option.label }}</span>
        </button>
      </div>
    </section>

    <section class="surface-card" aria-labelledby="language-title">
      <div class="d-flex flex-column ga-1">
        <h2 id="language-title" class="type-title-lg">{{ $t('settings.language') }}</h2>
        <p class="type-body text-muted">{{ $t('settings.languageHint') }}</p>
      </div>
      <div class="option-grid" role="radiogroup" :aria-label="$t('settings.language')">
        <button
          v-for="option in localeOptions"
          :key="option.value ?? 'device'"
          type="button"
          role="radio"
          class="option"
          :class="{ 'option--active': current.locale === option.value }"
          :aria-checked="current.locale === option.value"
          :lang="option.value ?? undefined"
          @click="setLocale(option.value)"
        >
          <v-icon :icon="option.icon" size="24" />
          <span class="type-label-lg">{{ option.label }}</span>
        </button>
      </div>
    </section>
  </main>
</template>

<style scoped>
.option-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--gutter-sm);
}

.option {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--gutter-sm);
  min-height: 84px;
  padding: var(--gutter-md) var(--gutter-sm);
  color: var(--c-muted);
  background: var(--c-low);
  border: 1px solid var(--c-outline-variant);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition:
    background-color var(--ease-state),
    border-color var(--ease-state),
    color var(--ease-state);
}

.option:hover {
  background: var(--c-container);
}

.option:focus-visible {
  outline: 2px solid var(--c-primary);
  outline-offset: 2px;
}

.option--active {
  color: rgb(var(--v-theme-on-secondary-container));
  background: rgb(var(--v-theme-secondary-container));
  border: 2px solid var(--c-primary);
}
</style>
