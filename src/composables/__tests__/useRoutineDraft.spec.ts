import { describe, expect, it } from 'vitest'
import { useRoutineDraft } from '../useRoutineDraft'
import { EXERCISES } from '@/data/exercises'
import type { Exercise } from '@/types/workout'

function getExercise(id: string): Exercise {
  const exercise = EXERCISES.find((item) => item.id === id)
  if (!exercise) throw new Error(`Ejercicio no encontrado: ${id}`)
  return exercise
}

const RDL = 'romanian-deadlift'

describe('useRoutineDraft', () => {
  it('añade ejercicios con 3 series por defecto y evita duplicados', () => {
    const { draft, addExercise } = useRoutineDraft()

    expect(addExercise(getExercise(RDL))).toBe(true)
    expect(addExercise(getExercise(RDL))).toBe(false)

    expect(draft.exercises).toHaveLength(1)
    expect(draft.exercises[0]?.restSeconds).toBe(90)
    expect(draft.exercises[0]?.sets).toEqual([
      { weightKg: 65, target: 10 },
      { weightKg: 65, target: 10 },
      { weightKg: 65, target: 10 },
    ])
  })

  it('gestiona series: copia la última, conserva al menos una y sanea los valores', () => {
    const { draft, addExercise, addSet, removeSet, updateSet, cycleRest } = useRoutineDraft()
    addExercise(getExercise(RDL))
    const sets = () => draft.exercises[0]?.sets ?? []

    updateSet(RDL, 2, { weightKg: 72.5, target: 6 })
    addSet(RDL)
    expect(sets()[3]).toEqual({ weightKg: 72.5, target: 6 }) // copia de la última

    removeSet(RDL, 0)
    removeSet(RDL, 0)
    removeSet(RDL, 0)
    expect(removeSet(RDL, 0)).toBe(false) // nunca queda sin series
    expect(sets()).toHaveLength(1)

    updateSet(RDL, 0, { weightKg: -10, target: 0 })
    expect(sets()[0]).toEqual({ weightKg: 0, target: 1 }) // límites mínimos

    cycleRest(RDL) // 90 → 120
    cycleRest(RDL) // 120 → 60
    expect(draft.exercises[0]?.restSeconds).toBe(60)
  })

  it('calcula series, tiempo estimado y volumen (las series por tiempo no suman volumen)', () => {
    const { summary, addExercise, addSet, updateSet } = useRoutineDraft()
    addExercise(getExercise(RDL))
    updateSet(RDL, 1, { weightKg: 70, target: 8 })
    updateSet(RDL, 2, { weightKg: 70, target: 8 })
    addSet(RDL)
    updateSet(RDL, 3, { weightKg: 72.5, target: 6 })
    addExercise(getExercise('plank')) // 3 × 45 s, descanso 60 s

    // Volumen: 65·10 + 70·8 + 70·8 + 72.5·6 = 2205 kg
    // Tiempo: RDL (30+90) + 2·(24+90) + (18+90) = 456 s · plancha 3·(45+60) = 315 s
    // 771 s → 13 min (redondeo hacia arriba)
    expect(summary.value).toEqual({
      totalExercises: 2,
      totalSets: 7,
      estimatedMinutes: 13,
      volumeKg: 2205,
    })
  })

  it('carga una rutina existente como copia independiente', () => {
    const { draft, load, updateSet } = useRoutineDraft()
    const routine = {
      id: 'r1',
      name: 'Pierna',
      description: '',
      tags: ['Fuerza' as const],
      exercises: [
        {
          exerciseId: RDL,
          name: 'Peso muerto rumano',
          muscleGroup: 'Pierna' as const,
          primaryMuscle: 'Isquiosurales',
          metric: 'reps' as const,
          restSeconds: 90,
          sets: [{ weightKg: 60, target: 10 }],
        },
      ],
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    }

    load(routine)
    updateSet(RDL, 0, { weightKg: 80 })

    expect(draft.exercises[0]?.sets[0]?.weightKg).toBe(80)
    expect(routine.exercises[0]?.sets[0]?.weightKg).toBe(60) // el original no cambia
  })
})
