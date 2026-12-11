import { describe, expect, it } from 'vitest'
import { EXERCISES } from '@/data/exercises'
import { PROGRAMS, getProgram } from '@/data/programs'
import type { Routine } from '@/types/workout'
import { buildProgramRoutines, isProgramAdded, orderRoutinesForList } from '../programs'
import { validateRoutine } from '../routineMetrics'

function routine(id: string, updatedAt: string, program?: Routine['program']): Routine {
  return {
    id,
    name: id,
    description: '',
    tags: [],
    exercises: [],
    createdAt: updatedAt,
    updatedAt,
    ...(program ? { program } : {}),
  }
}

describe('programas predefinidos', () => {
  it('incluye los splits clásicos y todos generan rutinas válidas con ejercicios del catálogo', () => {
    expect(PROGRAMS.map((program) => program.id)).toEqual([
      'full-body',
      'upper-lower',
      'ppl',
      'arnold-split',
    ])

    for (const program of PROGRAMS) {
      const routines = buildProgramRoutines(program, EXERCISES) // lanza si falta un ejercicio
      expect(routines).toHaveLength(program.days.length)
      for (const input of routines) expect(validateRoutine(input)).toEqual([])
    }
  })

  it('convierte cada día en una rutina con su referencia, series y descanso', () => {
    const ppl = getProgram('ppl')
    if (!ppl) throw new Error('Falta el programa PPL')

    const [push, pull, legs] = buildProgramRoutines(ppl, EXERCISES)

    expect([push?.name, pull?.name, legs?.name]).toEqual(['PPL — Empuje', 'PPL — Tirón', 'PPL — Pierna'])
    expect(legs?.program).toEqual({ id: 'ppl', day: 3 })
    expect(push?.exercises[0]).toMatchObject({
      exerciseId: 'bench-press',
      restSeconds: 120,
      sets: [
        { weightKg: 60, target: 8 },
        { weightKg: 60, target: 8 },
        { weightKg: 60, target: 8 },
        { weightKg: 60, target: 8 },
      ],
    })
    expect(push?.exercises.at(-1)?.restSeconds).toBe(60)
  })

  it('agrupa los días de un programa y respeta su orden en "Mis rutinas"', () => {
    const list = [
      routine('suelta-antigua', '2026-12-01T10:00:00.000Z'),
      routine('ppl-3', '2026-12-05T10:00:00.002Z', { id: 'ppl', day: 3 }),
      routine('ppl-1', '2026-12-05T10:00:00.000Z', { id: 'ppl', day: 1 }),
      routine('suelta-nueva', '2026-12-08T10:00:00.000Z'),
      routine('ppl-2', '2026-12-05T10:00:00.001Z', { id: 'ppl', day: 2 }),
    ]

    expect(orderRoutinesForList(list).map((item) => item.id)).toEqual([
      'suelta-nueva',
      'ppl-1',
      'ppl-2',
      'ppl-3',
      'suelta-antigua',
    ])
    expect(isProgramAdded('ppl', list)).toBe(true)
    expect(isProgramAdded('arnold-split', list)).toBe(false)
  })
})
