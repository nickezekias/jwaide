import { createRouter, createWebHistory } from 'vue-router'
import AppLayout from '@/layouts/app/IndexLayout.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: AppLayout,
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('@/app/features/home/presentation/IndexView.vue'),
        },
        {
          path: 'preaching/contacts',
          name: 'preaching.contacts',
          component: () => import('@/app/features/preaching/contacts/presentation/IndexView.vue'),
        },
        {
          path: 'preaching/visits/activities',
          name: 'preaching.visits.activities',
          component: () =>
            import('@/app/features/preaching/visits/activities/presentation/IndexView.vue'),
        },
      ],
    },
  ],
})

export default router
