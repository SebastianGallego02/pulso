<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAppContext } from '@/composables/appContext'
import { calculateSummary, summarizeSets } from '@/utils/routineMetrics'
import { findLastSession } from '@/utils/history'
import {
  formatEstimatedMinutes,
  formatKg,
  formatLoad,
  formatRelativeDays,
  formatTarget,
} from '@/utils/format'
import AppTopBar from '@/components/AppTopBar.vue'
import BottomDock from '@/components/BottomDock.vue'
import ExerciseCardHeader from '@/components/ExerciseCardHeader.vue'
import StatTile from '@/components/StatTile.vue'
import TagChips from '@/components/TagChips.vue'

const props = defineProps<{ id: string }>()

const { t } = useI18n()
const { routines, history } = useAppContext()
const { getRoutine, hasLoaded } = routines
const { sessions } = history

const routine = computed(() => getRoutine(props.id))
const summary = computed(() => (routine.value ? calculateSummary(routine.value.exercises) : null))
const lastSessionLabel = computed(() => {
  const last = findLastSession(sessions.value, props.id)
  return last
    ? t('common.lastTime', { when: formatRelativeDays(last.finishedAt) })
    : t('common.neverTrained')
})

// Como en el diseño, el primer ejercicio aparece desplegado.
const expandedIds = ref<string[]>([])
watch(
  routine,
  (current, previous) => {
    if (!current || previous) return
    const first = current.exercises[0]
    expandedIds.value = first ? [first.exerciseId] : []
  },
  { immediate: true },
)

function toggleExpanded(exerciseId: string): void {
  expandedIds.value = expandedIds.value.includes(exerciseId)
    ? expandedIds.value.filter((id) => id !== exerciseId)
    : [...expandedIds.value, exerciseId]
}
</script>

<template>
  <AppTopBar
    :label="$t('detail.label')"
    :back-to="{ name: 'routines' }"
    :back-label="$t('detail.backToRoutines')"
  >
    <template v-if="routine" #actions>
      <v-btn
        class="btn-secondary"
        variant="text"
        height="44"
        :to="{ name: 'routine-edit', params: { id } }"
      >
        <template #prepend>
          <v-icon icon="mdi-pencil-outline" color="primary" />
        </template>
        {{ $t('detail.edit') }}
      </v-btn>
    </template>
  </AppTopBar>

  <main class="page">
    <v-progress-linear v-if="!hasLoaded" indeterminate color="primary" rounded />

    <section v-else-if="!routine || !summary" class="surface-card empty-state">
      <v-icon icon="mdi-help-circle-outline" color="primary" size="40" />
      <h2 class="type-title-lg">{{ $t('common.routineNotFound') }}</h2>
      <p class="type-body text-muted">{{ $t('common.maybeDeleted') }}</p>
    </section>

    <template v-else>
      <section :aria-label="$t('detail.summaryAria')" class="page-section">
        <TagChips v-if="routine.tags.length > 0" :tags="routine.tags" />
        <h1 class="type-display text-balance">{{ routine.name }}</h1>
        <p v-if="routine.description" class="type-body text-muted">{{ routine.description }}</p>

        <div class="stat-grid pt-1">
          <StatTile :label="$t('detail.duration')" :value="formatEstimatedMinutes(summary.estimatedMinutes)" />
          <StatTile :label="$t('detail.sets')" :value="$t('detail.setsTotal', { n: summary.totalSets })" />
          <StatTile :label="$t('detail.volume')" :value="formatKg(summary.volumeKg)" />
        </div>
      </section>

      <section :aria-label="$t('detail.exercisesAria')" class="page-section">
        <div class="section-header">
          <h2 class="type-title-lg">
            {{ $t('count.exercises', summary.totalExercises) }}
          </h2>
          <span class="type-label-md text-muted">{{ lastSessionLabel }}</span>
        </div>

        <article
          v-for="exercise in routine.exercises"
          :key="exercise.exerciseId"
          class="surface-card ga-3"
        >
          <ExerciseCardHeader
            :exercise="exercise"
            :expanded="expandedIds.includes(exercise.exerciseId)"
            :controls="`detail-${exercise.exerciseId}`"
            @toggle="toggleExpanded(exercise.exerciseId)"
          />

          <v-expand-transition>
            <div
              v-show="expandedIds.includes(exercise.exerciseId)"
              :id="`detail-${exercise.exerciseId}`"
              class="detail-body"
            >
              <div class="detail-row type-label-md text-muted">
                <span>{{ $t('detail.set') }}</span>
                <span>{{ $t('detail.load') }}</span>
                <span class="text-right">{{ $t('detail.target') }}</span>
              </div>
              <div
                v-for="row in summarizeSets(exercise.sets)"
                :key="row.label"
                class="detail-row detail-row--value"
              >
                <span class="type-mono-sm text-muted">{{ row.label }}</span>
                <span class="type-mono-md">{{ formatLoad(row.weightKg) }}</span>
                <span class="type-mono-md text-right">
                  {{ formatTarget(row.target, exercise.metric) }}
                </span>
              </div>
            </div>
          </v-expand-transition>
        </article>
      </section>
    </template>
  </main>

  <BottomDock v-if="routine">
    <v-btn
      block
      color="primary"
      height="44"
      prepend-icon="mdi-play-outline"
      :to="{ name: 'workout', params: { id } }"
    >
      {{ $t('detail.start') }}
    </v-btn>
  </BottomDock>
</template>

<style scoped>
.detail-body {
  display: flex;
  flex-direction: column;
  gap: var(--gutter-xs);
  padding-top: var(--gutter-xs);
  border-top: 1px solid var(--c-outline-variant);
}

.detail-row {
  display: grid;
  grid-template-columns: 3fr 5fr 4fr;
  align-items: center;
  padding: var(--gutter-xs) var(--gutter-sm);
}

.detail-row--value {
  background: var(--c-low);
  border-radius: var(--radius);
}
</style>
