/**
 * Modelo de dominio. Estos tipos son el contrato compartido entre la UI,
 * los composables y la capa de persistencia (hoy localStorage, mañana una API REST).
 */

/** Fuente única de verdad: el tipo se deriva del array, así nunca se desincronizan. */
export const MUSCLE_GROUPS = ['Pecho', 'Espalda', 'Pierna', 'Hombros', 'Brazos', 'Core'] as const
export type MuscleGroup = (typeof MUSCLE_GROUPS)[number]

/** Etiquetas de enfoque de una rutina (los chips del constructor y del historial). */
export const ROUTINE_TAGS = [
  'Empuje',
  'Tirón',
  'Pierna',
  'Pierna y Core',
  'Torso',
  'Cuerpo completo',
  'Fuerza',
  'Hipertrofia',
  'Resistencia',
] as const
export type RoutineTag = (typeof ROUTINE_TAGS)[number]

/** `reps`: series por repeticiones · `time`: series por segundos (p. ej. plancha). */
export type ExerciseMetric = 'reps' | 'time'

/** Ejercicio del catálogo (dato de referencia, solo lectura). */
export interface Exercise {
  id: string
  name: string
  muscleGroup: MuscleGroup
  /** Músculo principal, más específico que el grupo (p. ej. "Isquiosurales"). */
  primaryMuscle: string
  equipment: string
  metric: ExerciseMetric
  defaultWeightKg: number
  defaultTarget: number
  /** Ruta relativa a `public/` (ilustración .svg o foto). */
  image: string
}

/** Una serie planificada: carga y objetivo (repeticiones o segundos según `metric`). */
export interface ExerciseSet {
  weightKg: number
  target: number
}

/**
 * Ejercicio dentro de una rutina. Copia los datos del catálogo para que la rutina
 * se pueda leer aunque el catálogo cambie (equivale a un subdocumento de MongoDB).
 */
export interface RoutineExercise {
  exerciseId: Exercise['id']
  name: string
  muscleGroup: MuscleGroup
  primaryMuscle: string
  metric: ExerciseMetric
  sets: ExerciseSet[]
  restSeconds: number
}

export interface Routine {
  id: string
  name: string
  description: string
  tags: RoutineTag[]
  exercises: RoutineExercise[]
  /** Si la rutina se creó desde un programa (PPL, Upper/Lower…): cuál y qué día es. */
  program?: RoutineProgramRef
  /** Fechas ISO 8601: se serializan igual en localStorage que en el JSON de una API. */
  createdAt: string
  updatedAt: string
}

/** Lo que el usuario edita (equivale al CreateRoutineDto / UpdateRoutineDto en NestJS). */
export type RoutineInput = Pick<Routine, 'name' | 'description' | 'tags' | 'exercises' | 'program'>

export interface RoutineSummary {
  totalExercises: number
  totalSets: number
  estimatedMinutes: number
  /** Suma de carga × repeticiones (las series por tiempo no suman volumen). */
  volumeKg: number
}

// --- Programas predefinidos --------------------------------------------------

export type ProgramLevel = 'Principiante' | 'Intermedio' | 'Avanzado'

/** Ejercicio de una plantilla: la carga inicial sale del catálogo y el usuario la ajusta. */
export interface ProgramExercise {
  exerciseId: Exercise['id']
  sets: number
  /** Repeticiones, o segundos si el ejercicio es por tiempo. */
  target: number
  restSeconds?: number
}

export interface ProgramDay {
  name: string
  description: string
  tags: RoutineTag[]
  exercises: ProgramExercise[]
}

/** Split de entrenamiento: al añadirlo se crea una rutina por cada día. */
export interface Program {
  id: string
  name: string
  /** Prefijo corto para el nombre de las rutinas ("PPL — Empuje"). */
  shortName: string
  tagline: string
  description: string
  level: ProgramLevel
  frequency: string
  days: ProgramDay[]
}

export interface RoutineProgramRef {
  id: Program['id']
  /** Día del programa, empezando en 1. */
  day: number
}

// --- Historial ---------------------------------------------------------------

export interface SessionSet extends ExerciseSet {
  completed: boolean
}

export interface SessionExercise {
  exerciseId: Exercise['id']
  name: string
  muscleGroup: MuscleGroup
  metric: ExerciseMetric
  restSeconds: number
  sets: SessionSet[]
}

/** Entrenamiento terminado. Guarda una copia de la rutina tal como se hizo ese día. */
export interface WorkoutSession {
  id: string
  routineId: Routine['id']
  routineName: string
  tags: RoutineTag[]
  startedAt: string
  finishedAt: string
  durationSeconds: number
  exercises: SessionExercise[]
}

export type WorkoutSessionInput = Omit<WorkoutSession, 'id'>
