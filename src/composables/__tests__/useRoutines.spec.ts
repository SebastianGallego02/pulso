import { beforeEach, describe, expect, it } from 'vitest'
import { RoutineValidationError, useRoutines } from '../useRoutines'
import { ROUTINES_STORAGE_KEY } from '@/services/routineRepository'
import type { RoutineInput } from '@/types/workout'

function buildInput(overrides: Partial<RoutineInput> = {}): RoutineInput {
  return {
    name: '  Pierna y Core — Fuerza  ',
    description: 'Excéntrica controlada',
    tags: ['Pierna y Core', 'Fuerza'],
    exercises: [
      {
        exerciseId: 'romanian-deadlift',
        name: 'Peso muerto rumano',
        muscleGroup: 'Pierna',
        primaryMuscle: 'Isquiosurales',
        metric: 'reps',
        restSeconds: 90,
        sets: [{ weightKg: 65, target: 10 }],
      },
    ],
    ...overrides,
  }
}

describe('useRoutines', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('rechaza rutinas sin nombre o sin ejercicios y no guarda nada', async () => {
    const { routines, createRoutine } = useRoutines()

    await expect(createRoutine(buildInput({ name: '   ' }))).rejects.toBeInstanceOf(
      RoutineValidationError,
    )
    await expect(createRoutine(buildInput({ exercises: [] }))).rejects.toThrow(
      'Agrega al menos un ejercicio.',
    )

    expect(routines.value).toHaveLength(0)
    expect(localStorage.getItem(ROUTINES_STORAGE_KEY)).toBeNull()
  })

  it('persiste, actualiza y recupera una rutina desde localStorage', async () => {
    const writer = useRoutines()
    const created = await writer.createRoutine(buildInput())
    expect(created.name).toBe('Pierna y Core — Fuerza') // nombre recortado

    await writer.updateRoutine(created.id, buildInput({ name: 'Pierna — Volumen' }))

    const reader = useRoutines()
    await reader.loadRoutines()
    expect(reader.hasLoaded.value).toBe(true)
    expect(reader.routines.value).toHaveLength(1)
    expect(reader.getRoutine(created.id)).toMatchObject({
      name: 'Pierna — Volumen',
      tags: ['Pierna y Core', 'Fuerza'],
      exercises: [{ exerciseId: 'romanian-deadlift', sets: [{ weightKg: 65, target: 10 }] }],
    })
  })

  it('elimina una rutina', async () => {
    const { routines, createRoutine, deleteRoutine } = useRoutines()
    const created = await createRoutine(buildInput())

    await deleteRoutine(created.id)

    expect(routines.value).toHaveLength(0)
    const reader = useRoutines()
    await reader.loadRoutines()
    expect(reader.routines.value).toHaveLength(0)
  })
})
