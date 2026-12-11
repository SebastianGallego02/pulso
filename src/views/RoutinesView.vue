<script setup lang="ts">
import { computed } from 'vue'
import AppTopBar from '@/components/AppTopBar.vue'
import BottomDock from '@/components/BottomDock.vue'
import ProgramCard from '@/components/ProgramCard.vue'
import RoutineList from '@/components/RoutineList.vue'
import { PROGRAMS } from '@/data/programs'
import { useAppContext } from '@/composables/appContext'
import { isProgramAdded, orderRoutinesForList } from '@/utils/programs'

/** Pantalla inicial: primero los programas recomendados y debajo las rutinas del usuario. */
const { routines, history } = useAppContext()
const { routines: allRoutines, hasLoaded } = routines
const { sessions } = history

const orderedRoutines = computed(() => orderRoutinesForList(allRoutines.value))

const lastSessionAt = computed(() => {
  const byRoutine: Record<string, string> = {}
  for (const session of sessions.value) {
    const current = byRoutine[session.routineId]
    if (!current || session.finishedAt > current) byRoutine[session.routineId] = session.finishedAt
  }
  return byRoutine
})
</script>

<template>
  <AppTopBar title="Pulso">
    <template #actions>
      <div class="d-flex align-center ga-2">
        <v-btn class="btn-secondary" variant="text" height="44" :to="{ name: 'history' }">
          <template #prepend>
            <v-icon icon="mdi-calendar-check-outline" color="primary" />
          </template>
          {{ $t('home.history') }}
        </v-btn>
        <v-btn
          icon="mdi-cog-outline"
          class="btn-icon"
          variant="text"
          size="44"
          :to="{ name: 'settings' }"
          :aria-label="$t('home.settings')"
        />
      </div>
    </template>
  </AppTopBar>

  <main class="page">
    <section class="page-section" aria-labelledby="programs-title">
      <div class="d-flex flex-column ga-1">
        <span class="type-label-md text-primary">{{ $t('home.programsLabel') }}</span>
        <h2 id="programs-title" class="type-headline-lg">{{ $t('home.programsTitle') }}</h2>
        <p class="type-body text-muted">
          {{ $t('home.programsDescription') }}
        </p>
      </div>

      <div class="program-carousel" role="list" :aria-label="$t('home.programsAria')">
        <div v-for="program in PROGRAMS" :key="program.id" role="listitem" class="program-carousel__item">
          <ProgramCard :program="program" :added="isProgramAdded(program.id, allRoutines)" />
        </div>
      </div>
    </section>

    <section class="page-section" aria-labelledby="my-routines-title">
      <div class="section-header">
        <h2 id="my-routines-title" class="type-title-lg">{{ $t('home.myRoutines') }}</h2>
        <span v-if="orderedRoutines.length > 0" class="type-label-md text-muted">
          {{ $t('count.routines', orderedRoutines.length) }}
        </span>
      </div>

      <v-progress-linear v-if="!hasLoaded" indeterminate color="primary" rounded />

      <div v-else-if="orderedRoutines.length === 0" class="surface-card empty-state">
        <v-icon icon="mdi-clipboard-text-outline" color="primary" size="36" />
        <p class="type-body text-muted">
          {{ $t('home.empty') }}
        </p>
      </div>

      <RoutineList v-else :routines="orderedRoutines" :last-session-at="lastSessionAt" />
    </section>
  </main>

  <BottomDock>
    <v-btn block color="primary" height="44" prepend-icon="mdi-plus" :to="{ name: 'routine-new' }">
      {{ $t('home.createFromScratch') }}
    </v-btn>
  </BottomDock>
</template>

<style scoped>
/* Carrusel horizontal con "snap"; sobresale del margen de página como en las apps móviles. */
.program-carousel {
  display: flex;
  gap: var(--gutter-md);
  margin-inline: calc(var(--page-margin) * -1);
  padding: var(--gutter-xs) var(--page-margin) var(--gutter-sm);
  overflow-x: auto;
  scroll-padding-inline: var(--page-margin);
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}

.program-carousel::-webkit-scrollbar {
  display: none;
}

.program-carousel__item {
  display: flex;
  flex: 0 0 72%;
  scroll-snap-align: start;
}

.program-carousel__item > * {
  width: 100%;
}
</style>
