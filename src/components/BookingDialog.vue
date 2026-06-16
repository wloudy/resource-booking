<script setup>
import { ref, computed, watch } from 'vue'
import { useStore } from 'vuex'
import { todayIso } from '../utils/booking'

const props = defineProps({
  modelValue: Boolean,
})

const emit = defineEmits(['update:modelValue'])

const store = useStore()

const form = ref(emptyForm())
const participantsText = ref('')
const conflictPreview = ref(null)

const resources = computed(() => store.getters['resources/sorted'])
const editing = computed(() => store.state.ui.editingBooking)

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const wouldConflict = computed(() => {
  if (!form.value.resourceId || !form.value.date || !form.value.startTime || !form.value.endTime) {
    return false
  }
  return store.getters['bookings/hasConflict']({
    resourceId: Number(form.value.resourceId),
    date: form.value.date,
    startTime: form.value.startTime,
    endTime: form.value.endTime,
    excludeId: editing.value?.id ?? null,
  })
})

function emptyForm() {
  return {
    resourceId: null,
    title: '',
    date: todayIso(),
    startTime: '10:00',
    endTime: '11:00',
    organizer: 'Козлов Дмитрий',
    organizerEmail: 'kozlov@company.ru',
    participants: [],
    note: '',
  }
}

function resetForm() {
  if (editing.value) {
    form.value = { ...editing.value }
    participantsText.value = editing.value.participants.join(', ')
  } else {
    form.value = emptyForm()
    if (store.state.bookings.filterResourceId) {
      form.value.resourceId = store.state.bookings.filterResourceId
    }
    if (store.state.bookings.filterDate) {
      form.value.date = store.state.bookings.filterDate
    }
    participantsText.value = ''
  }
  conflictPreview.value = null
}

watch(
  () => props.modelValue,
  (open) => open && resetForm(),
)

watch(wouldConflict, (val) => {
  if (val) {
    const list = store.getters['bookings/forResourceOnDate'](
      Number(form.value.resourceId),
      form.value.date,
    )
    conflictPreview.value = list.find((b) =>
      store.getters['bookings/hasConflict']({
        resourceId: Number(form.value.resourceId),
        date: form.value.date,
        startTime: form.value.startTime,
        endTime: form.value.endTime,
        excludeId: editing.value?.id ?? null,
      }),
    )
  } else {
    conflictPreview.value = null
  }
})

async function submit() {
  const payload = {
    ...form.value,
    resourceId: Number(form.value.resourceId),
    participants: participantsText.value
      .split(/[,;\s]+/)
      .map((s) => s.trim())
      .filter(Boolean),
  }

  let result
  if (editing.value) {
    result = await store.dispatch('bookings/update', { ...payload, id: editing.value.id })
  } else {
    result = await store.dispatch('bookings/create', payload)
  }

  if (result?.ok) {
    dialogVisible.value = false
    store.dispatch('ui/closeBookingDialog')
  }
}

function close() {
  dialogVisible.value = false
  store.dispatch('ui/closeBookingDialog')
}
</script>

<template>
  <v-dialog v-model="dialogVisible" max-width="560" persistent>
    <v-card class="glass-card">
      <v-card-title class="d-flex align-center">
        <v-icon :icon="editing ? 'mdi-pencil' : 'mdi-calendar-plus'" class="me-2" />
        {{ editing ? 'Редактировать бронирование' : 'Новое бронирование' }}
      </v-card-title>

      <v-card-text>
        <v-alert
          v-if="wouldConflict"
          type="error"
          variant="tonal"
          density="compact"
          class="mb-4"
          icon="mdi-alert-circle"
        >
          Конфликт времени!
          <span v-if="conflictPreview">
            Пересечение с «{{ conflictPreview.title }}» ({{ conflictPreview.startTime }}–{{
              conflictPreview.endTime
            }})
          </span>
        </v-alert>

        <v-select
          v-model="form.resourceId"
          :items="resources"
          item-title="name"
          item-value="id"
          label="Ресурс *"
          prepend-inner-icon="mdi-office-building"
          class="mb-2"
        />

        <v-text-field v-model="form.title" label="Название *" prepend-inner-icon="mdi-text" class="mb-2" />

        <v-row dense>
          <v-col cols="12" sm="6">
            <v-text-field v-model="form.date" label="Дата *" type="date" prepend-inner-icon="mdi-calendar" />
          </v-col>
          <v-col cols="6" sm="3">
            <v-text-field v-model="form.startTime" label="Начало *" type="time" />
          </v-col>
          <v-col cols="6" sm="3">
            <v-text-field v-model="form.endTime" label="Конец *" type="time" />
          </v-col>
        </v-row>

        <v-text-field
          v-model="form.organizer"
          label="Организатор"
          prepend-inner-icon="mdi-account"
          class="mb-2"
        />
        <v-text-field
          v-model="form.organizerEmail"
          label="Email организатора"
          type="email"
          prepend-inner-icon="mdi-email"
          class="mb-2"
        />
        <v-text-field
          v-model="participantsText"
          label="Участники (email через запятую)"
          prepend-inner-icon="mdi-account-group"
          hint="Все участники получат уведомление о бронировании"
          persistent-hint
          class="mb-2"
        />
        <v-textarea v-model="form.note" label="Комментарий" rows="2" prepend-inner-icon="mdi-note-text" />
      </v-card-text>

      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="close">Отмена</v-btn>
        <v-btn
          color="primary"
          variant="flat"
          :disabled="!form.resourceId || !form.title || !form.date || wouldConflict"
          @click="submit"
        >
          {{ editing ? 'Сохранить' : 'Забронировать' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
