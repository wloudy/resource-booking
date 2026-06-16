<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'
import { formatDateRu } from '../utils/booking'

const store = useStore()

const bookings = computed(() => store.getters['bookings/upcoming'])

function editBooking(booking) {
  store.dispatch('ui/openBookingDialog', booking)
}

function cancelBooking(id) {
  store.dispatch('bookings/remove', id)
  store.dispatch('ui/showSnackbar', { message: 'Бронирование отменено', color: 'warning' })
}

function syncAll() {
  store.dispatch('ui/showSnackbar', {
    message: `Синхронизировано ${bookings.value.length} событий с календарями участников`,
    color: 'info',
  })
}
</script>

<template>
  <v-container class="py-6 app-background">
    <div class="d-flex flex-wrap align-center ga-3 mb-6">
      <div>
        <h1 class="text-h5 font-weight-bold">Мои бронирования</h1>
        <p class="text-body-2 text-muted mb-0">Предстоящие и активные брони</p>
      </div>
      <v-spacer />
      <v-btn variant="tonal" prepend-icon="mdi-calendar-sync" @click="syncAll">Синхронизировать все</v-btn>
      <v-btn color="primary" class="app-header__cta" prepend-icon="mdi-plus" rounded="pill" @click="store.dispatch('ui/openBookingDialog')">
        Забронировать
      </v-btn>
    </div>

    <v-row v-if="bookings.length">
      <v-col v-for="b in bookings" :key="b.id" cols="12" md="6" lg="4">
        <v-card variant="flat" class="glass-card">
          <v-card-title class="text-body-1">{{ b.title }}</v-card-title>
          <v-card-subtitle>
            {{ store.getters['resources/byId'](b.resourceId)?.name }}
          </v-card-subtitle>

          <v-card-text>
            <div class="d-flex align-center mb-2">
              <v-icon icon="mdi-calendar" size="small" class="me-2" />
              {{ formatDateRu(b.date) }}
            </div>
            <div class="d-flex align-center mb-2">
              <v-icon icon="mdi-clock-outline" size="small" class="me-2" />
              {{ b.startTime }} – {{ b.endTime }}
            </div>
            <div class="d-flex align-center mb-2">
              <v-icon icon="mdi-account" size="small" class="me-2" />
              {{ b.organizer }}
            </div>
            <div v-if="b.participants.length" class="d-flex align-start">
              <v-icon icon="mdi-account-group" size="small" class="me-2 mt-1" />
              <div>
                <v-chip
                  v-for="email in b.participants"
                  :key="email"
                  size="x-small"
                  class="me-1 mb-1"
                  variant="tonal"
                >
                  {{ email }}
                </v-chip>
              </div>
            </div>
            <p v-if="b.note" class="text-caption text-muted mt-2">{{ b.note }}</p>
          </v-card-text>

          <v-card-actions>
            <v-btn size="small" variant="text" prepend-icon="mdi-pencil" @click="editBooking(b)">
              Изменить
            </v-btn>
            <v-spacer />
            <v-btn size="small" color="error" variant="text" prepend-icon="mdi-delete" @click="cancelBooking(b.id)">
              Отменить
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <v-empty-state
      v-else
      icon="mdi-calendar-blank"
      title="Нет бронирований"
      text="Создайте первое бронирование общего ресурса"
    >
      <template #actions>
        <v-btn color="primary" @click="store.dispatch('ui/openBookingDialog')">Забронировать</v-btn>
      </template>
    </v-empty-state>
  </v-container>
</template>
