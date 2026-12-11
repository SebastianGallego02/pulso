import type { MuscleGroup, ProgramLevel, RoutineTag } from '@/types/workout'

/**
 * Traducción al inglés de los datos del dominio (catálogo, etiquetas y programas).
 * El español vive en `src/data/` y es la fuente; aquí solo va el inglés, indexado por id.
 * Los `Record<…>` con tipos de unión obligan a traducir todos los valores.
 */
export const MUSCLE_GROUPS_EN: Record<MuscleGroup, string> = {
  Pecho: 'Chest',
  Espalda: 'Back',
  Pierna: 'Legs',
  Hombros: 'Shoulders',
  Brazos: 'Arms',
  Core: 'Core',
}

export const ROUTINE_TAGS_EN: Record<RoutineTag, string> = {
  Empuje: 'Push',
  Tirón: 'Pull',
  Pierna: 'Legs',
  'Pierna y Core': 'Legs & Core',
  Torso: 'Upper body',
  'Cuerpo completo': 'Full body',
  Fuerza: 'Strength',
  Hipertrofia: 'Hypertrophy',
  Resistencia: 'Endurance',
}

export const PROGRAM_LEVELS_EN: Record<ProgramLevel, string> = {
  Principiante: 'Beginner',
  Intermedio: 'Intermediate',
  Avanzado: 'Advanced',
}

export const EQUIPMENT_EN: Record<string, string> = {
  Barra: 'Barbell',
  Mancuernas: 'Dumbbells',
  'Peso corporal': 'Bodyweight',
  'Barra fija': 'Pull-up bar',
  Máquina: 'Machine',
  Paralelas: 'Parallel bars',
}

export interface ExerciseTextEn {
  name: string
  primaryMuscle: string
}

export const EXERCISES_EN: Record<string, ExerciseTextEn> = {
  'bench-press': { name: 'Bench press', primaryMuscle: 'Chest' },
  'incline-dumbbell-press': { name: 'Incline dumbbell press', primaryMuscle: 'Upper chest' },
  'push-up': { name: 'Push-ups', primaryMuscle: 'Chest' },
  'pull-up': { name: 'Pull-ups', primaryMuscle: 'Lats' },
  'barbell-row': { name: 'Barbell row', primaryMuscle: 'Lats & traps' },
  'back-squat': { name: 'Back squat', primaryMuscle: 'Quads' },
  'romanian-deadlift': { name: 'Romanian deadlift', primaryMuscle: 'Hamstrings' },
  'bulgarian-split-squat': { name: 'Bulgarian split squat', primaryMuscle: 'Quads' },
  'incline-leg-press': { name: 'Incline leg press', primaryMuscle: 'Quads & glutes' },
  'hip-thrust': { name: 'Barbell hip thrust', primaryMuscle: 'Glutes' },
  'lying-leg-curl': { name: 'Lying leg curl', primaryMuscle: 'Hamstrings' },
  'calf-raise': { name: 'Calf raise', primaryMuscle: 'Calves' },
  'overhead-press': { name: 'Overhead press', primaryMuscle: 'Deltoids' },
  'lateral-raise': { name: 'Lateral raises', primaryMuscle: 'Side delts' },
  'biceps-curl': { name: 'Biceps curl', primaryMuscle: 'Biceps' },
  'triceps-dip': { name: 'Triceps dips', primaryMuscle: 'Triceps' },
  plank: { name: 'Plank', primaryMuscle: 'Core' },
  'hanging-leg-raise': { name: 'Hanging leg raise', primaryMuscle: 'Lower abs' },
}

export interface ProgramTextEn {
  name: string
  shortName: string
  tagline: string
  description: string
  frequency: string
  /** Mismo orden que `days` en `src/data/programs.ts`. */
  days: { name: string; description: string }[]
}

export const PROGRAMS_EN: Record<string, ProgramTextEn> = {
  'full-body': {
    name: 'Full Body',
    shortName: 'Full Body',
    tagline: 'Your whole body every session',
    description:
      'Ideal for getting started: the core lifts every session with a rest day in between. Alternate sessions A and B.',
    frequency: '3 days/week',
    days: [
      { name: 'Session A', description: 'Squat, press and row: the three basic patterns in one session.' },
      { name: 'Session B', description: 'Hip hinge, vertical press and pulling.' },
    ],
  },
  'upper-lower': {
    name: 'Upper / Lower',
    shortName: 'Upper/Lower',
    tagline: 'Alternating upper and lower body',
    description:
      'Alternates upper and lower body to train every muscle group twice a week with good recovery.',
    frequency: '4 days/week',
    days: [
      { name: 'Upper', description: 'Horizontal and vertical pushing and pulling, finishing with arms.' },
      { name: 'Lower', description: 'Heavy squats, hip hinge and leg and core accessories.' },
    ],
  },
  ppl: {
    name: 'Push Pull Legs',
    shortName: 'PPL',
    tagline: 'Push, pull and legs',
    description:
      'Splits training by movement pattern. Run it once a week (3 days) or twice (6 days) for more volume.',
    frequency: '3 or 6 days/week',
    days: [
      { name: 'Push', description: 'Chest, shoulders and triceps.' },
      { name: 'Pull', description: 'Back and biceps, with core at the end.' },
      { name: 'Legs', description: 'Quads, hamstrings, glutes and calves.' },
    ],
  },
  'arnold-split': {
    name: 'Arnold Split',
    shortName: 'Arnold',
    tagline: 'Chest & back · Shoulders & arms · Legs',
    description:
      'The classic 70s split: high volume and opposing muscles in the same session. Repeated twice a week.',
    frequency: '6 days/week',
    days: [
      { name: 'Chest & back', description: 'Push and pull supersets for chest and back.' },
      { name: 'Shoulders & arms', description: 'High-volume delts, biceps and triceps.' },
      { name: 'Legs & core', description: 'Full legs and abs.' },
    ],
  },
}
