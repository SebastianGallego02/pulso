<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ExerciseSet, RoutineExercise } from '@/types/workout'
import { MAX_SETS_PER_EXERCISE, TARGET_LIMITS, WEIGHT_LIMITS } from '@/utils/routineMetrics'
import ExerciseCardHeader from './ExerciseCardHeader.vue'

/**
 * Tarjeta editable de un ejercicio en el constructor.
 * Componente presentacional: no modifica la prop, emite intenciones al padre.
 */
const props = defineProps<{
  exercise: RoutineExercise
  expanded: boolean
}>()

const emit = defineEmits<{
  toggle: []
  'add-set': []
  'remove-set': [index: number]
  'update-set': [index: number, patch: Partial<ExerciseSet>]
  'cycle-rest': []
  remove: []
}>()

const { t } = useI18n()
const bodyId = computed(() => `exercise-body-${props.exercise.exerciseId}`)
const isTimed = computed(() => props.exercise.metric === 'time')
const columns = computed(() =>
  isTimed.value
    ? { weight: t('editor.weightTimed'), target: t('editor.targetTimed'), targetAria: t('editor.targetTimedAria') }
    : { weight: t('editor.weight'), target: t('editor.target'), targetAria: t('editor.targetAria') },
)
const targetLimits = computed(() => TARGET_LIMITS[props.exercise.metric])

/** Un campo vacío mientras se escribe no se envía: así no salta a un valor por defecto. */
function onFieldInput(index: number, field: keyof ExerciseSet, value: string): void {
  if (value.trim() === '') return
  emit('update-set', index, { [field]: Number(value) })
}
</script>

<template>
  <article class="surface-card">
    <ExerciseCardHeader
      :exercise="exercise"
      :expanded="expanded"
      :controls="bodyId"
      @toggle="emit('toggle')"
    />

    <v-expand-transition>
      <div v-show="expanded" :id="bodyId" class="d-flex flex-column ga-3">
        <div class="set-grid type-label-md text-muted">
          <span>{{ $t('editor.set') }}</span>
          <span>{{ columns.weight }}</span>
          <span>{{ columns.target }}</span>
          <span />
        </div>

        <div class="d-flex flex-column ga-2">
          <div v-for="(set, index) in exercise.sets" :key="index" class="set-grid set-row">
            <span class="type-mono-sm text-muted">S{{ index + 1 }}</span>
            <v-text-field
              :model-value="set.weightKg"
              :aria-label="$t('editor.fieldAria', { field: columns.weight, n: index + 1 })"
              :min="WEIGHT_LIMITS.min"
              :max="WEIGHT_LIMITS.max"
              step="2.5"
              type="number"
              inputmode="decimal"
              variant="outlined"
              density="compact"
              class="set-input"
              hide-details
              @update:model-value="(value: string) => onFieldInput(index, 'weightKg', value)"
            />
            <v-text-field
              :model-value="set.target"
              :aria-label="$t('editor.fieldAria', { field: columns.targetAria, n: index + 1 })"
              :min="targetLimits.min"
              :max="targetLimits.max"
              :step="isTimed ? 5 : 1"
              type="number"
              inputmode="numeric"
              variant="outlined"
              density="compact"
              class="set-input"
              hide-details
              @update:model-value="(value: string) => onFieldInput(index, 'target', value)"
            />
            <div class="d-flex justify-end">
              <v-btn
                icon="mdi-close"
                variant="text"
                size="32"
                class="text-muted"
                :disabled="exercise.sets.length <= 1"
                :aria-label="$t('editor.removeSet', { n: index + 1 })"
                @click="emit('remove-set', index)"
              />
            </div>
          </div>
        </div>

        <div class="d-flex align-center ga-3 pt-1">
          <v-btn
            class="btn-secondary flex-grow-1"
            variant="text"
            height="44"
            prepend-icon="mdi-plus"
            :disabled="exercise.sets.length >= MAX_SETS_PER_EXERCISE"
            @click="emit('add-set')"
          >
            {{ $t('editor.addSet') }}
          </v-btn>
          <v-btn
            class="btn-secondary"
            variant="text"
            height="44"
            :aria-label="$t('editor.restAria', { n: exercise.restSeconds })"
            @click="emit('cycle-rest')"
          >
            <template #prepend>
              <v-icon icon="mdi-timer-outline" color="primary" />
            </template>
            <span class="tabular-nums">{{ exercise.restSeconds }} s</span>
          </v-btn>
        </div>

        <v-btn
          class="align-self-start"
          variant="text"
          color="error"
          size="small"
          prepend-icon="mdi-delete-outline"
          @click="emit('remove')"
        >
          {{ $t('editor.removeExercise') }}
        </v-btn>
      </div>
    </v-expand-transition>
  </article>
</template>
