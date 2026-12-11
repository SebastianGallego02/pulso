<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { getProgram } from '@/data/programs'
import { levelLabel, localizeProgram, localizedCatalog } from '@/i18n/domain'
import { useAppContext } from '@/composables/appContext'
import { buildProgramRoutines, isProgramAdded, programExerciseIds } from '@/utils/programs'
import { calculateSummary } from '@/utils/routineMetrics'
import { formatEstimatedMinutes, formatTarget } from '@/utils/format'
import AppTopBar from '@/components/AppTopBar.vue'
import BottomDock from '@/components/BottomDock.vue'
import ExerciseThumb from '@/components/ExerciseThumb.vue'
import StatTile from '@/components/StatTile.vue'
import SummaryMetrics from '@/components/SummaryMetrics.vue'
import TagChips from '@/components/TagChips.vue'

/** Vista previa de un programa: sus días y ejercicios, y el botón para añadirlo. */
const props = defineProps<{ programId: string }>()

const { t } = useI18n()
const router = useRouter()
const { routines, toast } = useAppContext()
const { routines: allRoutines, createRoutines, hasLoaded } = routines

// Programa y ejercicios en el idioma activo: las rutinas se crean con esos nombres.
const program = computed(() => {
  const source = getProgram(props.programId)
  return source ? localizeProgram(source) : undefined
})
const days = computed(() =>
  program.value
    ? buildProgramRoutines(program.value, localizedCatalog()).map((routine) => ({
        routine,
        summary: calculateSummary(routine.exercises),
      }))
    : [],
)
const averageMinutes = computed(() => {
  if (days.value.length === 0) return 0
  const total = days.value.reduce((sum, day) => sum + day.summary.estimatedMinutes, 0)
  return Math.round(total / days.value.length)
})
const exerciseCount = computed(() => (program.value ? programExerciseIds(program.value).length : 0))
const added = computed(() => isProgramAdded(props.programId, allRoutines.value))
const isSaving = ref(false)

/** "4 × 8" o "3 × 45 s". */
function formatPrescription(sets: number, target: number, metric: 'reps' | 'time'): string {
  return metric === 'time' ? `${sets} × ${formatTarget(target, metric)}` : `${sets} × ${target}`
}

async function onAdd(): Promise<void> {
  const current = program.value
  if (!current) return
  if (added.value) {
    await router.push({ name: 'routines' })
    return
  }

  isSaving.value = true
  try {
    const created = await createRoutines(buildProgramRoutines(current, localizedCatalog()))
    toast.show(
      t('program.addedToast', { program: current.name, routines: t('program.routinesAdded', created.length) }),
    )
    await router.push({ name: 'routines' })
  } catch {
    toast.show(t('program.addError'))
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <AppTopBar
    :label="$t('program.label')"
    :back-to="{ name: 'routines' }"
    :back-label="$t('common.backHome')"
  />

  <main class="page">
    <section v-if="!program" class="surface-card empty-state">
      <v-icon icon="mdi-help-circle-outline" color="primary" size="40" />
      <h2 class="type-title-lg">{{ $t('program.notFound') }}</h2>
    </section>

    <template v-else>
      <section :aria-label="$t('program.summaryAria')" class="page-section">
        <div class="chip-wrap">
          <v-chip variant="flat" color="primary" rounded="pill" class="pill-chip pill-chip--small">
            {{ levelLabel(program.level) }}
          </v-chip>
          <v-chip variant="outlined" rounded="pill" class="pill-chip pill-chip--small pill-chip--idle">
            {{ program.frequency }}
          </v-chip>
        </div>
        <h1 class="type-display text-balance">{{ program.name }}</h1>
        <p class="type-body text-muted">{{ program.description }}</p>

        <div class="stat-grid pt-1">
          <StatTile :label="$t('program.statRoutines')" :value="String(program.days.length)" />
          <StatTile :label="$t('program.statExercises')" :value="String(exerciseCount)" />
          <StatTile :label="$t('program.statPerSession')" :value="formatEstimatedMinutes(averageMinutes)" />
        </div>
      </section>

      <section :aria-label="$t('program.routinesAria')" class="page-section">
        <div class="section-header">
          <h2 class="type-title-lg">{{ $t('count.routines', days.length) }}</h2>
          <span class="type-label-md text-muted">{{ $t('program.editableLater') }}</span>
        </div>

        <article
          v-for="({ routine, summary }, index) in days"
          :key="routine.name"
          class="surface-card ga-3"
        >
          <div class="d-flex flex-column ga-2">
            <span class="type-mono-sm text-muted">{{ $t('program.day', { n: index + 1 }) }}</span>
            <h3 class="type-title-lg">{{ routine.name }}</h3>
            <TagChips :tags="routine.tags" />
            <p class="type-body text-muted">{{ routine.description }}</p>
            <SummaryMetrics :summary="summary" />
          </div>

          <ul class="exercise-list">
            <li v-for="exercise in routine.exercises" :key="exercise.exerciseId" class="exercise-row">
              <ExerciseThumb
                :exercise-id="exercise.exerciseId"
                :muscle-group="exercise.muscleGroup"
                :size="40"
              />
              <span class="d-flex flex-column flex-grow-1 min-w-0">
                <span class="type-title-md">{{ exercise.name }}</span>
                <span class="type-body text-muted">{{ exercise.primaryMuscle }}</span>
              </span>
              <span class="type-mono-md">
                {{ formatPrescription(exercise.sets.length, exercise.sets[0]?.target ?? 0, exercise.metric) }}
              </span>
            </li>
          </ul>
        </article>
      </section>
    </template>
  </main>

  <BottomDock v-if="program">
    <v-btn
      block
      height="44"
      :color="added ? undefined : 'primary'"
      :class="{ 'btn-secondary': added }"
      :variant="added ? 'text' : 'flat'"
      :prepend-icon="added ? 'mdi-check' : 'mdi-plus'"
      :loading="isSaving"
      :disabled="!hasLoaded"
      @click="onAdd"
    >
      {{ added ? $t('program.alreadyAdded') : $t('program.add') }}
    </v-btn>
  </BottomDock>
</template>

<style scoped>
.exercise-list {
  display: flex;
  flex-direction: column;
  gap: var(--gutter-sm);
  padding: var(--gutter-md) 0 0;
  margin: 0;
  list-style: none;
  border-top: 1px solid var(--c-outline-variant);
}

.exercise-row {
  display: flex;
  align-items: center;
  gap: var(--gutter-md);
}
</style>
