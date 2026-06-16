<script setup>
import { ref, computed, watch } from 'vue'
import { useStore } from 'vuex'
import DaySchedule from '../components/DaySchedule.vue'
import { todayIso, formatDateRu, getTypeMeta, isoToLocalDate, localDateToIso } from '../utils/booking'

const store = useStore()

const selectedDate = ref(todayIso())
const selectedResourceId = ref(null)

const resources = computed(() => store.getters['resources/sorted'])
const bookingsForDay = computed(() => store.getters['bookings/forDate'](selectedDate.value))
const pickerDate = computed(() => isoToLocalDate(selectedDate.value))

watch(
  resources,
  (list) => {
    if (list.length && !selectedResourceId.value) {
      selectedResourceId.value = list[0].id
    }
  },
  { immediate: true },
)

function selectDate(date) {
  if (date) selectedDate.value = localDateToIso(date)
}

function openBooking() {
  store.commit('bookings/SET_FILTER_RESOURCE', selectedResourceId.value)
  store.commit('bookings/SET_FILTER_DATE', selectedDate.value)
  store.dispatch('ui/openBookingDialog')
}

function editBooking(booking) {
  store.dispatch('ui/openBookingDialog', booking)
}

function cancelBooking(id) {
  store.dispatch('bookings/remove', id)
  store.dispatch('ui/showSnackbar', { message: 'Бронирование отменено', color: 'warning' })
}

function exportToCalendar(booking) {
  const participants = [booking.organizerEmail, ...booking.participants].filter(Boolean).join(',')
  store.dispatch('ui/showSnackbar', {
    message: `Событие «${booking.title}» синхронизировано с календарями: ${participants}`,
    color: 'info',
  })
  store.dispatch('ui/addNotification', {
    type: 'info',
    title: 'Синхронизация календаря',
    message: `ICS-файл для «${booking.title}» отправлен участникам`,
    participants: [booking.organizerEmail, ...booking.participants],
  })
}
</script>

<template>
  <v-container fluid class="py-6 app-background">
    <v-row>
      <v-col cols="12">
        <div class="d-flex flex-wrap align-center ga-3 mb-4">
          <div>
            <h1 class="text-h5 font-weight-bold">Календарь бронирований</h1>
            <p class="text-body-2 text-muted mb-0">
              Просмотр занятости ресурсов и создание бронирований
            </p>
          </div>
          <v-spacer />
          <v-btn color="primary" class="app-header__cta" prepend-icon="mdi-plus" rounded="pill" @click="openBooking">
            Новое бронирование
          </v-btn>
        </div>
      </v-col>
    </v-row>

    <v-row align="start">
      <v-col cols="12" md="4" lg="3">
        <v-card variant="flat" class="glass-card">
          <v-card-title class="text-body-1">Выберите дату</v-card-title>
          <v-card-text class="glass-date-picker d-flex justify-center pa-2">
            <v-date-picker
              :model-value="pickerDate"
              color="primary"
              hide-header
              show-adjacent-months
              @update:model-value="selectDate"
            />
          </v-card-text>
          <v-divider />
          <v-card-text>
            <p class="text-subtitle-2 font-weight-bold mb-2">{{ formatDateRu(selectedDate) }}</p>
            <p class="text-caption text-muted">
              Всего броней на этот день: {{ bookingsForDay.length }}
            </p>
          </v-card-text>
        </v-card>

        <v-card variant="flat" class="glass-card mt-4">
          <v-card-title class="text-body-1">Ресурс</v-card-title>
          <v-list density="compact" bg-color="transparent">
            <v-list-item
              v-for="r in resources"
              :key="r.id"
              :active="selectedResourceId === r.id"
              rounded="lg"
              @click="selectedResourceId = r.id"
            >
              <template #prepend>
                <v-icon :icon="getTypeMeta(r.type).icon" size="small" />
              </template>
              <v-list-item-title>{{ r.name }}</v-list-item-title>
              <v-list-item-subtitle class="booking-subtitle">{{ r.responsible }}</v-list-item-subtitle>
            </v-list-item>
          </v-list>
        </v-card>
      </v-col>

      <v-col cols="12" md="8" lg="9">
        <DaySchedule
          v-if="selectedResourceId"
          :resource-id="selectedResourceId"
          :date="selectedDate"
        />

        <v-card v-if="bookingsForDay.length" variant="flat" class="glass-card mt-4 bookings-day-card">
          <v-card-title class="text-body-1 d-flex align-center">
            Все бронирования на {{ formatDateRu(selectedDate) }}
            <v-chip size="x-small" class="ms-2" color="primary" variant="tonal">
              {{ bookingsForDay.length }}
            </v-chip>
          </v-card-title>

          <v-list bg-color="transparent" class="pb-2">
            <v-list-item
              v-for="b in bookingsForDay"
              :key="b.id"
              rounded="lg"
              class="booking-list-item mb-1"
            >
              <template #prepend>
                <v-avatar color="primary" size="36">
                  <v-icon icon="mdi-calendar-clock" color="white" size="small" />
                </v-avatar>
              </template>

              <v-list-item-title class="booking-title">{{ b.title }}</v-list-item-title>
              <v-list-item-subtitle class="booking-subtitle">
                {{ store.getters['resources/byId'](b.resourceId)?.name }}
                · {{ b.startTime }}–{{ b.endTime }}
                · {{ b.organizer }}
              </v-list-item-subtitle>

              <template #append>
                <div class="d-flex flex-wrap ga-1 justify-end">
                  <v-btn
                    size="small"
                    variant="tonal"
                    icon="mdi-pencil"
                    title="Изменить"
                    @click="editBooking(b)"
                  />
                  <v-btn
                    size="small"
                    variant="tonal"
                    icon="mdi-calendar-sync"
                    title="Синхронизировать"
                    @click="exportToCalendar(b)"
                  />
                  <v-btn
                    size="small"
                    color="error"
                    variant="tonal"
                    icon="mdi-delete"
                    title="Отменить"
                    @click="cancelBooking(b.id)"
                  />
                </div>
              </template>
            </v-list-item>
          </v-list>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>
