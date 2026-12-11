<script setup lang="ts">
import { computed, ref } from 'vue'
import { exerciseName, tagLabel } from '@/i18n/domain'
import { ROUTINE_TAGS, type RoutineTag } from '@/types/workout'
import { useAppContext } from '@/composables/appContext'
import {
  WEEKLY_SESSION_GOAL,
  completedSetCount,
  countPersonalRecords,
  sessionVolumeKg,
} from '@/utils/history'
import {
  formatDayLabel,
  formatDuration,
  formatKg,
  formatMonthYear,
  formatTime,
} from '@/utils/format'
import AppTopBar from '@/components/AppTopBar.vue'
import ExerciseThumb from '@/components/ExerciseThumb.vue'
import FilterChip from '@/components/FilterChip.vue'
import StatTile from '@/components/StatTile.vue'

const { history } = useAppContext()
const { sessions, sortedSessions, weeklyStats, hasLoaded } = history

const MAX_STRIP_IMAGES = 4
const now = new Date()
// Se recalcula al cambiar de idioma ("Dic 2026" / "Dec 2026").
const monthLabel = computed(() => formatMonthYear(now))
const activeTag = ref<RoutineTag | null>(null)

/** Solo se ofrecen filtros para etiquetas que aparecen en el historial. */
const availableTags = computed(() =>
  ROUTINE_TAGS.filter((tag) => sessions.value.some((session) => session.tags.includes(tag))),
)

const cards = computed(() => {
  const tag = activeTag.value
  const visible = tag === null
    ? sortedSessions.value
    : sortedSessions.value.filter((session) => session.tags.includes(tag))

  return visible.map((session) => {
    const startedAt = new Date(session.startedAt)
    // Como en el diseño: hasta 4 imágenes; si hay más, 3 imágenes + "+N".
    const exercises = session.exercises.map((exercise) => ({
      ...exercise,
      name: exerciseName(exercise.exerciseId, exercise.name),
    }))
    const strip = exercises.length > MAX_STRIP_IMAGES ? exercises.slice(0, MAX_STRIP_IMAGES - 1) : exercises
    return {
      strip,
      hiddenCount: exercises.length - strip.length,
      session,
      meta: `${formatDayLabel(startedAt, now)} · ${formatTime(startedAt)} · ${formatDuration(session.durationSeconds)}`,
      personalRecords: countPersonalRecords(session, sessions.value),
      completedSets: completedSetCount(session),
      volumeKg: sessionVolumeKg(session),
      exerciseNames: exercises.map((exercise) => exercise.name).join(', '),
    }
  })
})

function toggleTag(tag: RoutineTag): void {
  activeTag.value = activeTag.value === tag ? null : tag
}
</script>

