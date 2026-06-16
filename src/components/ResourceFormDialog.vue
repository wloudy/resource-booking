<script setup>
import { ref, computed, watch } from 'vue'
import { useStore } from 'vuex'
import { RESOURCE_TYPES } from '../utils/booking'

const props = defineProps({
  modelValue: Boolean,
})

const emit = defineEmits(['update:modelValue'])

const store = useStore()

const form = ref(emptyForm())

const editing = computed(() => store.state.ui.editingResource)

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

function emptyForm() {
  return {
    name: '',
    type: 'room',
    description: '',
    responsible: '',
    responsibleEmail: '',
  }
}

function resetForm() {
  form.value = editing.value ? { ...editing.value } : emptyForm()
}

watch(
  () => props.modelValue,
  (open) => open && resetForm(),
)

function submit() {
  if (editing.value) {
    store.dispatch('resources/update', { ...form.value, id: editing.value.id })
  } else {
    store.dispatch('resources/add', { ...form.value })
  }
  dialogVisible.value = false
  store.dispatch('ui/closeResourceDialog')
}

function close() {
  dialogVisible.value = false
  store.dispatch('ui/closeResourceDialog')
}
</script>

<template>
  <v-dialog v-model="dialogVisible" max-width="520" persistent>
    <v-card class="glass-card">
      <v-card-title>
        {{ editing ? 'Редактировать ресурс' : 'Добавить ресурс' }}
      </v-card-title>

      <v-card-text>
        <v-text-field v-model="form.name" label="Название *" prepend-inner-icon="mdi-tag" class="mb-2" />
        <v-select
          v-model="form.type"
          :items="RESOURCE_TYPES"
          item-title="label"
          item-value="value"
          label="Тип"
          prepend-inner-icon="mdi-shape"
          class="mb-2"
        />
        <v-textarea v-model="form.description" label="Описание" rows="2" class="mb-2" />
        <v-text-field
          v-model="form.responsible"
          label="Ответственный *"
          prepend-inner-icon="mdi-account-tie"
          class="mb-2"
        />
        <v-text-field
          v-model="form.responsibleEmail"
          label="Email ответственного"
          type="email"
          prepend-inner-icon="mdi-email"
        />
      </v-card-text>

      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="close">Отмена</v-btn>
        <v-btn
          color="primary"
          variant="flat"
          :disabled="!form.name || !form.responsible"
          @click="submit"
        >
          {{ editing ? 'Сохранить' : 'Добавить' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
