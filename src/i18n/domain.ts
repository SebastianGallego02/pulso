import type { Exercise, MuscleGroup, Program, ProgramLevel, RoutineTag } from '@/types/workout'
import { EXERCISES } from '@/data/exercises'
import {
  EQUIPMENT_EN,
  EXERCISES_EN,
  MUSCLE_GROUPS_EN,
  PROGRAM_LEVELS_EN,
  PROGRAMS_EN,
  ROUTINE_TAGS_EN,
} from './catalog.en'
import { currentLocale } from './index'

/**
 * Textos de los datos del dominio en el idioma activo.
 * Grupos y etiquetas se guardan en español (son identificadores estables);
 * aquí solo se traducen para mostrarlos. Leer `currentLocale()` hace que las
 * plantillas y computeds que usan estas funciones se actualicen al cambiar de idioma.
 */
const isEnglish = (): boolean => currentLocale() === 'en'
const CATALOG_BY_ID = new Map(EXERCISES.map((exercise) => [exercise.id, exercise]))

export function muscleGroupLabel(group: MuscleGroup): string {
  return isEnglish() ? MUSCLE_GROUPS_EN[group] : group
}

export function tagLabel(tag: RoutineTag): string {
  return isEnglish() ? ROUTINE_TAGS_EN[tag] : tag
}

export function levelLabel(level: ProgramLevel): string {
  return isEnglish() ? PROGRAM_LEVELS_EN[level] : level
}

export function equipmentLabel(equipment: string): string {
  return isEnglish() ? (EQUIPMENT_EN[equipment] ?? equipment) : equipment
}

/**
 * Nombre de un ejercicio. Las rutinas guardan una copia del nombre, pero si el
 * ejercicio es del catálogo se muestra siempre en el idioma activo; la copia
 * solo se usa para ejercicios que ya no existen en el catálogo.
 */
export function exerciseName(exerciseId: string, storedName: string): string {
  if (isEnglish()) return EXERCISES_EN[exerciseId]?.name ?? storedName
  return CATALOG_BY_ID.get(exerciseId)?.name ?? storedName
}

export function exerciseMuscle(exerciseId: string, storedMuscle: string): string {
  if (isEnglish()) return EXERCISES_EN[exerciseId]?.primaryMuscle ?? storedMuscle
  return CATALOG_BY_ID.get(exerciseId)?.primaryMuscle ?? storedMuscle
}

/** Ejercicio del catálogo con sus textos en el idioma activo (para guardar copias traducidas). */
export function localizeExercise(exercise: Exercise): Exercise {
  if (!isEnglish()) return exercise
  return {
    ...exercise,
    name: exerciseName(exercise.id, exercise.name),
    primaryMuscle: exerciseMuscle(exercise.id, exercise.primaryMuscle),
    equipment: equipmentLabel(exercise.equipment),
  }
}

export function localizedCatalog(): Exercise[] {
  return EXERCISES.map(localizeExercise)
}

/** Programa con nombre, descripciones y días en el idioma activo (las etiquetas siguen siendo ids). */
export function localizeProgram(program: Program): Program {
  const text = isEnglish() ? PROGRAMS_EN[program.id] : undefined
  if (!text) return program
  return {
    ...program,
    name: text.name,
    shortName: text.shortName,
    tagline: text.tagline,
    description: text.description,
    frequency: text.frequency,
    days: program.days.map((day, index) => ({
      ...day,
      name: text.days[index]?.name ?? day.name,
      description: text.days[index]?.description ?? day.description,
    })),
  }
}
