<script setup lang="ts">
import type { RoutineSummary } from '@/types/workout'
import { formatEstimatedMinutes } from '@/utils/format'

/** "4 ejercicios · 13 series · ~48 min" en tipografía mono. */
defineProps<{
  summary: RoutineSummary
}>()
</script>

<template>
  <div class="summary-metrics text-muted">
    <span class="d-inline-flex align-center ga-1">
      <v-icon icon="mdi-dumbbell" color="primary" size="18" />
      <span class="type-mono-sm text-high-emphasis">
        {{ $t('count.exercises', summary.totalExercises) }}
      </span>
    </span>
    <span aria-hidden="true" class="separator">·</span>
    <span class="type-mono-sm text-high-emphasis">
      {{ $t('count.sets', summary.totalSets) }}
    </span>
    <span aria-hidden="true" class="separator">·</span>
    <span class="d-inline-flex align-center ga-1">
      <v-icon icon="mdi-clock-outline" size="18" />
      <span class="type-mono-sm text-high-emphasis">
        {{ formatEstimatedMinutes(summary.estimatedMinutes) }}
      </span>
    </span>
  </div>
</template>

<style scoped>
.summary-metrics {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--gutter-sm) var(--gutter-lg);
}

.separator {
  color: var(--c-outline-variant);
}
</style>
