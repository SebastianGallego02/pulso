import type { Program } from '@/types/workout'

/**
 * Programas predefinidos (splits clásicos), ordenados de menor a mayor exigencia.
 * Solo usan ejercicios del catálogo: un test comprueba que todos existen.
 * Las cargas iniciales salen del catálogo; el usuario las ajusta a su nivel.
 */
export const PROGRAMS: Program[] = [
  {
    id: 'full-body',
    name: 'Full Body',
    shortName: 'Full Body',
    tagline: 'Todo el cuerpo en cada sesión',
    description:
      'Ideal para empezar: los ejercicios básicos en cada sesión y un día de descanso entre medias. Alterna la sesión A y la B.',
    level: 'Principiante',
    frequency: '3 días/semana',
    days: [
      {
        name: 'Sesión A',
        description: 'Sentadilla, press y remo: los tres patrones básicos en una sesión.',
        tags: ['Cuerpo completo', 'Fuerza'],
        exercises: [
          { exerciseId: 'back-squat', sets: 3, target: 8, restSeconds: 120 },
          { exerciseId: 'bench-press', sets: 3, target: 8, restSeconds: 120 },
          { exerciseId: 'barbell-row', sets: 3, target: 10 },
          { exerciseId: 'plank', sets: 3, target: 45, restSeconds: 60 },
        ],
      },
      {
        name: 'Sesión B',
        description: 'Bisagra de cadera, press vertical y tracción.',
        tags: ['Cuerpo completo', 'Fuerza'],
        exercises: [
          { exerciseId: 'romanian-deadlift', sets: 3, target: 10, restSeconds: 120 },
          { exerciseId: 'overhead-press', sets: 3, target: 8 },
          { exerciseId: 'pull-up', sets: 3, target: 6 },
          { exerciseId: 'hip-thrust', sets: 3, target: 10 },
          { exerciseId: 'hanging-leg-raise', sets: 3, target: 10, restSeconds: 60 },
        ],
      },
    ],
  },
  {
    id: 'upper-lower',
    name: 'Upper / Lower',
    shortName: 'Upper/Lower',
    tagline: 'Torso y pierna alternos',
    description:
      'Alterna torso y pierna para entrenar cada grupo muscular dos veces por semana con buena recuperación.',
    level: 'Principiante',
    frequency: '4 días/semana',
    days: [
      {
        name: 'Torso',
        description: 'Empuje y tracción horizontales y verticales, con trabajo de brazos al final.',
        tags: ['Torso', 'Fuerza'],
        exercises: [
          { exerciseId: 'bench-press', sets: 4, target: 6, restSeconds: 120 },
          { exerciseId: 'barbell-row', sets: 4, target: 8 },
          { exerciseId: 'overhead-press', sets: 3, target: 10 },
          { exerciseId: 'pull-up', sets: 3, target: 8 },
          { exerciseId: 'biceps-curl', sets: 2, target: 12, restSeconds: 60 },
          { exerciseId: 'triceps-dip', sets: 2, target: 12, restSeconds: 60 },
        ],
      },
      {
        name: 'Pierna',
        description: 'Sentadilla pesada, bisagra de cadera y accesorios de pierna y core.',
        tags: ['Pierna y Core', 'Fuerza'],
        exercises: [
          { exerciseId: 'back-squat', sets: 4, target: 6, restSeconds: 120 },
          { exerciseId: 'romanian-deadlift', sets: 3, target: 8, restSeconds: 120 },
          { exerciseId: 'incline-leg-press', sets: 3, target: 12 },
          { exerciseId: 'lying-leg-curl', sets: 3, target: 12, restSeconds: 75 },
          { exerciseId: 'calf-raise', sets: 4, target: 15, restSeconds: 60 },
          { exerciseId: 'plank', sets: 3, target: 45, restSeconds: 60 },
        ],
      },
    ],
  },
  {
    id: 'ppl',
    name: 'Push Pull Legs',
    shortName: 'PPL',
    tagline: 'Empuje, tirón y pierna',
    description:
      'Divide el entrenamiento por patrón de movimiento. Hazlo una vez por semana (3 días) o dos veces (6 días) para más volumen.',
    level: 'Intermedio',
    frequency: '3 o 6 días/semana',
    days: [
      {
        name: 'Empuje',
        description: 'Pecho, hombros y tríceps.',
        tags: ['Empuje', 'Hipertrofia'],
        exercises: [
          { exerciseId: 'bench-press', sets: 4, target: 8, restSeconds: 120 },
          { exerciseId: 'overhead-press', sets: 3, target: 8 },
          { exerciseId: 'incline-dumbbell-press', sets: 3, target: 10 },
          { exerciseId: 'lateral-raise', sets: 3, target: 15, restSeconds: 60 },
          { exerciseId: 'triceps-dip', sets: 3, target: 12, restSeconds: 60 },
        ],
      },
      {
        name: 'Tirón',
        description: 'Espalda y bíceps, con core al final.',
        tags: ['Tirón', 'Hipertrofia'],
        exercises: [
          { exerciseId: 'pull-up', sets: 4, target: 8, restSeconds: 120 },
          { exerciseId: 'barbell-row', sets: 4, target: 8 },
          { exerciseId: 'biceps-curl', sets: 3, target: 12, restSeconds: 60 },
          { exerciseId: 'hanging-leg-raise', sets: 3, target: 12, restSeconds: 60 },
        ],
      },
      {
        name: 'Pierna',
        description: 'Cuádriceps, isquiosurales, glúteo y gemelos.',
        tags: ['Pierna', 'Hipertrofia'],
        exercises: [
          { exerciseId: 'back-squat', sets: 4, target: 6, restSeconds: 150 },
          { exerciseId: 'romanian-deadlift', sets: 3, target: 10, restSeconds: 120 },
          { exerciseId: 'bulgarian-split-squat', sets: 3, target: 10 },
          { exerciseId: 'lying-leg-curl', sets: 3, target: 12, restSeconds: 75 },
          { exerciseId: 'calf-raise', sets: 4, target: 15, restSeconds: 60 },
        ],
      },
    ],
  },
  {
    id: 'arnold-split',
    name: 'Arnold Split',
    shortName: 'Arnold',
    tagline: 'Pecho y espalda · Hombros y brazos · Pierna',
    description:
      'El split clásico de los años 70: mucho volumen y músculos antagonistas en la misma sesión. Se repite dos veces por semana.',
    level: 'Avanzado',
    frequency: '6 días/semana',
    days: [
      {
        name: 'Pecho y espalda',
        description: 'Superseries de empuje y tracción para pecho y espalda.',
        tags: ['Torso', 'Hipertrofia'],
        exercises: [
          { exerciseId: 'bench-press', sets: 4, target: 8, restSeconds: 120 },
          { exerciseId: 'pull-up', sets: 4, target: 8, restSeconds: 120 },
          { exerciseId: 'incline-dumbbell-press', sets: 4, target: 10 },
          { exerciseId: 'barbell-row', sets: 4, target: 10 },
          { exerciseId: 'push-up', sets: 2, target: 15, restSeconds: 60 },
        ],
      },
      {
        name: 'Hombros y brazos',
        description: 'Deltoides, bíceps y tríceps con alto volumen.',
        tags: ['Torso', 'Hipertrofia'],
        exercises: [
          { exerciseId: 'overhead-press', sets: 4, target: 8 },
          { exerciseId: 'lateral-raise', sets: 4, target: 15, restSeconds: 60 },
          { exerciseId: 'biceps-curl', sets: 4, target: 10, restSeconds: 60 },
          { exerciseId: 'triceps-dip', sets: 4, target: 12, restSeconds: 60 },
        ],
      },
      {
        name: 'Pierna y core',
        description: 'Pierna completa y abdomen.',
        tags: ['Pierna y Core', 'Hipertrofia'],
        exercises: [
          { exerciseId: 'back-squat', sets: 4, target: 8, restSeconds: 150 },
          { exerciseId: 'romanian-deadlift', sets: 3, target: 10, restSeconds: 120 },
          { exerciseId: 'incline-leg-press', sets: 3, target: 12 },
          { exerciseId: 'calf-raise', sets: 4, target: 15, restSeconds: 60 },
          { exerciseId: 'hanging-leg-raise', sets: 3, target: 12, restSeconds: 60 },
        ],
      },
    ],
  },
]

const PROGRAMS_BY_ID = new Map(PROGRAMS.map((program) => [program.id, program]))

export function getProgram(id: string): Program | undefined {
  return PROGRAMS_BY_ID.get(id)
}
