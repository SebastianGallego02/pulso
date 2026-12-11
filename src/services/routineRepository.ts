import type { Routine, RoutineExercise, RoutineInput } from '@/types/workout'
import { cloneRoutineInput } from '@/utils/routineMetrics'
import { createStorageCollection, isExerciseSetLike, isRecord } from './storageCollection'

/**
 * Contrato de persistencia (patrón Repository).
 * Los composables solo conocen esta interfaz: migrar a NestJS + MongoDB consiste en
 * crear `createHttpRoutineRepository()` con fetch contra
 * GET /routines · POST /routines · PUT /routines/:id · DELETE /routines/:id.
 */
export interface RoutineRepository {
  findAll(): Promise<Routine[]>
  create(input: RoutineInput): Promise<Routine>
  update(id: Routine['id'], input: RoutineInput): Promise<Routine>
  remove(id: Routine['id']): Promise<void>
}

/** v2: las series pasaron de ser un número a una lista con carga y objetivo. */
export const ROUTINES_STORAGE_KEY = 'workout-routine-builder:routines:v2'

function isRoutineExercise(value: unknown): value is RoutineExercise {
  return (
    isRecord(value) &&
    typeof value.exerciseId === 'string' &&
    typeof value.name === 'string' &&
    (value.metric === 'reps' || value.metric === 'time') &&
    typeof value.restSeconds === 'number' &&
    Array.isArray(value.sets) &&
    value.sets.every(isExerciseSetLike)
  )
}

function isRoutine(value: unknown): value is Routine {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.description === 'string' &&
    Array.isArray(value.tags) &&
    Array.isArray(value.exercises) &&
    value.exercises.every(isRoutineExercise) &&
    (value.program === undefined ||
      (isRecord(value.program) &&
        typeof value.program.id === 'string' &&
        typeof value.program.day === 'number')) &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  )
}

function normalizeInput(input: RoutineInput): RoutineInput {
  const copy = cloneRoutineInput(input)
  return { ...copy, name: copy.name.trim(), description: copy.description.trim() }
}

export function createLocalStorageRoutineRepository(
  storage: Storage = window.localStorage,
  key: string = ROUTINES_STORAGE_KEY,
): RoutineRepository {
  const collection = createStorageCollection(storage, key, isRoutine)

  return {
    async findAll() {
      return collection.readAll()
    },

    async create(input) {
      const now = new Date().toISOString()
      // El "servidor" asigna id y fechas, igual que haría la API.
      const routine: Routine = {
        id: crypto.randomUUID(),
        ...normalizeInput(input),
        createdAt: now,
        updatedAt: now,
      }
      collection.writeAll([...collection.readAll(), routine])
      return routine
    },

    async update(id, input) {
      const routines = collection.readAll()
      const existing = routines.find((routine) => routine.id === id)
      if (!existing) throw new Error(`Rutina no encontrada: ${id}`)

      const updated: Routine = {
        ...existing,
        ...normalizeInput(input),
        updatedAt: new Date().toISOString(),
      }
      collection.writeAll(routines.map((routine) => (routine.id === id ? updated : routine)))
      return updated
    },

    async remove(id) {
      collection.writeAll(collection.readAll().filter((routine) => routine.id !== id))
    },
  }
}
