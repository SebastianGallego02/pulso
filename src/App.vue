<script setup lang="ts">
import { onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAppContext } from '@/composables/appContext'
import PwaUpdatePrompt from '@/components/PwaUpdatePrompt.vue'

const { t } = useI18n()
const { routines, history, toast } = useAppContext()

onMounted(async () => {
  try {
    await Promise.all([routines.loadRoutines(), history.loadSessions()])
  } catch {
    toast.show(t('app.loadError'))
  }
})
</script>

<template>
  <v-app>
    <v-main>
      <div class="app-shell">
        <!-- La key fuerza un componente nuevo al pasar de "nueva" a "editar" (misma vista). -->
        <router-view v-slot="{ Component, route }">
          <component :is="Component" :key="route.fullPath" />
        </router-view>
      </div>
    </v-main>

    <v-snackbar
      v-model="toast.state.visible"
      :timeout="2400"
      color="inverse-surface"
      rounded="pill"
      location="bottom"
      class="app-toast"
      role="status"
    >
      {{ toast.state.message }}
    </v-snackbar>

    <PwaUpdatePrompt />
  </v-app>
</template>
