import type { SessionExercise, WorkoutSession } from '@/types/workout'
import { setVolumeKg } from './routineMetrics'
import { addDays, daysBetween, isSameDay, startOfWeek } from './date'

/** Cálculos del historial: funciones puras sobre la lista de sesiones. */

export const WEEKLY_SESSION_GOAL = 4
/** Claves de `weekdays` en los textos de i18n, de lunes a domingo. */
export const WEEKDAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const
export type WeekdayKey = (typeof WEEKDAY_KEYS)[number]

export interface WeekDay {
  key: WeekdayKey
  dayOfMonth: number
  trained: boolean
  isToday: boolean
}

export interface WeeklyStats {
  days: WeekDay[]
  sessionCount: number
  durationSeconds: number
  volumeKg: number
}

/** Volumen real: solo cuentan las series marcadas como completadas. */
export function sessionVolumeKg(session: WorkoutSession): number {
  return session.exercises.reduce(
    (total, exercise) =>
      total +
      exercise.sets.reduce(
        (sum, set) => (set.completed ? sum + setVolumeKg(set, exercise.metric) : sum),
        0,
      ),
    0,
  )
}

export function completedSetCount(session: WorkoutSession): number {
  return session.exercises.reduce(
    (total, exercise) => total + exercise.sets.filter((set) => set.completed).length,
    0,
  )
}

export function getWeeklyStats(sessions: readonly WorkoutSession[], now: Date = new Date()): WeeklyStats {
  const weekStart = startOfWeek(now)
  const thisWeek = sessions.filter((session) => {
    const offset = daysBetween(weekStart, new Date(session.startedAt))
    return offset >= 0 && offset < 7
  })

  const days = WEEKDAY_KEYS.map((key, index): WeekDay => {
    const date = addDays(weekStart, index)
    return {
      key,
      dayOfMonth: date.getDate(),
      trained: thisWeek.some((session) => isSameDay(new Date(session.startedAt), date)),
      isToday: isSameDay(date, now),
    }
  })

  return {
    days,
    sessionCount: thisWeek.length,
    durationSeconds: thisWeek.reduce((total, session) => total + session.durationSeconds, 0),
    volumeKg: thisWeek.reduce((total, session) => total + sessionVolumeKg(session), 0),
  }
}

function bestCompletedWeight(exercise: SessionExercise): number {
  return exercise.sets.reduce((best, set) => (set.completed ? Math.max(best, set.weightKg) : best), 0)
}

/**
 * Récords personales (PR) de una sesión: ejercicios en los que se levantó más carga
 * que en cualquier sesión anterior. La primera vez que se hace un ejercicio no cuenta.
 */
export function countPersonalRecords(
  session: WorkoutSession,
  allSessions: readonly WorkoutSession[],
): number {
  const previous = allSessions.filter(
    (other) => other.id !== session.id && other.finishedAt < session.finishedAt,
  )

  let records = 0
  for (const exercise of session.exercises) {
    if (exercise.metric !== 'reps') continue
    const best = bestCompletedWeight(exercise)
    if (best <= 0) continue

    const previousBests = previous.flatMap((other) =>
      other.exercises
        .filter((item) => item.exerciseId === exercise.exerciseId)
        .map(bestCompletedWeight),
    )
    if (previousBests.length > 0 && best > Math.max(...previousBests)) records += 1
  }
  return records
}

export function findLastSession(
  sessions: readonly WorkoutSession[],
  routineId: string,
): WorkoutSession | undefined {
  let last: WorkoutSession | undefined
  for (const session of sessions) {
    if (session.routineId !== routineId) continue
    if (!last || session.finishedAt > last.finishedAt) last = session
  }
  return last
}
