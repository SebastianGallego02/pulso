import type { SessionExercise, WorkoutSession, WorkoutSessionInput } from '@/types/workout'
import { createStorageCollection, isExerciseSetLike, isRecord } from './storageCollection'

/** Historial de entrenamientos. Equivalente REST: GET /sessions · POST /sessions. */
export interface SessionRepository {
  findAll(): Promise<WorkoutSession[]>
  create(input: WorkoutSessionInput): Promise<WorkoutSession>
}

export const SESSIONS_STORAGE_KEY = 'workout-routine-builder:sessions:v1'

function isSessionExercise(value: unknown): value is SessionExercise {
  return (
    isRecord(value) &&
    typeof value.exerciseId === 'string' &&
    typeof value.name === 'string' &&
    (value.metric === 'reps' || value.metric === 'time') &&
    Array.isArray(value.sets) &&
    value.sets.every((set) => isExerciseSetLike(set) && isRecord(set) && typeof set.completed === 'boolean')
  )
}

function isSession(value: unknown): value is WorkoutSession {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.routineId === 'string' &&
    typeof value.routineName === 'string' &&
    Array.isArray(value.tags) &&
    typeof value.startedAt === 'string' &&
    typeof value.finishedAt === 'string' &&
    typeof value.durationSeconds === 'number' &&
    Array.isArray(value.exercises) &&
    value.exercises.every(isSessionExercise)
  )
}

export function createLocalStorageSessionRepository(
  storage: Storage = window.localStorage,
  key: string = SESSIONS_STORAGE_KEY,
): SessionRepository {
  const collection = createStorageCollection(storage, key, isSession)

  return {
    async findAll() {
      return collection.readAll()
    },

    async create(input) {
      const session: WorkoutSession = {
        ...input,
        id: crypto.randomUUID(),
        tags: [...input.tags],
        exercises: input.exercises.map((exercise) => ({
          ...exercise,
          sets: exercise.sets.map((set) => ({ ...set })),
        })),
      }
      collection.writeAll([...collection.readAll(), session])
      return session
    },
  }
}
