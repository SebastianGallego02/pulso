<script setup lang="ts">
import { computed, ref } from 'vue'
import { MUSCLE_GROUPS, type Exercise, type MuscleGroup } from '@/types/workout'
import { muscleGroupLabel } from '@/i18n/domain'
import ExerciseThumb from './ExerciseThumb.vue'
import FilterChip from './FilterChip.vue'

/**
 * Catálogo con búsqueda y filtro por grupo muscular (contenido del selector inferior).
 * Recibe los ejercicios ya traducidos (`localizedCatalog()`), así que busca en el idioma activo.
 */
const props = defineProps<{
  exercises: Exercise[]
  /** Ids que ya están en la rutina (se muestran como añadidos). */
  selectedIds: string[]
}>()

const emit = defineEmits<{
  add: [exercise: Exercise]
}>()

// `clearable` de Vuetify pone el modelo en null, por eso se admite null.
const search = ref<string | null>('')
const muscleGroup = ref<MuscleGroup | null>(null)

/** Minúsculas y sin tildes: "biceps" encuentra "Curl de bíceps". */
function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}

const filteredExercises = computed(() => {
  const term = normalize(search.value ?? '')
  return props.exercises.filter((exercise) => {
    const matchesName = normalize(exercise.name).includes(term)
    const matchesGroup = muscleGroup.value === null || exercise.muscleGroup === muscleGroup.value
    return matchesName && matchesGroup
  })
})

function isSelected(exerciseId: string): boolean {
  return props.selectedIds.includes(exerciseId)
}

function toggleGroup(group: MuscleGroup): void {
  muscleGroup.value = muscleGroup.value === group ? null : group
}
</script>

<template>
  <div class="d-flex flex-column ga-3">
    <v-text-field
      v-model="search"
      :placeholder="$t('catalog.searchPlaceholder')"
      :aria-label="$t('catalog.searchAria')"
      prepend-inner-icon="mdi-magnify"
      variant="outlined"
      density="comfortable"
      rounded="pill"
      clearable
      hide-details
    />

    <div class="group-row" role="group" :aria-label="$t('catalog.filterAria')">
      <FilterChip :label="$t('catalog.all')" :active="muscleGroup === null" @click="muscleGroup = null" />
      <FilterChip
        v-for="group in MUSCLE_GROUPS"
        :key="group"
        :label="muscleGroupLabel(group)"
        :active="muscleGroup === group"
        @click="toggleGroup(group)"
      />
    </div>

    <div class="picker-list">
      <button
        v-for="exercise in filteredExercises"
        :key="exercise.id"
        type="button"
        class="pick-card"
        :disabled="isSelected(exercise.id)"
        @click="emit('add', exercise)"
      >
        <ExerciseThumb :exercise-id="exercise.id" :muscle-group="exercise.muscleGroup" :size="48" />
        <span class="d-flex flex-column flex-grow-1 min-w-0">
          <span class="type-title-md">{{ exercise.name }}</span>
          <span class="type-body text-muted">
            {{ exercise.primaryMuscle }} · {{ exercise.equipment }}
          </span>
        </span>
        <span v-if="isSelected(exercise.id)" class="type-label-md text-muted">{{ $t('common.added') }}</span>
        <v-icon v-else icon="mdi-plus-circle-outline" color="primary" />
      </button>

      <p v-if="filteredExercises.length === 0" class="type-body text-muted text-center py-6">
        {{ $t('catalog.noResults') }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.group-row {
  display: flex;
  gap: var(--gutter-sm);
  margin-inline: calc(var(--gutter-xl) * -1);
  padding-inline: var(--gutter-xl);
  overflow-x: auto;
  scrollbar-width: none;
}

.group-row > * {
  flex-shrink: 0;
}

.picker-list {
  display: flex;
  flex-direction: column;
  gap: var(--gutter-sm);
  max-height: 52vh;
  overflow-y: auto;
}

.pick-card {
  display: flex;
  align-items: center;
  gap: var(--gutter-md);
  width: 100%;
  padding: var(--gutter-lg);
  color: inherit;
  text-align: left;
  background: var(--c-low);
  border: 1px solid var(--c-outline-variant);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: background-color var(--ease-state);
}

.pick-card:hover:not(:disabled) {
  background: var(--c-container);
}

.pick-card:focus-visible {
  outline: 2px solid var(--c-primary);
  outline-offset: 2px;
}

.pick-card:disabled {
  cursor: default;
  opacity: 0.6;
}
</style>
