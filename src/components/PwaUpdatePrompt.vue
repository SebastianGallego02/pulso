<script setup lang="ts">
import { computed } from 'vue'
import { useRegisterSW } from 'virtual:pwa-register/vue'

/**
 * Registra el service worker y avisa de dos cosas:
 * - la primera vez que la app queda guardada para usarse sin conexión;
 * - cuando hay una versión nueva publicada (se aplica al pulsar "Actualizar").
 */
const { needRefresh, offlineReady, updateServiceWorker } = useRegisterSW({ immediate: true })

const visible = computed(() => needRefresh.value || offlineReady.value)

function close(): void {
  needRefresh.value = false
  offlineReady.value = false
}
</script>

<template>
  <v-snackbar
    :model-value="visible"
    :timeout="needRefresh ? -1 : 4000"
    color="inverse-surface"
    location="top"
    rounded="lg"
    class="pwa-prompt"
    role="status"
    @update:model-value="(open: boolean) => { if (!open) close() }"
  >
    <span class="type-label-lg">
      {{ needRefresh ? $t('pwa.needRefresh') : $t('pwa.offlineReady') }}
    </span>
    <template #actions>
      <v-btn v-if="needRefresh" color="inverse-primary" variant="text" @click="updateServiceWorker()">
        {{ $t('pwa.update') }}
      </v-btn>
      <v-btn variant="text" @click="close">{{ needRefresh ? $t('pwa.later') : $t('common.close') }}</v-btn>
    </template>
  </v-snackbar>
</template>

<style scoped>
.pwa-prompt :deep(.v-snackbar__wrapper) {
  margin-top: calc(12px + env(safe-area-inset-top));
}
</style>
