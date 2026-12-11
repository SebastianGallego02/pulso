<script setup lang="ts">
import type { RoutineTag } from '@/types/workout'
import { tagLabel } from '@/i18n/domain'

/** Etiquetas de solo lectura: la primera (enfoque principal) va resaltada. */
defineProps<{
  tags: RoutineTag[]
}>()
</script>

<template>
  <div class="chip-wrap" :aria-label="$t('common.routineFocus')">
    <v-chip
      v-for="(tag, index) in tags"
      :key="tag"
      :variant="index === 0 ? 'flat' : 'outlined'"
      :color="index === 0 ? 'primary' : undefined"
      :class="['pill-chip', 'pill-chip--small', { 'pill-chip--idle': index > 0 }]"
      rounded="pill"
    >
      {{ tagLabel(tag) }}
    </v-chip>
  </div>
</template>
