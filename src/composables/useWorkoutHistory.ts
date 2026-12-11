import { computed, ref } from 'vue'
import type { WorkoutSession, WorkoutSessionInput } from '@/types/workout'
import {
  createLocalStorageSessionRepository,
  type SessionRepository,
} from '@/services/sessionRepository'
import { getWeeklyStats } from '@/utils/history'

/** Historial de entrenamientos terminados. */
export function useWorkoutHistory(
  repository: SessionRepository = createLocalStorageSessionRepository(),
) {
  const sessions = ref<WorkoutSession[]>([])
  const isLoading = ref(false)
  const hasLoaded = ref(false)

  const sortedSessions = computed(() =>
    [...sessions.value].sort((a, b) => b.finishedAt.localeCompare(a.finishedAt)),
  )
  const weeklyStats = computed(() => getWeeklyStats(sessions.value))

  async function loadSessions(): Promise<void> {
    isLoading.value = true
    try {
      sessions.value = await repository.findAll()
      hasLoaded.value = true
    } finally {
      isLoading.value = false
    }
  }

  async function recordSession(input: WorkoutSessionInput): Promise<WorkoutSession> {
    const created = await repository.create(input)
    sessions.value = [...sessions.value, created]
    return created
  }

  return {
    sessions,
    sortedSessions,
    weeklyStats,
    isLoading,
    hasLoaded,
    loadSessions,
    recordSession,
  }
}
