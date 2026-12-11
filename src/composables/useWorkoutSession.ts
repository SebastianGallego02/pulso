import { computed, getCurrentScope, onScopeDispose, ref, shallowRef } from 'vue'
import type { Routine, SessionExercise, WorkoutSessionInput } from '@/types/workout'

/**
 * Sesión de entrenamiento en curso: cronómetro y series completadas.
 * Es estado temporal de la pantalla; al finalizar devuelve los datos
 * para guardarlos en el historial.
 * `now` se inyecta para poder controlar el tiempo en los tests.
 */
export function useWorkoutSession(now: () => number = Date.now) {
  const activeRoutine = shallowRef<Routine | null>(null)
  const exercises = ref<SessionExercise[]>([])
  const startedAt = ref<number | null>(null)
  const elapsedSeconds = ref(0)
  let timerId: ReturnType<typeof setInterval> | undefined

  const totalSets = computed(() =>
    exercises.value.reduce((total, exercise) => total + exercise.sets.length, 0),
  )
  const doneSets = computed(() =>
    exercises.value.reduce(
      (total, exercise) => total + exercise.sets.filter((set) => set.completed).length,
      0,
    ),
  )
  const progress = computed(() =>
    totalSets.value === 0 ? 0 : Math.round((doneSets.value / totalSets.value) * 100),
  )
  const isComplete = computed(() => totalSets.value > 0 && doneSets.value === totalSets.value)

  function tick(): void {
    if (startedAt.value !== null) {
      elapsedSeconds.value = Math.floor((now() - startedAt.value) / 1000)
    }
  }

  function stopTimer(): void {
    if (timerId !== undefined) clearInterval(timerId)
    timerId = undefined
  }

  function start(routine: Routine): void {
    stopTimer()
    activeRoutine.value = routine
    exercises.value = routine.exercises.map((exercise) => ({
      exerciseId: exercise.exerciseId,
      name: exercise.name,
      muscleGroup: exercise.muscleGroup,
      metric: exercise.metric,
      restSeconds: exercise.restSeconds,
      sets: exercise.sets.map((set) => ({ ...set, completed: false })),
    }))
    startedAt.value = now()
    elapsedSeconds.value = 0
    timerId = setInterval(tick, 1000)
  }

  function toggleSet(exerciseIndex: number, setIndex: number): void {
    const set = exercises.value[exerciseIndex]?.sets[setIndex]
    if (set) set.completed = !set.completed
  }

  function isExerciseDone(exerciseIndex: number): boolean {
    const sets = exercises.value[exerciseIndex]?.sets
    return sets !== undefined && sets.length > 0 && sets.every((set) => set.completed)
  }

  /** Detiene el cronómetro y devuelve la sesión, o `null` si no hay ninguna serie hecha. */
  function finish(): WorkoutSessionInput | null {
    const routine = activeRoutine.value
    const start = startedAt.value
    if (!routine || start === null || doneSets.value === 0) return null

    tick()
    stopTimer()
    const finishedAt = now()
    return {
      routineId: routine.id,
      routineName: routine.name,
      tags: [...routine.tags],
      startedAt: new Date(start).toISOString(),
      finishedAt: new Date(finishedAt).toISOString(),
      durationSeconds: Math.max(1, Math.round((finishedAt - start) / 1000)),
      exercises: exercises.value.map((exercise) => ({
        ...exercise,
        sets: exercise.sets.map((set) => ({ ...set })),
      })),
    }
  }

  // Limpia el intervalo cuando se desmonta el componente que usa el composable.
  if (getCurrentScope()) onScopeDispose(stopTimer)

  return {
    activeRoutine,
    exercises,
    elapsedSeconds,
    totalSets,
    doneSets,
    progress,
    isComplete,
    start,
    toggleSet,
    isExerciseDone,
    finish,
  }
}
