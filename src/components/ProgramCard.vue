<script setup lang="ts">
import { computed } from 'vue'
import type { Program } from '@/types/workout'
import { EXERCISES } from '@/data/exercises'
import { programExerciseIds } from '@/utils/programs'
import { levelLabel, localizeProgram } from '@/i18n/domain'
import ExerciseThumb from './ExerciseThumb.vue'

/** Tarjeta de un programa en el carrusel de inicio: collage de 4 ejercicios y datos clave. */
const props = defineProps<{
  program: Program
  added: boolean
}>()

/** Textos del programa en el idioma activo. */
const text = computed(() => localizeProgram(props.program))

const collage = computed(() =>
  programExerciseIds(props.program)
    .slice(0, 4)
    .flatMap((id) => EXERCISES.filter((exercise) => exercise.id === id)),
)
</script>

<template>
  <RouterLink
    :to="{ name: 'program-detail', params: { programId: program.id } }"
    class="surface-card surface-card--interactive program-card"
  >
    <div class="program-card__collage" aria-hidden="true">
      <ExerciseThumb
        v-for="exercise in collage"
        :key="exercise.id"
        :exercise-id="exercise.id"
        :muscle-group="exercise.muscleGroup"
        size="fill"
        ratio="4 / 3"
      />
    </div>

    <div class="d-flex flex-column ga-2">
      <div class="d-flex align-center justify-space-between ga-2">
        <span class="type-label-md text-primary">{{ levelLabel(program.level) }}</span>
        <span v-if="added" class="added-badge type-label-md">
          <v-icon icon="mdi-check" size="14" />
          {{ $t('common.added') }}
        </span>
      </div>
      <h3 class="type-title-lg">{{ text.name }}</h3>
      <p class="type-body text-muted program-card__tagline">{{ text.tagline }}</p>
    </div>

    <footer class="card-footer">
      <span class="type-mono-sm text-muted">
        {{ $t('count.routines', program.days.length) }}
      </span>
      <span class="type-mono-sm">{{ text.frequency }}</span>
    </footer>
  </RouterLink>
</template>

<style scoped>
.program-card {
  gap: var(--gutter-md);
  padding: var(--gutter-lg);
  scroll-snap-align: start;
}

.program-card__collage {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--gutter-xs);
}

.program-card__tagline {
  min-height: 40px;
}

.added-badge {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 2px var(--gutter-sm);
  color: rgb(var(--v-theme-on-secondary-container));
  background: rgb(var(--v-theme-secondary-container));
  border-radius: 9999px;
}
</style>