<template>
  <AppTopBar
    :title="$t('history.title')"
    :back-to="{ name: 'routines' }"
    :back-label="$t('common.backHome')"
  >
    <template #actions>
      <span class="btn-secondary pill-static type-label-lg">
        <v-icon icon="mdi-calendar-month-outline" color="primary" size="18" />
        {{ monthLabel }}
      </span>
    </template>
  </AppTopBar>

  <main class="page page--no-dock">
    <section :aria-label="$t('history.weekAria')" class="surface-card">
      <div class="section-header">
        <h2 class="type-title-lg">{{ $t('history.thisWeek') }}</h2>
        <span class="type-mono-sm text-primary">
          {{
            $t('history.goals', {
              done: Math.min(weeklyStats.sessionCount, WEEKLY_SESSION_GOAL),
              goal: WEEKLY_SESSION_GOAL,
            })
          }}
        </span>
      </div>

      <ol class="week-strip" :aria-label="$t('history.trainedDaysAria')">
        <li v-for="day in weeklyStats.days" :key="day.key" class="week-day">
          <span class="type-label-md text-muted">{{ $t(`weekdays.${day.key}`) }}</span>
          <span
            class="week-day__dot"
            :class="{ 'week-day__dot--trained': day.trained, 'week-day__dot--today': day.isToday }"
            :aria-label="$t(day.trained ? 'history.dayTrained' : 'history.dayNotTrained', { day: day.dayOfMonth })"
          >
            <v-icon v-if="day.trained" icon="mdi-check" size="18" />
            <span v-else class="type-mono-sm">{{ day.dayOfMonth }}</span>
          </span>
        </li>
      </ol>

      <div class="week-totals">
        <StatTile :label="$t('history.sessions')" :value="String(weeklyStats.sessionCount)" />
        <StatTile :label="$t('history.time')" :value="formatDuration(weeklyStats.durationSeconds)" />
        <StatTile :label="$t('history.volume')" :value="formatKg(weeklyStats.volumeKg)" />
      </div>
    </section>

    <section v-if="availableTags.length > 0" :aria-label="$t('history.filterAria')" class="chip-wrap">
      <FilterChip :label="$t('history.all')" :active="activeTag === null" @click="activeTag = null" />
      <FilterChip
        v-for="tag in availableTags"
        :key="tag"
        :label="tagLabel(tag)"
        :active="activeTag === tag"
        @click="toggleTag(tag)"
      />
    </section>

    <section :aria-label="$t('history.completedAria')" class="page-section">
      <div class="section-header">
        <h2 class="type-title-lg">{{ $t('history.completedTitle') }}</h2>
        <span class="type-label-md text-muted tabular-nums">
          {{ $t('count.records', cards.length) }}
        </span>
      </div>

      <v-progress-linear v-if="!hasLoaded" indeterminate color="primary" rounded />

      <div v-else-if="cards.length === 0" class="surface-card empty-state">
        <v-icon icon="mdi-calendar-blank-outline" color="primary" size="36" />
        <p class="type-body text-muted">
          {{ $t('history.empty') }}
        </p>
      </div>

      <article
        v-for="card in cards"
        :key="card.session.id"
        class="surface-card"
      >
        <header class="d-flex align-start justify-space-between ga-3">
          <div class="d-flex flex-column ga-1 min-w-0">
            <span class="type-mono-sm text-muted">{{ card.meta }}</span>
            <h3 class="type-title-lg">{{ card.session.routineName }}</h3>
          </div>
          <span
            class="status-badge type-label-md"
            :class="{ 'status-badge--record': card.personalRecords > 0 }"
          >
            {{
              card.personalRecords > 0
                ? $t('history.personalRecords', { n: card.personalRecords })
                : $t('history.completed')
            }}
          </span>
        </header>

        <div
          class="photo-strip"
          :style="{ gridTemplateColumns: `repeat(${card.strip.length + (card.hiddenCount > 0 ? 1 : 0)}, minmax(0, 1fr))` }"
          :title="card.exerciseNames"
        >
          <ExerciseThumb
            v-for="exercise in card.strip"
            :key="exercise.exerciseId"
            :exercise-id="exercise.exerciseId"
            :muscle-group="exercise.muscleGroup"
            :alt="exercise.name"
            size="fill"
          />
          <span
            v-if="card.hiddenCount > 0"
            class="photo-strip__more type-mono-md"
            :aria-label="$t('history.moreExercises', { n: card.hiddenCount })"
          >
            +{{ card.hiddenCount }}
          </span>
        </div>

        <footer class="card-footer">
          <span class="type-mono-sm text-muted">
            {{ $t('count.exercises', card.session.exercises.length) }} ·
            {{ $t('count.sets', card.completedSets) }}
          </span>
          <span class="type-mono-md" :class="{ 'text-primary': card.personalRecords > 0 }">
            {{ formatKg(card.volumeKg) }}
          </span>
        </footer>
      </article>
    </section>
  </main>
</template>

<style scoped>
.week-strip {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: var(--gutter-xs);
  padding: 0;
  list-style: none;
}

.week-day {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--gutter-xs);
}

.week-day__dot {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  color: var(--c-muted);
  background: var(--c-low);
  border: 1px solid var(--c-outline-variant);
  border-radius: 9999px;
}

.week-day__dot--today {
  border: 2px solid var(--c-primary);
}

.week-day__dot--trained {
  color: rgb(var(--v-theme-on-primary));
  background: var(--c-primary);
  border-color: var(--c-primary);
}

.week-totals {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--gutter-sm);
  padding-top: var(--gutter-sm);
  border-top: 1px solid var(--c-outline-variant);
}

/* En la tarjeta semanal los totales van sin caja, como en el diseño. */
.week-totals :deep(.stat-tile) {
  padding: 0;
  background: none;
  border: 0;
}

.photo-strip {
  display: grid;
  gap: var(--gutter-sm);
}

.photo-strip__more {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 8 / 7;
  color: var(--c-muted);
  background: var(--c-low);
  border: 1px solid var(--c-outline-variant);
  border-radius: var(--radius);
}

.status-badge {
  flex-shrink: 0;
  padding: var(--gutter-xs) var(--gutter-sm);
  color: var(--c-muted);
  background: rgb(var(--v-theme-surface-variant));
  border-radius: 9999px;
}

.status-badge--record {
  color: rgb(var(--v-theme-on-secondary-container));
  background: rgb(var(--v-theme-secondary-container));
}
</style>
