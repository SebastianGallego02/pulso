<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { ROUTINE_TAGS, type Exercise } from '@/types/workout'
import { localizedCatalog, tagLabel } from '@/i18n/domain'
import { ROUTINE_NAME_MAX_LENGTH } from '@/utils/routineMetrics'
import { useAppContext } from '@/composables/appContext'
import { useRoutineDraft } from '@/composables/useRoutineDraft'
import AppTopBar from '@/components/AppTopBar.vue'
import BottomDock from '@/components/BottomDock.vue'
import ExerciseCatalog from '@/components/ExerciseCatalog.vue'
import FilterChip from '@/components/FilterChip.vue'
import RoutineExerciseEditor from '@/components/RoutineExerciseEditor.vue'
import SummaryMetrics from '@/components/SummaryMetrics.vue'

/** Constructor: crea una rutina nueva o edita una existente si recibe `id`. */
const props = defineProps<{ id?: string }>()

const { t } = useI18n()
const router = useRouter()
const { routines, toast } = useAppContext()
const { getRoutine, createRoutine, updateRoutine, deleteRoutine, hasLoaded } = routines
const {
  draft,
  editingId,
  summary,
  errors,
  isValid,
  exerciseIds,
  load,
  addExercise,
  removeExercise,
  addSet,
  removeSet,
  updateSet,
  cycleRest,
  toggleTag,
  toInput,
} = useRoutineDraft()

const isEditing = computed(() => props.id !== undefined)
const sourceRoutine = computed(() => (props.id ? getRoutine(props.id) : undefined))
const notFound = computed(() => isEditing.value && hasLoaded.value && !sourceRoutine.value)
const backTo = computed(() =>
  props.id ? { name: 'routine-detail', params: { id: props.id } } : { name: 'routines' },
)

/** Catálogo del selector en el idioma activo (nombres y búsqueda). */
const catalog = computed(() => localizedCatalog())

const expandedIds = ref<string[]>([])
const isPickerOpen = ref(false)
const submitAttempted = ref(false)
const isSaving = ref(false)
const confirmingDelete = ref(false)
/** Las notas son opcionales: el campo solo aparece si se pide o si ya hay notas. */
const showNotes = ref(false)

// Al editar, la rutina puede llegar después del montaje (carga asíncrona).
watch(
  sourceRoutine,
  (routine) => {
    if (!routine || editingId.value === routine.id) return
    load(routine)
    const first = routine.exercises[0]
    expandedIds.value = first ? [first.exerciseId] : []
  },
  { immediate: true },
)

function toggleExpanded(exerciseId: string): void {
  expandedIds.value = expandedIds.value.includes(exerciseId)
    ? expandedIds.value.filter((id) => id !== exerciseId)
    : [...expandedIds.value, exerciseId]
}

function onPick(exercise: Exercise): void {
  if (!addExercise(exercise)) return
  expandedIds.value = [...expandedIds.value, exercise.id]
  isPickerOpen.value = false
}

async function onSave(): Promise<void> {
  submitAttempted.value = true
  if (!isValid.value) return

  isSaving.value = true
  try {
    const input = toInput()
    const saved = props.id ? await updateRoutine(props.id, input) : await createRoutine(input)
    toast.show(t('builder.saved'))
    await router.replace({ name: 'routine-detail', params: { id: saved.id } })
  } catch {
    toast.show(t('builder.saveError'))
  } finally {
    isSaving.value = false
  }
}

async function onDelete(): Promise<void> {
  if (!props.id) return
  if (!confirmingDelete.value) {
    confirmingDelete.value = true
    return
  }
  try {
    await deleteRoutine(props.id)
    toast.show(t('builder.deleted'))
    await router.replace({ name: 'routines' })
  } catch {
    toast.show(t('builder.deleteError'))
  }
}
</script>

