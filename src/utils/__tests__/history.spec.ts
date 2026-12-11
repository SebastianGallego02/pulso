import { describe, expect, it } from 'vitest'
import type { SessionExercise, WorkoutSession } from '@/types/workout'
import { countPersonalRecords, getWeeklyStats, sessionVolumeKg } from '../history'
import { summarizeSets } from '../routineMetrics'

type SetTuple = [weightKg: number, target: number, completed: boolean]

function rdl(sets: SetTuple[]): SessionExercise {
  return {
    exerciseId: 'romanian-deadlift',
    name: 'Peso muerto rumano',
    muscleGroup: 'Pierna',
    metric: 'reps',
    restSeconds: 90,
    sets: sets.map(([weightKg, target, completed]) => ({ weightKg, target, completed })),
  }
}

function session(id: string, startedAt: Date, exercises: SessionExercise[]): WorkoutSession {
  const durationSeconds = 45 * 60
  return {
    id,
    routineId: 'r1',
    routineName: 'Pierna y Core — Fuerza',
    tags: ['Pierna y Core'],
    startedAt: startedAt.toISOString(),
    finishedAt: new Date(startedAt.getTime() + durationSeconds * 1000).toISOString(),
    durationSeconds,
    exercises,
  }
}

// Jueves 10 de diciembre de 2026 (hora local).
const NOW = new Date(2026, 11, 10, 20, 0)

describe('historial', () => {
  it('resume la semana actual de lunes a domingo', () => {
    const sessions = [
      session('last-week', new Date(2026, 11, 4, 8, 0), [rdl([[60, 10, true]])]),
      session('mon', new Date(2026, 11, 7, 7, 50), [rdl([[65, 10, true]])]),
      session('wed', new Date(2026, 11, 9, 18, 40), [rdl([[65, 10, true]])]),
      session('thu', new Date(2026, 11, 10, 8, 15), [rdl([[70, 8, true], [70, 8, false]])]),
    ]

    const stats = getWeeklyStats(sessions, NOW)

    expect(stats.sessionCount).toBe(3)
    expect(stats.durationSeconds).toBe(3 * 45 * 60)
    expect(stats.volumeKg).toBe(650 + 650 + 560) // la serie no completada no cuenta
    expect(stats.days.map((day) => day.trained)).toEqual([true, false, true, true, false, false, false])
    expect(stats.days[0]?.dayOfMonth).toBe(7)
    expect(stats.days.findIndex((day) => day.isToday)).toBe(3) // jueves
  })

  it('cuenta un PR cuando se supera la mejor carga completada de sesiones anteriores', () => {
    const first = session('a', new Date(2026, 11, 7, 8), [rdl([[65, 10, true]])])
    const second = session('b', new Date(2026, 11, 10, 8), [
      rdl([[70, 8, true], [100, 1, false]]), // la serie de 100 kg no se completó
    ])
    const all = [first, second]

    expect(countPersonalRecords(first, all)).toBe(0) // primera vez: no es récord
    expect(countPersonalRecords(second, all)).toBe(1)
    expect(sessionVolumeKg(second)).toBe(560)
  })

  it('agrupa las series solo cuando todas son iguales', () => {
    expect(summarizeSets([
      { weightKg: 16, target: 10 },
      { weightKg: 16, target: 10 },
      { weightKg: 16, target: 10 },
    ])).toEqual([{ label: 'S1–S3', weightKg: 16, target: 10 }])

    expect(summarizeSets([
      { weightKg: 120, target: 12 },
      { weightKg: 130, target: 12 },
    ]).map((row) => row.label)).toEqual(['S1', 'S2'])
  })
})
