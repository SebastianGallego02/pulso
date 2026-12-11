<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { exerciseName } from '@/i18n/domain'
import { useAppContext } from '@/composables/appContext'
import { useWorkoutSession } from '@/composables/useWorkoutSession'
import { formatClock, formatLoad, formatTarget } from '@/utils/format'
import AppTopBar from '@/components/AppTopBar.vue'
import BottomDock from '@/components/BottomDock.vue'
import ExerciseThumb from '@/components/ExerciseThumb.vue'
import TagChips from '@/components/TagChips.vue'

/** Modo entrenamiento: cronómetro y series marcadas; al finalizar se guarda en el historial. */
const props = defineProps<{ id: string }>()

const { t } = useI18n()
const router = useRouter()
const { routines, history, toast } = useAppContext()
const { getRoutine, hasLoaded } = routines
const { recordSession } = history
const {
  activeRoutine,
  exercises,
  elapsedSeconds,
  doneSets,
  totalSets,
  progress,
  isComplete,
  start,
  toggleSet,
  isExerciseDone,
  finish,
} = useWorkoutSession()

const routine = computed(() => getRoutine(props.id))
const isSaving = ref(false)

watch(
  routine,
  (current) => {
    if (!current || activeRoutine.value) return
    start(current)
    toast.show(t('workout.started'))
  },
  { immediate: true },
)

async function onFinish(): Promise<void> {
  const session = finish()
  if (!session) {
    toast.show(t('workout.needOneSet'))
    return
  }
  isSaving.value = true
  try {
    await recordSession(session)
    toast.show(t('workout.saved'))
    await router.replace({ name: 'history' })
  } catch {
    toast.show(t('workout.saveError'))
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <AppTopBar
    :label="$t('workout.label')"
    :back-to="{ name: 'routine-detail', params: { id } }"
    :back-label="$t('workout.exit')"
  >
    <template v-if="activeRoutine" #actions>
      <div class="btn-secondary pill-static" role="timer" :aria-label="$t('workout.elapsed')">
        <v-icon icon="mdi-timer-outline" color="primary" size="18" />
        <span class="type-mono-md">{{ formatClock(elapsedSeconds) }}</span>
      </div>
    </template>
  </AppTopBar>

  <main class="page">
    <v-progress-linear v-if="!hasLoaded" indeterminate color="primary" rounded />

    <section v-else-if="!routine" class="surface-card empty-state">
      <v-icon icon="mdi-help-circle-outline" color="primary" size="40" />
      <h2 class="type-title-lg">{{ $t('common.routineNotFound') }}</h2>
      <p class="type-body text-muted">{{ $t('common.maybeDeleted') }}</p>
    </section>

    <template v-else>
      <section :aria-label="$t('workout.progressAria')" class="page-section">
        <TagChips v-if="routine.tags.length > 0" :tags="routine.tags" />
        <h1 class="type-display text-balance">{{ routine.name }}</h1>

        <div class="d-flex flex-column ga-2">
          <div class="d-flex align-baseline justify-space-between">
            <span class="type-label-md text-muted">{{ $t('workout.progress') }}</span>
            <span class="type-mono-sm">{{ $t('workout.progressValue', { done: doneSets, total: totalSets, percent: progress }) }}</span>
          </div>
          <v-progress-linear
            :model-value="progress"
            color="primary"
            bg-color="surface-container-high"
            bg-opacity="1"
            height="8"
            rounded
            :aria-label="$t('workout.completedSetsAria')"
          />
        </div>

        <div v-if="isComplete" class="complete-banner type-label-lg" role="status">
          <v-icon icon="mdi-trophy-outline" />
          {{ $t('workout.allDone') }}
        </div>
      </section>

      <section :aria-label="$t('workout.exercisesAria')" class="page-section">
        <article
          v-for="(exercise, exerciseIndex) in exercises"
          :key="exercise.exerciseId"
          class="surface-card ga-3"
          :class="{ 'surface-card--done': isExerciseDone(exerciseIndex) }"
        >
          <div class="d-flex align-center ga-3">
            <ExerciseThumb :exercise-id="exercise.exerciseId" :muscle-group="exercise.muscleGroup" />
            <div class="d-flex flex-column ga-1 flex-grow-1 min-w-0">
              <h2 class="type-title-lg">{{ exerciseName(exercise.exerciseId, exercise.name) }}</h2>
              <p class="type-body text-muted">{{ $t('format.rest', { n: exercise.restSeconds }) }}</p>
            </div>
            <v-icon
              v-if="isExerciseDone(exerciseIndex)"
              icon="mdi-check-circle"
              color="primary"
              :aria-label="$t('workout.exerciseDone')"
            />
          </div>

          <div class="d-flex flex-column ga-2">
            <div
              v-for="(set, setIndex) in exercise.sets"
              :key="setIndex"
              class="session-set"
              :class="{ 'session-set--done': set.completed }"
            >
              <span class="type-mono-sm text-muted">S{{ setIndex + 1 }}</span>
              <span class="type-mono-md">{{ formatLoad(set.weightKg) }}</span>
              <span class="type-mono-md">{{ formatTarget(set.target, exercise.metric) }}</span>
              <v-btn
                :variant="set.completed ? 'flat' : 'text'"
                :color="set.completed ? 'primary' : undefined"
                :class="{ 'btn-icon': !set.completed }"
                :aria-pressed="set.completed"
                :aria-label="$t('workout.setDoneAria', { n: setIndex + 1, exercise: exerciseName(exercise.exerciseId, exercise.name) })"
                icon="mdi-check"
                size="36"
                @click="toggleSet(exerciseIndex, setIndex)"
              />
            </div>
          </div>
        </article>
      </section>
    </template>
  </main>

  <BottomDock v-if="routine">
    <v-btn
      block
      color="primary"
      height="44"
      prepend-icon="mdi-flag-checkered"
      :loading="isSaving"
      :disabled="doneSets === 0"
      @click="onFinish"
    >
      {{ $t('workout.finish') }}
    </v-btn>
  </BottomDock>
</template>

<style scoped>
.session-set {
  display: grid;
  grid-template-columns: 2fr 5fr 4fr auto;
  align-items: center;
  gap: var(--gutter-sm);
  padding: var(--gutter-sm) var(--gutter-sm) var(--gutter-sm) var(--gutter-md);
  background: var(--c-low);
  border-radius: var(--radius);
  transition: background-color var(--ease-state);
}

.session-set--done {
  background: rgb(var(--v-theme-secondary-container));
}

.complete-banner {
  display: flex;
  align-items: center;
  gap: var(--gutter-sm);
  padding: var(--gutter-md) var(--gutter-lg);
  color: rgb(var(--v-theme-on-primary-container));
  background: rgb(var(--v-theme-primary-container));
  border-radius: var(--radius-md);
}
</style>