<template>
  <AppTopBar
    :label="isEditing ? $t('builder.editTitle') : $t('builder.newTitle')"
    :back-to="backTo"
    :back-label="$t('common.back')"
  >
    <template #actions>
      <v-btn color="primary" height="44" :loading="isSaving" :disabled="notFound" @click="onSave">
        {{ $t('builder.save') }}
      </v-btn>
    </template>
  </AppTopBar>

  <main class="page">
    <section v-if="notFound" class="surface-card empty-state">
      <v-icon icon="mdi-help-circle-outline" color="primary" size="40" />
      <h2 class="type-title-lg">{{ $t('common.routineNotFound') }}</h2>
      <p class="type-body text-muted">{{ $t('common.maybeDeleted') }}</p>
    </section>

    <template v-else>
      <section :aria-label="$t('builder.detailsAria')" class="page-section">
        <div class="d-flex flex-column ga-1">
          <label for="routine-name" class="type-label-md text-muted">{{ $t('builder.nameLabel') }}</label>
          <v-text-field
            id="routine-name"
            v-model="draft.name"
            :placeholder="$t('builder.namePlaceholder')"
            variant="underlined"
            class="title-input"
            :maxlength="ROUTINE_NAME_MAX_LENGTH"
            :error="submitAttempted && draft.name.trim() === ''"
            hide-details
          />
        </div>

        <SummaryMetrics :summary="summary" />

        <div class="chip-wrap pt-1" role="group" :aria-label="$t('builder.focusAria')">
          <FilterChip
            v-for="tag in ROUTINE_TAGS"
            :key="tag"
            :label="tagLabel(tag)"
            :active="draft.tags.includes(tag)"
            @click="toggleTag(tag)"
          />
        </div>

        <v-btn
          v-if="!showNotes && draft.description === ''"
          class="align-self-start px-1"
          variant="text"
          color="primary"
          size="small"
          prepend-icon="mdi-note-plus-outline"
          @click="showNotes = true"
        >
          {{ $t('builder.addNotes') }}
        </v-btn>
        <v-textarea
          v-else
          v-model="draft.description"
          :autofocus="showNotes"
          :label="$t('builder.notesLabel')"
          :placeholder="$t('builder.notesPlaceholder')"
          variant="outlined"
          density="comfortable"
          rows="2"
          auto-grow
          hide-details
        />

        <v-alert
          v-if="submitAttempted && errors.length > 0"
          type="error"
          variant="tonal"
          density="compact"
          rounded="lg"
        >
          <ul class="pl-4">
            <li v-for="error in errors" :key="error">{{ error }}</li>
          </ul>
        </v-alert>
      </section>

      <section :aria-label="$t('builder.mainBlockAria')" class="page-section">
        <div class="section-header">
          <h2 class="type-title-lg">{{ $t('builder.mainBlock') }}</h2>
          <span v-if="draft.exercises.length > 0" class="type-label-md text-muted">
            {{ $t('builder.tapToEdit') }}
          </span>
        </div>

        <div v-if="draft.exercises.length === 0" class="surface-card empty-state">
          <v-icon icon="mdi-dumbbell" color="primary" size="32" />
          <p class="type-body text-muted">
            {{ $t('builder.emptyExercises') }}
          </p>
        </div>

        <RoutineExerciseEditor
          v-for="exercise in draft.exercises"
          :key="exercise.exerciseId"
          :exercise="exercise"
          :expanded="expandedIds.includes(exercise.exerciseId)"
          @toggle="toggleExpanded(exercise.exerciseId)"
          @add-set="addSet(exercise.exerciseId)"
          @remove-set="(index) => removeSet(exercise.exerciseId, index)"
          @update-set="(index, patch) => updateSet(exercise.exerciseId, index, patch)"
          @cycle-rest="cycleRest(exercise.exerciseId)"
          @remove="removeExercise(exercise.exerciseId)"
        />
      </section>

      <v-btn
        v-if="isEditing"
        class="align-self-center"
        variant="text"
        color="error"
        prepend-icon="mdi-delete-outline"
        @click="onDelete"
      >
        {{ confirmingDelete ? $t('builder.confirmDelete') : $t('builder.delete') }}
      </v-btn>
    </template>
  </main>

  <BottomDock>
    <v-btn
      block
      color="primary"
      height="44"
      prepend-icon="mdi-plus"
      :disabled="notFound"
      @click="isPickerOpen = true"
    >
      {{ $t('builder.addExercise') }}
    </v-btn>
  </BottomDock>

  <v-bottom-sheet v-model="isPickerOpen" max-width="480">
    <div class="picker-sheet" role="dialog" aria-labelledby="picker-title">
      <div class="d-flex align-center justify-space-between ga-3">
        <h2 id="picker-title" class="type-headline-md">{{ $t('builder.addExercise') }}</h2>
        <v-btn
          icon="mdi-close"
          class="btn-icon"
          variant="text"
          size="44"
          :aria-label="$t('builder.closePicker')"
          @click="isPickerOpen = false"
        />
      </div>
      <ExerciseCatalog :exercises="catalog" :selected-ids="exerciseIds" @add="onPick" />
    </div>
  </v-bottom-sheet>
</template>

<style scoped>
.title-input :deep(input) {
  padding-inline: 0;
  font: 700 24px/30px var(--font-display);
  letter-spacing: -0.25px;
}

.picker-sheet {
  display: flex;
  flex-direction: column;
  gap: var(--gutter-lg);
  padding: var(--gutter-xl);
  background: var(--c-lowest);
  border-top: 1px solid var(--c-outline-variant);
  border-radius: var(--radius-xl) var(--radius-xl) 0 0;
}
</style>
