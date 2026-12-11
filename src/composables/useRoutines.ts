import { computed, ref } from 'vue'
import type { Routine, RoutineInput } from '@/types/workout'
import {
  createLocalStorageRoutineRepository,
  type RoutineRepository,
} from '@/services/routineRepository'
import { validateRoutine } from '@/utils/routineMetrics'

export class RoutineValidationError extends Error {
  readonly errors: string[]

  constructor(errors: string[]) {
    super(errors.join(' '))
    this.name = 'RoutineValidationError'
    this.errors = errors
  }
}

/**
 * Colección de rutinas guardadas y su CRUD.
 * El repositorio se inyecta: localStorage en producción y la API de NestJS en el futuro.
 * La validación se repite aquí (además de en el formulario) para que ningún
 * llamador pueda guardar una rutina inválida.
 */
export function useRoutines(
  repository: RoutineRepository = createLocalStorageRoutineRepository(),
) {
  const routines = ref<Routine[]>([])
  const isLoading = ref(false)
  const hasLoaded = ref(false)

  const sortedRoutines = computed(() =>
    [...routines.value].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
  )

  function getRoutine(id: Routine['id']): Routine | undefined {
    return routines.value.find((routine) => routine.id === id)
  }

  function assertValid(input: RoutineInput): void {
    const errors = validateRoutine(input)
    if (errors.length > 0) throw new RoutineValidationError(errors)
  }

  async function loadRoutines(): Promise<void> {
    isLoading.value = true
    try {
      routines.value = await repository.findAll()
      hasLoaded.value = true
    } finally {
      isLoading.value = false
    }
  }

  async function createRoutine(input: RoutineInput): Promise<Routine> {
    assertValid(input)
    const created = await repository.create(input)
    routines.value = [...routines.value, created]
    return created
  }

  /** Crea varias rutinas en orden (p. ej. todos los días de un programa). */
  async function createRoutines(inputs: readonly RoutineInput[]): Promise<Routine[]> {
    inputs.forEach(assertValid) // valida todas antes de guardar ninguna
    const created: Routine[] = []
    for (const input of inputs) created.push(await createRoutine(input))
    return created
  }

  async function updateRoutine(id: Routine['id'], input: RoutineInput): Promise<Routine> {
    assertValid(input)
    const updated = await repository.update(id, input)
    routines.value = routines.value.map((routine) => (routine.id === id ? updated : routine))
    return updated
  }

  async function deleteRoutine(id: Routine['id']): Promise<void> {
    await repository.remove(id)
    routines.value = routines.value.filter((routine) => routine.id !== id)
  }

  return {
    routines,
    sortedRoutines,
    isLoading,
    hasLoaded,
    getRoutine,
    loadRoutines,
    createRoutine,
    createRoutines,
    updateRoutine,
    deleteRoutine,
  }
}
