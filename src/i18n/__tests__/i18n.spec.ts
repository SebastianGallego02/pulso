import { afterEach, describe, expect, it } from 'vitest'
import { EXERCISES } from '@/data/exercises'
import { PROGRAMS } from '@/data/programs'
import { applyLocale } from '@/i18n'
import { EXERCISES_EN, PROGRAMS_EN } from '@/i18n/catalog.en'
import { exerciseName, localizeProgram, tagLabel } from '@/i18n/domain'
import {
  PREFERENCES_STORAGE_KEY,
  detectDeviceLocale,
  readPreferences,
  writePreferences,
} from '@/services/preferencesStorage'
import { describeExerciseTargets, formatRelativeDays } from '@/utils/format'
import { validateRoutine } from '@/utils/routineMetrics'

afterEach(() => applyLocale('es'))

describe('traducciones del dominio', () => {
  it('cada ejercicio y cada día de programa tiene su versión en inglés', () => {
    for (const exercise of EXERCISES) expect(EXERCISES_EN[exercise.id], exercise.id).toBeDefined()
    for (const program of PROGRAMS) {
      expect(PROGRAMS_EN[program.id]?.days, program.id).toHaveLength(program.days.length)
    }
  })

  it('muestra nombres del catálogo en el idioma activo, aunque se guardaran en otro', () => {
    expect(exerciseName('back-squat', 'Back squat')).toBe('Sentadilla trasera')
    applyLocale('en')
    expect(exerciseName('back-squat', 'Sentadilla trasera')).toBe('Back squat')
    expect(exerciseName('ejercicio-propio', 'Mi ejercicio')).toBe('Mi ejercicio')
    expect(tagLabel('Pierna y Core')).toBe('Legs & Core')
    expect(localizeProgram(PROGRAMS[2]!).days.map((day) => day.name)).toEqual(['Push', 'Pull', 'Legs'])
  })
})

describe('textos de la interfaz en inglés', () => {
  it('formatea plurales, fechas relativas y errores', () => {
    applyLocale('en')
    const now = new Date(2026, 11, 10)
    expect(formatRelativeDays(new Date(2026, 11, 5).toISOString(), now)).toBe('5 days ago')
    expect(
      describeExerciseTargets({ primaryMuscle: 'Quads', metric: 'reps', sets: [{ weightKg: 16, target: 10 }] }),
    ).toBe('Quads · 1 set · 16 kg · 10 reps')
    expect(validateRoutine({ name: ' ', exercises: [] })).toEqual([
      'The routine needs a name.',
      'Add at least one exercise.',
    ])
  })
})

describe('preferencias guardadas', () => {
  it('lee valores válidos, ignora los corruptos y detecta el idioma del dispositivo', () => {
    localStorage.clear()
    expect(readPreferences()).toEqual({ theme: 'system', locale: null })

    writePreferences({ theme: 'dark', locale: 'en' })
    expect(readPreferences()).toEqual({ theme: 'dark', locale: 'en' })

    localStorage.setItem(PREFERENCES_STORAGE_KEY, '{"theme":"neon","locale":"fr"}')
    expect(readPreferences()).toEqual({ theme: 'system', locale: null })
    localStorage.setItem(PREFERENCES_STORAGE_KEY, 'no es json')
    expect(readPreferences()).toEqual({ theme: 'system', locale: null })

    expect(detectDeviceLocale(['en-GB', 'es'])).toBe('en')
    expect(detectDeviceLocale(['es-MX'])).toBe('es')
    expect(detectDeviceLocale(['fr-FR'])).toBe('es')
    localStorage.clear()
  })
})
