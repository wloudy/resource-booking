<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'
import { getTypeMeta } from '../utils/booking'

const store = useStore()

const resources = computed(() => store.getters['resources/sorted'])

function addResource() {
  store.dispatch('ui/openResourceDialog')
}

function editResource(resource) {
  store.dispatch('ui/openResourceDialog', resource)
}

function deleteResource(resource) {
  if (confirm(`Удалить ресурс «${resource.name}» и все связанные брони?`)) {
    store.dispatch('resources/remove', resource.id)
  }
}

function bookingsCount(resourceId) {
  return store.state.bookings.items.filter((b) => b.resourceId === resourceId).length
}
</script>

<template>
  <v-container class="py-6 app-background">
    <div class="d-flex flex-wrap align-center ga-3 mb-6">
      <div>
        <h1 class="text-h5 font-weight-bold">Управление ресурсами</h1>
        <p class="text-body-2 text-muted mb-0">
          Добавление, редактирование и назначение ответственных
        </p>
      </div>
      <v-spacer />
      <v-btn color="primary" class="app-header__cta" prepend-icon="mdi-plus" rounded="pill" @click="addResource">Добавить ресурс</v-btn>
    </div>

    <v-row>
      <v-col v-for="r in resources" :key="r.id" cols="12" sm="6" lg="4">
        <v-card variant="flat" class="glass-card h-100">
          <v-card-item>
            <template #prepend>
              <v-avatar :color="getTypeMeta(r.type).icon ? 'primary' : 'grey'" variant="tonal">
                <v-icon :icon="getTypeMeta(r.type).icon" />
              </v-avatar>
            </template>
            <v-card-title class="text-body-1">{{ r.name }}</v-card-title>
            <v-card-subtitle>{{ getTypeMeta(r.type).label }}</v-card-subtitle>
          </v-card-item>

          <v-card-text>
            <p class="text-body-2 mb-3">{{ r.description || '—' }}</p>
            <div class="d-flex align-center mb-1">
              <v-icon icon="mdi-account-tie" size="small" class="me-2" />
              <span class="text-body-2">{{ r.responsible }}</span>
            </div>
            <div v-if="r.responsibleEmail" class="d-flex align-center mb-2">
              <v-icon icon="mdi-email" size="small" class="me-2" />
              <span class="text-caption">{{ r.responsibleEmail }}</span>
            </div>
            <v-chip size="small" variant="tonal" prepend-icon="mdi-calendar-multiple">
              {{ bookingsCount(r.id) }} броней
            </v-chip>
          </v-card-text>

          <v-card-actions>
            <v-btn size="small" variant="text" prepend-icon="mdi-pencil" @click="editResource(r)">
              Изменить
            </v-btn>
            <v-spacer />
            <v-btn size="small" color="error" variant="text" prepend-icon="mdi-delete" @click="deleteResource(r)">
              Удалить
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <v-empty-state
      v-if="!resources.length"
      icon="mdi-office-building-remove"
      title="Нет ресурсов"
      text="Добавьте первый общий ресурс для бронирования"
    >
      <template #actions>
        <v-btn color="primary" @click="addResource">Добавить ресурс</v-btn>
      </template>
    </v-empty-state>
  </v-container>
</template>
