<script setup lang="ts">
import { computed } from 'vue'
import type { Routine } from '@/types/workout'
import { useI18n } from 'vue-i18n'
import { getProgram } from '@/data/programs'
import { localizeProgram } from '@/i18n/domain'
import { calculateSummary } from '@/utils/routineMetrics'
import { formatRelativeDays } from '@/utils/format'
import SummaryMetrics from './SummaryMetrics.vue'
import TagChips from './TagChips.vue'

const props = defineProps<{
  routines: Routine[]
  /** Fecha ISO de la última sesión de cada rutina, indexada por id. */
  lastSessionAt: Record<string, string>
}>()

const { t } = useI18n()

/** El resumen se calcula una vez por rutina, no en cada render de la plantilla. */
const cards = computed(() =>
  props.routines.map((routine) => {
    const last = props.lastSessionAt[routine.id]
    const source = routine.program ? getProgram(routine.program.id) : undefined
    const program = source ? localizeProgram(source) : undefined
    return {
      routine,
      summary: calculateSummary(routine.exercises),
      programLabel:
        program && routine.program
          ? t('program.dayOf', { program: program.name, day: routine.program.day })
          : null,
      lastLabel: last ? t('common.lastTime', { when: formatRelativeDays(last) }) : t('common.neverTrained'),
    }
  }),
)
</script>

<template>
  <div class="d-flex flex-column ga-3">
    <RouterLink
      v-for="{ routine, summary, programLabel, lastLabel } in cards"
      :key="routine.id"
      :to="{ name: 'routine-detail', params: { id: routine.id } }"
      class="surface-card surface-card--interactive"
    >
      <TagChips v-if="routine.tags.length > 0" :tags="routine.tags" />
      <div class="d-flex flex-column ga-1">
        <span v-if="programLabel" class="type-mono-sm text-muted">{{ programLabel }}</span>
        <div class="d-flex align-center justify-space-between ga-3">
          <h3 class="type-title-lg">{{ routine.name }}</h3>
          <v-icon icon="mdi-chevron-right" class="text-muted" />
        </div>
      </div>
      <SummaryMetrics :summary="summary" />
      <span class="type-label-md text-muted">{{ lastLabel }}</span>
    </RouterLink>
  </div>
</template>
