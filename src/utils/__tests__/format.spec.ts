import { describe, expect, it } from 'vitest'
import type { ExerciseMetric, RoutineExercise } from '@/types/workout'
import { describeExercise, describeExerciseTargets } from '../format'

function exercise(
  primaryMuscle: string,
  sets: [weightKg: number, target: number][],
  metric: ExerciseMetric = 'reps',
  restSeconds = 90,
): Pick<RoutineExercise, 'primaryMuscle' | 'sets' | 'metric' | 'restSeconds'> {
  return { primaryMuscle, metric, restSeconds, sets: sets.map(([weightKg, target]) => ({ weightKg, target })) }
}

describe('subtítulos de las tarjetas de ejercicio (textos del diseño)', () => {
  it('plegada: carga y objetivo, con rangos y sin carga en peso corporal', () => {
    expect(describeExerciseTargets(exercise('Cuádriceps', [[16, 10], [16, 10], [16, 10]])))
      .toBe('Cuádriceps · 3 series · 16 kg · 10 reps')
    expect(describeExerciseTargets(exercise('Cuádriceps y glúteo', [[120, 12], [130, 12], [130, 10]])))
      .toBe('Cuádriceps y glúteo · 3 series · 120–130 kg · 10–12 reps')
    expect(describeExerciseTargets(exercise('Core', [[0, 45], [0, 45], [0, 45]], 'time')))
      .toBe('Core · 3 series · 45 s')
  })

  it('desplegada: series y descanso', () => {
    expect(describeExercise(exercise('Isquiosurales', [[65, 10], [70, 8], [70, 8], [72.5, 6]])))
      .toBe('Isquiosurales · 4 series · Descanso 90 s')
  })
})
