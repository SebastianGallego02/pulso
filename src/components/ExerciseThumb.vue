<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { MuscleGroup } from '@/types/workout'
import { MUSCLE_GROUP_STYLES, getExerciseImage } from '@/data/exercises'

/**
 * Imagen del ejercicio (miniatura cuadrada o, con `size="fill"`, baldosa que ocupa
 * el ancho disponible). Si no hay imagen o falla la carga, muestra el icono del grupo.
 */
const props = withDefaults(
  defineProps<{
    exerciseId?: string
    muscleGroup: MuscleGroup
    /** Texto alternativo. Vacío = decorativa (el nombre ya está escrito al lado). */
    alt?: string
    size?: number | 'fill'
    /** Proporción de la baldosa cuando `size="fill"`. */
    ratio?: string
  }>(),
  { exerciseId: undefined, alt: '', size: 48, ratio: '8 / 7' },
)

const failed = ref(false)
watch(
  () => props.exerciseId,
  () => {
    failed.value = false
  },
)

const src = computed(() => {
  const path = props.exerciseId ? getExerciseImage(props.exerciseId) : undefined
  return path && !failed.value ? `${import.meta.env.BASE_URL}${path}` : null
})

const fallback = computed(() => MUSCLE_GROUP_STYLES[props.muscleGroup])
const boxStyle = computed(() =>
  props.size === 'fill'
    ? { width: '100%', aspectRatio: props.ratio }
    : { width: `${props.size}px`, height: `${props.size}px` },
)
const iconSize = computed(() => (props.size === 'fill' ? 28 : Math.round(props.size * 0.5)))
</script>

<template>
  <span class="exercise-thumb" :style="boxStyle">
    <img
      v-if="src"
      :src="src"
      :alt="alt"
      :aria-hidden="alt === '' ? 'true' : undefined"
      loading="lazy"
      decoding="async"
      @error="failed = true"
    >
    <v-icon
      v-else
      :icon="fallback.icon"
      :color="fallback.color"
      :size="iconSize"
      :aria-label="alt || undefined"
    />
  </span>
</template>

<style scoped>
.exercise-thumb {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: var(--c-low);
  border: 1px solid var(--c-outline-variant);
  border-radius: var(--radius);
}

.exercise-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
