import { computed, reactive, ref } from 'vue'
import {
  ROUTINE_TAGS,
  type Exercise,
  type ExerciseSet,
  type Routine,
  type RoutineExercise,
  type RoutineInput,
  type RoutineTag,
} from '@/types/workout'
import {
  DEFAULT_SETS_PER_EXERCISE,
  MAX_SETS_PER_EXERCISE,
  TARGET_LIMITS,
  calculateSummary,
  cloneRoutineInput,
  nextRestOption,
  sanitizeSet,
  validateRoutine,
} from '@/utils/routineMetrics'

export function createEmptyRoutineInput(): RoutineInput {
  return { name: '', description: '', tags: [], exercises: [] }
}

/**
 * Estado del formulario del constructor (crear o editar).
 * Está separado de `useRoutines` porque es estado local y temporal de una pantalla:
 * nada se guarda hasta que el usuario pulsa "Guardar rutina".
 */
export function useRoutineDraft() {
  const draft = reactive<RoutineInput>(createEmptyRoutineInput())
  /** Id de la rutina que se edita, o `null` si es una rutina nueva. */
  const editingId = ref<Routine['id'] | null>(null)

  const summary = computed(() => calculateSummary(draft.exercises))
  const errors = computed(() => validateRoutine(draft))
  const isValid = computed(() => errors.value.length === 0)
  const exerciseIds = computed(() => draft.exercises.map((exercise) => exercise.exerciseId))

  function findExercise(exerciseId: Exercise['id']): RoutineExercise | undefined {
    return draft.exercises.find((exercise) => exercise.exerciseId === exerciseId)
  }

  function load(routine: Routine): void {
    editingId.value = routine.id
    // `program: undefined` primero: limpia la referencia de una rutina cargada antes.
    Object.assign(draft, { program: undefined }, cloneRoutineInput(routine))
  }

  function reset(): void {
    editingId.value = null
    Object.assign(draft, { program: undefined }, createEmptyRoutineInput())
  }

  /** Devuelve `false` si el ejercicio ya estaba en la rutina. */
  function addExercise(exercise: Exercise): boolean {
    if (exerciseIds.value.includes(exercise.id)) return false

    const set: ExerciseSet = { weightKg: exercise.defaultWeightKg, target: exercise.defaultTarget }
    draft.exercises.push({
      exerciseId: exercise.id,
      name: exercise.name,
      muscleGroup: exercise.muscleGroup,
      primaryMuscle: exercise.primaryMuscle,
      metric: exercise.metric,
      restSeconds: exercise.metric === 'time' ? 60 : 90,
      sets: Array.from({ length: DEFAULT_SETS_PER_EXERCISE }, () => ({ ...set })),
    })
    return true
  }

  function removeExercise(exerciseId: Exercise['id']): void {
    draft.exercises = draft.exercises.filter((exercise) => exercise.exerciseId !== exerciseId)
  }

  /** Añade una serie copiando la última, como en el diseño. */
  function addSet(exerciseId: Exercise['id']): boolean {
    const exercise = findExercise(exerciseId)
    if (!exercise || exercise.sets.length >= MAX_SETS_PER_EXERCISE) return false

    const last = exercise.sets.at(-1)
    exercise.sets.push(last ? { ...last } : { weightKg: 0, target: TARGET_LIMITS[exercise.metric].min })
    return true
  }

  /** Cada ejercicio conserva al menos una serie. */
  function removeSet(exerciseId: Exercise['id'], index: number): boolean {
    const exercise = findExercise(exerciseId)
    if (!exercise || exercise.sets.length <= 1 || exercise.sets[index] === undefined) return false

    exercise.sets.splice(index, 1)
    return true
  }

  function updateSet(exerciseId: Exercise['id'], index: number, patch: Partial<ExerciseSet>): void {
    const exercise = findExercise(exerciseId)
    const current = exercise?.sets[index]
    if (!exercise || !current) return

    exercise.sets[index] = sanitizeSet({ ...current, ...patch }, exercise.metric)
  }

  function cycleRest(exerciseId: Exercise['id']): void {
    const exercise = findExercise(exerciseId)
    if (exercise) exercise.restSeconds = nextRestOption(exercise.restSeconds)
  }

  /** Activa/desactiva una etiqueta manteniendo el orden del catálogo de etiquetas. */
  function toggleTag(tag: RoutineTag): void {
    const next = draft.tags.includes(tag)
      ? draft.tags.filter((item) => item !== tag)
      : [...draft.tags, tag]
    draft.tags = ROUTINE_TAGS.filter((item) => next.includes(item))
  }

  /** Copia plana (sin Proxy) lista para enviar al repositorio. */
  function toInput(): RoutineInput {
    return cloneRoutineInput(draft)
  }

  return {
    draft,
    editingId,
    summary,
    errors,
    isValid,
    exerciseIds,
    load,
    reset,
    addExercise,
    removeExercise,
    addSet,
    removeSet,
    updateSet,
    cycleRest,
    toggleTag,
    toInput,
  }
}
