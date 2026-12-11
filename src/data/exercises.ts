import type { Exercise, MuscleGroup } from '@/types/workout'

/** Una entrada puede fijar su propia `image` (p. ej. una foto .webp); si no, usa la ilustración. */
type CatalogEntry = Omit<Exercise, 'image'> & { image?: string }

/** Catálogo inicial (mock). En el futuro vendría de `GET /exercises`. */
const CATALOG: CatalogEntry[] = [
  { id: 'bench-press', name: 'Press de banca', muscleGroup: 'Pecho', primaryMuscle: 'Pectoral', equipment: 'Barra', metric: 'reps', defaultWeightKg: 60, defaultTarget: 10 },
  { id: 'incline-dumbbell-press', name: 'Press inclinado', muscleGroup: 'Pecho', primaryMuscle: 'Pectoral superior', equipment: 'Mancuernas', metric: 'reps', defaultWeightKg: 22, defaultTarget: 10 },
  { id: 'push-up', name: 'Flexiones', muscleGroup: 'Pecho', primaryMuscle: 'Pectoral', equipment: 'Peso corporal', metric: 'reps', defaultWeightKg: 0, defaultTarget: 15 },
  { id: 'pull-up', name: 'Dominadas', muscleGroup: 'Espalda', primaryMuscle: 'Dorsal', equipment: 'Barra fija', metric: 'reps', defaultWeightKg: 0, defaultTarget: 8 },
  { id: 'barbell-row', name: 'Remo con barra', muscleGroup: 'Espalda', primaryMuscle: 'Dorsal y trapecio', equipment: 'Barra', metric: 'reps', defaultWeightKg: 50, defaultTarget: 10 },
  { id: 'back-squat', name: 'Sentadilla trasera', muscleGroup: 'Pierna', primaryMuscle: 'Cuádriceps', equipment: 'Barra', metric: 'reps', defaultWeightKg: 80, defaultTarget: 8 },
  { id: 'romanian-deadlift', name: 'Peso muerto rumano', muscleGroup: 'Pierna', primaryMuscle: 'Isquiosurales', equipment: 'Barra', metric: 'reps', defaultWeightKg: 65, defaultTarget: 10 },
  { id: 'bulgarian-split-squat', name: 'Zancadas búlgaras', muscleGroup: 'Pierna', primaryMuscle: 'Cuádriceps', equipment: 'Mancuernas', metric: 'reps', defaultWeightKg: 16, defaultTarget: 10 },
  { id: 'incline-leg-press', name: 'Prensa inclinada', muscleGroup: 'Pierna', primaryMuscle: 'Cuádriceps y glúteo', equipment: 'Máquina', metric: 'reps', defaultWeightKg: 120, defaultTarget: 12 },
  { id: 'hip-thrust', name: 'Hip thrust con barra', muscleGroup: 'Pierna', primaryMuscle: 'Glúteo', equipment: 'Barra', metric: 'reps', defaultWeightKg: 80, defaultTarget: 10 },
  { id: 'lying-leg-curl', name: 'Curl femoral tumbado', muscleGroup: 'Pierna', primaryMuscle: 'Isquiosurales', equipment: 'Máquina', metric: 'reps', defaultWeightKg: 45, defaultTarget: 12 },
  { id: 'calf-raise', name: 'Elevación de talones', muscleGroup: 'Pierna', primaryMuscle: 'Gemelos', equipment: 'Máquina', metric: 'reps', defaultWeightKg: 50, defaultTarget: 15 },
  { id: 'overhead-press', name: 'Press militar', muscleGroup: 'Hombros', primaryMuscle: 'Deltoides', equipment: 'Barra', metric: 'reps', defaultWeightKg: 40, defaultTarget: 8 },
  { id: 'lateral-raise', name: 'Elevaciones laterales', muscleGroup: 'Hombros', primaryMuscle: 'Deltoides lateral', equipment: 'Mancuernas', metric: 'reps', defaultWeightKg: 8, defaultTarget: 15 },
  { id: 'biceps-curl', name: 'Curl de bíceps', muscleGroup: 'Brazos', primaryMuscle: 'Bíceps', equipment: 'Mancuernas', metric: 'reps', defaultWeightKg: 12, defaultTarget: 12 },
  { id: 'triceps-dip', name: 'Fondos de tríceps', muscleGroup: 'Brazos', primaryMuscle: 'Tríceps', equipment: 'Paralelas', metric: 'reps', defaultWeightKg: 0, defaultTarget: 12 },
  { id: 'plank', name: 'Plancha abdominal', muscleGroup: 'Core', primaryMuscle: 'Core', equipment: 'Peso corporal', metric: 'time', defaultWeightKg: 0, defaultTarget: 45 },
  { id: 'hanging-leg-raise', name: 'Elevación de piernas colgado', muscleGroup: 'Core', primaryMuscle: 'Abdomen inferior', equipment: 'Barra fija', metric: 'reps', defaultWeightKg: 0, defaultTarget: 12 },
]

/**
 * Ilustraciones generadas por `scripts/generate-exercise-illustrations.mjs`
 * en `public/images/exercises/<id>.svg`.
 */
export const EXERCISES: Exercise[] = CATALOG.map((entry) => ({
  ...entry,
  image: entry.image ?? `images/exercises/${entry.id}.svg`,
}))

const IMAGES_BY_ID = new Map(EXERCISES.map((exercise) => [exercise.id, exercise.image]))

/**
 * Las rutinas y sesiones guardan solo el `exerciseId`: la imagen se resuelve con
 * el catálogo actual, así cambiar una foto actualiza también el historial.
 */
export function getExerciseImage(exerciseId: string): string | undefined {
  return IMAGES_BY_ID.get(exerciseId)
}

/**
 * Respaldo si una imagen no carga: color de Vuetify + icono MDI por grupo muscular.
 * `Record<MuscleGroup, …>` obliga a TypeScript a cubrir todos los grupos.
 */
export const MUSCLE_GROUP_STYLES: Record<MuscleGroup, { color: string; icon: string }> = {
  Pecho: { color: 'deep-purple', icon: 'mdi-weight-lifter' },
  Espalda: { color: 'indigo', icon: 'mdi-rowing' },
  Pierna: { color: 'teal', icon: 'mdi-run-fast' },
  Hombros: { color: 'orange-darken-2', icon: 'mdi-human-handsup' },
  Brazos: { color: 'pink', icon: 'mdi-arm-flex' },
  Core: { color: 'blue-grey', icon: 'mdi-meditation' },
}
