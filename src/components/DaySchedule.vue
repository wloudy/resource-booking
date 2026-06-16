<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'
import { WORK_HOURS, formatDateRu, getTypeMeta } from '../utils/booking'

const props = defineProps({
  resourceId: { type: Number, required: true },
  date: { type: String, required: true },
})

const store = useStore()

const resource = computed(() => store.getters['resources/byId'](props.resourceId))
const bookings = computed(() => store.getters['bookings/forResourceOnDate'](props.resourceId, props.date))

const hours = computed(() => {
  const list = []
  for (let h = WORK_HOURS.start; h < WORK_HOURS.end; h++) {
    list.push(`${String(h).padStart(2, '0')}:00`)
  }
  return list
})

function bookingAtHour(hour) {
  const hourStart = hour
  const hourEnd = `${String(parseInt(hour) + 1).padStart(2, '0')}:00`
  return bookings.value.filter((b) => {
    return b.startTime < hourEnd && b.endTime > hourStart
  })
}

function openBooking(booking) {
  store.dispatch('ui/openBookingDialog', booking)
}

function openNewAt(hour) {
  store.commit('bookings/SET_FILTER_RESOURCE', props.resourceId)
  store.commit('bookings/SET_FILTER_DATE', props.date)
  store.dispatch('ui/openBookingDialog', null)
  void hour
}
</script>

<template>
  <v-card variant="flat" class="glass-card h-100">
    <v-card-title class="d-flex align-center text-body-1 py-3">
      <v-icon :icon="getTypeMeta(resource?.type).icon" class="me-2" size="small" />
      {{ resource?.name }}
      <v-spacer />
      <v-chip size="x-small" variant="tonal">{{ bookings.length }} броней</v-chip>
    </v-card-title>

    <v-divider />

    <v-card-text class="pa-0 schedule-scroll">
      <div v-for="hour in hours" :key="hour" class="d-flex border-b px-3 py-2 schedule-row">
        <span class="timeline-hour me-3 pt-1">{{ hour }}</span>
        <div class="flex-grow-1">
          <v-chip
            v-for="b in bookingAtHour(hour)"
            :key="b.id"
            color="primary"
            variant="flat"
            size="small"
            class="booking-slot me-1 mb-1"
            prepend-icon="mdi-calendar"
            @click="openBooking(b)"
          >
            {{ b.title }} ({{ b.startTime }}–{{ b.endTime }})
          </v-chip>
          <v-btn
            v-if="!bookingAtHour(hour).length"
            size="x-small"
            variant="text"
            icon="mdi-plus"
            @click="openNewAt(hour)"
          />
        </div>
      </div>
    </v-card-text>
  </v-card>
</template>
