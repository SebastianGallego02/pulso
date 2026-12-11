<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

/** Barra superior fija: botón de volver, título o etiqueta, y acciones a la derecha. */
defineProps<{
  title?: string
  label?: string
  backTo?: RouteLocationRaw
  backLabel?: string
}>()
</script>

<template>
  <header class="top-bar">
    <div class="d-flex align-center ga-3 min-w-0">
      <v-btn
        v-if="backTo"
        :to="backTo"
        :aria-label="backLabel ?? $t('common.back')"
        icon="mdi-arrow-left"
        class="btn-icon"
        variant="text"
        size="44"
      />
      <h1 v-if="title" class="type-headline-md text-truncate">{{ title }}</h1>
      <span v-else-if="label" class="type-label-md text-muted">{{ label }}</span>
    </div>
    <slot name="actions" />
  </header>
</template>
