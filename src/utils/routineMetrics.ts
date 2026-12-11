import { t } from '@/i18n'
import type {
  ExerciseMetric,
  ExerciseSet,
  RoutineExercise,
  RoutineInput,
  RoutineSummary,
} from '@/types/workout'

/** Funciones puras de dominio: sin Vue ni estado, fáciles de testear y reutilizar. */

export const SECONDS_PER_REP = 3
export const ROUTINE_NAME_MAX_LENGTH = 60
export const DEFAULT_SETS_PER_EXERCISE = 3
export const MAX_SETS_PER_EXERCISE = 10
/** Opciones del chip de descanso: cada toque pasa a la siguiente. */
export const REST_OPTIONS = [60, 75, 90, 120] as const

export const WEIGHT_LIMITS = { min: 0, max: 500 }
export const TARGET_LIMITS: Record<ExerciseMetric, { min: number; max: number }> = {
  reps: { min: 1, max: 100 },
  time: { min: 5, max: 600 },
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, value))
}

/** Lleva una serie a valores válidos: carga en múltiplos de 0,25 kg y objetivo entero. */
export function sanitizeSet(set: ExerciseSet, metric: ExerciseMetric): ExerciseSet {
  const { min, max } = TARGET_LIMITS[metric]
  return {
    weightKg: Math.round(clamp(set.weightKg, WEIGHT_LIMITS.min, WEIGHT_LIMITS.max) * 4) / 4,
    target: Math.round(clamp(set.target, min, max)),
  }
}

export function nextRestOption(current: number): number {
  const index = REST_OPTIONS.findIndex((option) => option === current)
  return REST_OPTIONS[(index + 1) % REST_OPTIONS.length] ?? REST_OPTIONS[0]
}

export function setWorkSeconds(set: ExerciseSet, metric: ExerciseMetric): number {
  return metric === 'time' ? set.target : set.target * SECONDS_PER_REP
}

export function setVolumeKg(set: ExerciseSet, metric: ExerciseMetric): number {
  return metric === 'reps' ? set.weightKg * set.target : 0
}

/**
 * Tiempo estimado = Σ por serie (trabajo + descanso),
 * con trabajo = reps × 3 s, o los segundos indicados en ejercicios por tiempo.
 */
export function calculateSummary(exercises: readonly RoutineExercise[]): RoutineSummary {
  let totalSets = 0
  let totalSeconds = 0
  let volumeKg = 0

  for (const exercise of exercises) {
    for (const set of exercise.sets) {
      totalSets += 1
      totalSeconds += setWorkSeconds(set, exercise.metric) + exercise.restSeconds
      volumeKg += setVolumeKg(set, exercise.metric)
    }
  }

  return {
    totalExercises: exercises.length,
    totalSets,
    estimatedMinutes: Math.ceil(totalSeconds / 60),
    volumeKg,
  }
}

/** Devuelve la lista de errores; una lista vacía significa que la rutina es válida. */
export function validateRoutine(input: Pick<RoutineInput, 'name' | 'exercises'>): string[] {
  const errors: string[] = []
  const name = input.name.trim()

  if (name.length === 0) errors.push(t('validation.nameRequired'))
  if (name.length > ROUTINE_NAME_MAX_LENGTH) {
    errors.push(t('validation.nameTooLong', { max: ROUTINE_NAME_MAX_LENGTH }))
  }
  if (input.exercises.length === 0) errors.push(t('validation.exercisesRequired'))

  return errors
}

/** Copia profunda sin `structuredClone`, que falla con los Proxy reactivos de Vue. */
export function cloneRoutineInput(input: RoutineInput): RoutineInput {
  return {
    name: input.name,
    description: input.description,
    tags: [...input.tags],
    exercises: input.exercises.map((exercise) => ({
      ...exercise,
      sets: exercise.sets.map((set) => ({ ...set })),
    })),
    ...(input.program ? { program: { ...input.program } } : {}),
  }
}

export interface SetRow {
  label: string
  weightKg: number
  target: number
}

/** Filas para la vista de detalle: si todas las series son iguales se muestran como "S1–S3". */
export function summarizeSets(sets: readonly ExerciseSet[]): SetRow[] {
  const first = sets[0]
  const allEqual =
    first !== undefined &&
    sets.length > 1 &&
    sets.every((set) => set.weightKg === first.weightKg && set.target === first.target)

  if (allEqual) {
    return [{ label: `S1–S${sets.length}`, weightKg: first.weightKg, target: first.target }]
  }
  return sets.map((set, index) => ({ label: `S${index + 1}`, ...set }))
}
