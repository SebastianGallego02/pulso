import { createRouter, createWebHistory } from 'vue-router'

/** Las vistas se cargan bajo demanda (code splitting por ruta). */
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'routines',
      component: () => import('@/views/RoutinesView.vue'),
    },
    {
      path: '/ajustes',
      name: 'settings',
      component: () => import('@/views/SettingsView.vue'),
    },
    {
      path: '/programas/:programId',
      name: 'program-detail',
      component: () => import('@/views/ProgramDetailView.vue'),
      props: true,
    },
    {
      path: '/rutinas/nueva',
      name: 'routine-new',
      component: () => import('@/views/RoutineBuilderView.vue'),
    },
    {
      path: '/rutinas/:id',
      name: 'routine-detail',
      component: () => import('@/views/RoutineDetailView.vue'),
      props: true,
    },
    {
      path: '/rutinas/:id/editar',
      name: 'routine-edit',
      component: () => import('@/views/RoutineBuilderView.vue'),
      props: true,
    },
    {
      path: '/rutinas/:id/entrenar',
      name: 'workout',
      component: () => import('@/views/WorkoutSessionView.vue'),
      props: true,
    },
    {
      path: '/historial',
      name: 'history',
      component: () => import('@/views/HistoryView.vue'),
    },
    { path: '/:pathMatch(.*)*', redirect: { name: 'routines' } },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

export default router
