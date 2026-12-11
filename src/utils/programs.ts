import type { Exercise, Program, Routine, RoutineExercise, RoutineInput } from '@/types/workout'

/** Lógica pura de los programas predefinidos. El catálogo se recibe por parámetro. */

const DEFAULT_REST_SECONDS = { reps: 90, time: 60 } as const

/** Convierte cada día del programa en una rutina lista para guardar. */
export function buildProgramRoutines(
  program: Program,
  catalog: readonly Exercise[],
): RoutineInput[] {
  const byId = new Map(catalog.map((exercise) => [exercise.id, exercise]))

  return program.days.map((day, index) => ({
    name: `${program.shortName} — ${day.name}`,
    description: day.description,
    tags: [...day.tags],
    program: { id: program.id, day: index + 1 },
    exercises: day.exercises.map((item): RoutineExercise => {
      const exercise = byId.get(item.exerciseId)
      if (!exercise) {
        throw new Error(`El programa "${program.id}" usa un ejercicio desconocido: ${item.exerciseId}`)
      }
      return {
        exerciseId: exercise.id,
        name: exercise.name,
        muscleGroup: exercise.muscleGroup,
        primaryMuscle: exercise.primaryMuscle,
        metric: exercise.metric,
        restSeconds: item.restSeconds ?? DEFAULT_REST_SECONDS[exercise.metric],
        sets: Array.from({ length: item.sets }, () => ({
          weightKg: exercise.defaultWeightKg,
          target: item.target,
        })),
      }
    }),
  }))
}

export function isProgramAdded(programId: Program['id'], routines: readonly Routine[]): boolean {
  return routines.some((routine) => routine.program?.id === programId)
}

/** Ejercicios distintos del programa, en orden de aparición (para el collage de la tarjeta). */
export function programExerciseIds(program: Program): string[] {
  return [...new Set(program.days.flatMap((day) => day.exercises.map((item) => item.exerciseId)))]
}

/**
 * Orden de "Mis rutinas": la más reciente primero, pero los días de un mismo programa
 * se muestran juntos y en orden (Día 1, 2, 3), en la posición del más reciente.
 */
export function orderRoutinesForList(routines: readonly Routine[]): Routine[] {
  const sorted = [...routines].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  const result: Routine[] = []
  const placedPrograms = new Set<string>()

  for (const routine of sorted) {
    const programId = routine.program?.id
    if (programId === undefined) {
      result.push(routine)
      continue
    }
    if (placedPrograms.has(programId)) continue
    placedPrograms.add(programId)
    result.push(
      ...sorted
        .filter((item) => item.program?.id === programId)
        .sort((a, b) => (a.program?.day ?? 0) - (b.program?.day ?? 0)),
    )
  }
  return result
}
