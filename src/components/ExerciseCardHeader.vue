<script setup lang="ts">
import { computed } from 'vue'
import type { RoutineExercise } from '@/types/workout'
import { exerciseMuscle, exerciseName } from '@/i18n/domain'
import { describeExercise, describeExerciseTargets } from '@/utils/format'
import ExerciseThumb from './ExerciseThumb.vue'

/**
 * Cabecera plegable de una tarjeta de ejercicio (constructor y detalle).
 * Como en el diseño: desplegada muestra el descanso; plegada, carga y objetivo.
 */
const props = defineProps<{
  exercise: RoutineExercise
  expanded: boolean
  controls: string
}>()

const emit = defineEmits<{
  toggle: []
}>()

/** Nombre y músculo en el idioma activo (las rutinas guardan una copia en el idioma de creación). */
const localized = computed(() => ({
  ...props.exercise,
  name: exerciseName(props.exercise.exerciseId, props.exercise.name),
  primaryMuscle: exerciseMuscle(props.exercise.exerciseId, props.exercise.primaryMuscle),
}))
</script>

<template>
  <button
    type="button"
    class="card-toggle"
    :aria-expanded="expanded"
    :aria-controls="controls"
    @click="emit('toggle')"
  >
    <ExerciseThumb :exercise-id="exercise.exerciseId" :muscle-group="exercise.muscleGroup" />
    <span class="card-toggle__text">
      <span class="type-title-lg">{{ localized.name }}</span>
      <span class="type-body text-muted">
        {{ expanded ? describeExercise(localized) : describeExerciseTargets(localized) }}
      </span>
    </span>
    <v-icon
      :icon="expanded ? 'mdi-chevron-up' : 'mdi-chevron-down'"
      :color="expanded ? 'primary' : undefined"
      :class="{ 'text-muted': !expanded }"
    />
  </button>
</template>
