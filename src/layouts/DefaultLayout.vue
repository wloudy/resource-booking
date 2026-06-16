<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { useStore } from 'vuex'
import { useTheme } from 'vuetify'
import BookingDialog from '../components/BookingDialog.vue'
import ResourceFormDialog from '../components/ResourceFormDialog.vue'
import NotificationsPanel from '../components/NotificationsPanel.vue'

const route = useRoute()
const store = useStore()
const theme = useTheme()
const drawer = ref(false)

const navLinks = [
  { title: 'Календарь', name: 'calendar', icon: 'mdi-calendar-month' },
  { title: 'Бронирования', name: 'bookings', icon: 'mdi-calendar-check' },
  { title: 'Ресурсы', name: 'resources', icon: 'mdi-office-building-cog' },
]

const isDark = computed(() => theme.global.current.value.dark)

const bookingDialogOpen = computed({
  get: () => store.state.ui.bookingDialogOpen,
  set: (v) => (v ? store.dispatch('ui/openBookingDialog') : store.dispatch('ui/closeBookingDialog')),
})

const resourceDialogOpen = computed({
  get: () => store.state.ui.resourceDialogOpen,
  set: (v) => (v ? store.dispatch('ui/openResourceDialog') : store.dispatch('ui/closeResourceDialog')),
})

const snackbarVisible = computed({
  get: () => store.state.ui.snackbar.visible,
  set: (v) => !v && store.dispatch('ui/hideSnackbar'),
})

const snackbarText = computed(() => store.state.ui.snackbar.message)
const snackbarColor = computed(() => store.state.ui.snackbar.color)
const unreadCount = computed(() => store.getters['ui/unreadCount'])
const bookingsCount = computed(() => store.getters['bookings/count'])

function syncDocumentTheme(dark) {
  document.documentElement.classList.toggle('theme-light', !dark)
  document.documentElement.classList.toggle('theme-dark', dark)
}

function toggleTheme() {
  const next = isDark.value ? 'bookingLight' : 'bookingDark'
  theme.change(next)
  localStorage.setItem('booking-theme', next)
  syncDocumentTheme(next === 'bookingDark')
}

onMounted(() => syncDocumentTheme(isDark.value))
watch(isDark, (dark) => syncDocumentTheme(dark))

function resetDemoData() {
  if (!confirm('Восстановить исходные ресурсы и бронирования? Ваши изменения будут удалены.')) return
  store.dispatch('ui/resetDemoData')
}

function openNewBooking() {
  store.dispatch('ui/openBookingDialog')
}

function closeDrawer() {
  drawer.value = false
}
</script>

<template>
  <v-app :class="isDark ? 'theme-dark' : 'theme-light'">
    <v-app-bar
      app
      flat
      :color="isDark ? '#0c1222' : '#ffffff'"
      :class="['app-header', { 'app-header--dark': isDark }]"
      height="72"
      elevation="0"
    >
      <div class="app-header__inner">
        <div class="app-header__left">
          <v-btn
            icon
            variant="text"
            class="d-md-none"
            aria-label="Меню"
            @click="drawer = !drawer"
          >
            <v-icon icon="mdi-menu" />
          </v-btn>

          <RouterLink :to="{ name: 'calendar' }" class="app-header__brand">
            <div class="app-header__logo">
              <v-icon icon="mdi-calendar-sync" size="22" />
            </div>
            <span class="app-header__title">БрониРесурс</span>
          </RouterLink>
        </div>

        <nav class="app-header__nav d-none d-md-flex">
          <RouterLink
            v-for="link in navLinks"
            :key="link.name"
            :to="{ name: link.name }"
            class="app-header__nav-link"
            :class="{ 'app-header__nav-link--active': route.name === link.name }"
          >
            <v-icon :icon="link.icon" size="18" />
            <span>{{ link.title }}</span>
            <span v-if="link.name === 'bookings' && bookingsCount > 0" class="app-header__badge">
              {{ bookingsCount }}
            </span>
          </RouterLink>
        </nav>

        <div class="app-header__actions">
          <v-btn
            icon
            variant="text"
            class="theme-toggle-btn"
            :title="isDark ? 'Светлая тема' : 'Тёмная тема'"
            @click="toggleTheme"
          >
            <v-icon :icon="isDark ? 'mdi-white-balance-sunny' : 'mdi-moon-waning-crescent'" />
          </v-btn>

          <v-btn
            icon
            variant="text"
            aria-label="Уведомления"
            @click="store.dispatch('ui/toggleNotificationsPanel')"
          >
            <v-badge v-if="unreadCount > 0" :content="unreadCount" color="error" floating>
              <v-icon icon="mdi-bell-outline" />
            </v-badge>
            <v-icon v-else icon="mdi-bell-outline" />
          </v-btn>

          <v-btn
            color="primary"
            variant="flat"
            class="app-header__cta d-none d-sm-flex"
            prepend-icon="mdi-plus"
            rounded="pill"
            @click="openNewBooking"
          >
            Забронировать
          </v-btn>

          <v-btn
            icon
            color="primary"
            variant="flat"
            class="d-sm-none"
            aria-label="Забронировать"
            @click="openNewBooking"
          >
            <v-icon icon="mdi-plus" />
          </v-btn>
        </div>
      </div>
    </v-app-bar>

    <v-navigation-drawer v-model="drawer" temporary class="glass-drawer" width="280">
      <div class="drawer-head pa-4">
        <div class="app-header__logo mb-2">
          <v-icon icon="mdi-calendar-sync" size="22" />
        </div>
        <div class="text-h6 font-weight-bold">БрониРесурс</div>
        <div class="text-caption text-muted">Бронирование ресурсов</div>
      </div>
      <v-divider />
      <v-list nav bg-color="transparent" class="pa-2">
        <v-list-item
          v-for="link in navLinks"
          :key="link.name"
          :title="link.title"
          :prepend-icon="link.icon"
          :to="{ name: link.name }"
          :active="route.name === link.name"
          rounded="lg"
          class="drawer-item"
          @click="closeDrawer"
        >
          <template v-if="link.name === 'bookings' && bookingsCount > 0" #append>
            <v-chip size="x-small" color="primary">{{ bookingsCount }}</v-chip>
          </template>
        </v-list-item>
      </v-list>
    </v-navigation-drawer>

    <v-main class="app-main">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </v-main>

    <v-footer app class="app-footer d-flex align-center px-4" height="48">
      <span>БрониРесурс — сервис бронирования общих ресурсов организации</span>
      <v-spacer />
      <v-btn variant="text" size="small" class="text-caption" @click="resetDemoData">
        Восстановить демо-данные
      </v-btn>
    </v-footer>

    <BookingDialog v-model="bookingDialogOpen" />
    <ResourceFormDialog v-model="resourceDialogOpen" />
    <NotificationsPanel />

    <v-snackbar v-model="snackbarVisible" :color="snackbarColor" :timeout="5000" location="top">
      {{ snackbarText }}
      <template #actions>
        <v-btn variant="text" @click="store.dispatch('ui/hideSnackbar')">OK</v-btn>
      </template>
    </v-snackbar>

    <div class="bg-blob bg-blob--1" aria-hidden="true" />
    <div class="bg-blob bg-blob--2" aria-hidden="true" />
    <div class="bg-blob bg-blob--3" aria-hidden="true" />
  </v-app>
</template>
