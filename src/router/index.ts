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
          path: 'ministry',
          children: [
            {
              path: 'contacts',
              children: [
                {
                  path: '',
                  name: 'ministry.contacts.index',
                  component: () =>
                    import('@/app/features/ministry/presentation/views/contacts/IndexView.vue'),
                },
                {
                  path: 'create',
                  name: 'ministry.contacts.create',
                  component: () =>
                    import('@/app/features/ministry/presentation/views/contacts/CreateView.vue'),
                },
              ],
            },
          ],
        },
        {
          path: 'preaching/contacts',
          name: 'preaching.contacts',
          component: () => import('@/app/features/preaching/contacts/presentation/IndexView.vue'),
        },
        {
          path: 'preaching/visits',
          name: 'preaching.visits',
          component: () => import('@/app/features/preaching/visits/presentation/IndexView.vue'),
        },
      ],
    },
  ],
})

export default router
