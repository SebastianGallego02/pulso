import { inject, type InjectionKey } from 'vue'
import { useRoutines } from './useRoutines'
import { useWorkoutHistory } from './useWorkoutHistory'
import { useToast } from './useToast'
import { usePreferences, type PreferenceTargets } from './usePreferences'

/**
 * Estado compartido entre pantallas. Se crea una sola vez en `main.ts` y se
 * entrega con provide/inject (una alternativa ligera a Pinia para este tamaño de app).
 * Las vistas lo leen con `useAppContext()`; los componentes solo reciben props.
 */
export interface AppContext {
  routines: ReturnType<typeof useRoutines>
  history: ReturnType<typeof useWorkoutHistory>
  toast: ReturnType<typeof useToast>
  preferences: ReturnType<typeof usePreferences>
}

export const APP_CONTEXT_KEY: InjectionKey<AppContext> = Symbol('app-context')

export function createAppContext(preferenceTargets: PreferenceTargets): AppContext {
  return {
    routines: useRoutines(),
    history: useWorkoutHistory(),
    toast: useToast(),
    preferences: usePreferences(preferenceTargets),
  }
}

export function useAppContext(): AppContext {
  const context = inject(APP_CONTEXT_KEY)
  if (!context) throw new Error('AppContext no está disponible: revisa app.provide en main.ts')
  return context
}
