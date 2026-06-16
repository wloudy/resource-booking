import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior() {
    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      component: () => import('../layouts/DefaultLayout.vue'),
      children: [
        {
          path: '',
          name: 'calendar',
          component: () => import('../views/CalendarView.vue'),
          meta: { title: 'Календарь' },
        },
        {
          path: 'bookings',
          name: 'bookings',
          component: () => import('../views/BookingsView.vue'),
          meta: { title: 'Бронирования' },
        },
        {
          path: 'resources',
          name: 'resources',
          component: () => import('../views/ResourcesView.vue'),
          meta: { title: 'Ресурсы' },
        },
      ],
    },
  ],
})

router.beforeEach((to) => {
  const title = to.meta.title || 'БрониРесурс'
  document.title = title === 'БрониРесурс' ? title : `${title} • БрониРесурс`
})

export default router
