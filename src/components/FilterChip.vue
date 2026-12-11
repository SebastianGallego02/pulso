<script setup lang="ts">
/** Chip alternable (aria-pressed): relleno en primario si está activo, neutro si no. */
defineProps<{
  label: string
  active: boolean
}>()

const emit = defineEmits<{
  click: []
}>()
</script>

<template>
  <v-chip
    tag="button"
    type="button"
    :variant="active ? 'flat' : 'outlined'"
    :color="active ? 'primary' : undefined"
    :class="['pill-chip', { 'pill-chip--idle': !active }]"
    :aria-pressed="active"
    rounded="pill"
    @click="emit('click')"
  >
    {{ label }}
  </v-chip>
</template>
