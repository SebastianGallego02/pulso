<script setup lang="ts">
defineProps<{
  label: string
  value: string
}>()
</script>

<template>
  <div class="stat-tile">
    <span class="type-label-md text-muted">{{ label }}</span>
    <span class="type-mono-md">{{ value }}</span>
  </div>
</template>
