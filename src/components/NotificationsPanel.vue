<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'

const store = useStore()

const open = computed({
  get: () => store.state.ui.notificationsPanelOpen,
  set: (v) => store.commit('ui/SET_NOTIFICATIONS_PANEL', v),
})

const notifications = computed(() => store.state.ui.notifications)

const typeIcon = {
  booking: 'mdi-calendar-check',
  success: 'mdi-check-circle',
  info: 'mdi-information',
  warning: 'mdi-alert',
}

const typeColor = {
  booking: 'primary',
  success: 'success',
  info: 'info',
  warning: 'warning',
}

function formatTime(iso) {
  return new Date(iso).toLocaleString('ru-RU', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function close() {
  store.commit('ui/SET_NOTIFICATIONS_PANEL', false)
  store.dispatch('ui/markAllRead')
}

function clearAll() {
  store.commit('ui/CLEAR_NOTIFICATIONS')
}
</script>

<template>
  <v-navigation-drawer v-model="open" location="right" temporary width="380" class="glass-drawer">
    <v-toolbar density="compact" color="surface">
      <v-toolbar-title class="text-body-1 font-weight-bold">Уведомления</v-toolbar-title>
      <v-spacer />
      <v-btn v-if="notifications.length" icon="mdi-delete-sweep" size="small" @click="clearAll" />
      <v-btn icon="mdi-close" size="small" @click="close" />
    </v-toolbar>

    <v-list v-if="notifications.length" lines="three">
      <v-list-item
        v-for="item in notifications"
        :key="item.id"
        :class="{ 'bg-blue-lighten-5': !item.read }"
      >
        <template #prepend>
          <v-avatar :color="typeColor[item.type] || 'grey'" size="36">
            <v-icon :icon="typeIcon[item.type] || 'mdi-bell'" color="white" size="small" />
          </v-avatar>
        </template>

        <v-list-item-title class="font-weight-medium">{{ item.title }}</v-list-item-title>
        <v-list-item-subtitle>{{ item.message }}</v-list-item-subtitle>

        <template v-if="item.participants?.length" #append>
          <v-tooltip location="left">
            <template #activator="{ props }">
              <v-chip v-bind="props" size="x-small" prepend-icon="mdi-email-sync">
                {{ item.participants.length }}
              </v-chip>
            </template>
            Синхронизация с календарём: {{ item.participants.join(', ') }}
          </v-tooltip>
        </template>

        <div class="text-caption text-muted mt-1">{{ formatTime(item.createdAt) }}</div>
      </v-list-item>
    </v-list>

    <div v-else class="pa-8 text-center text-muted">
      <v-icon icon="mdi-bell-off-outline" size="48" class="mb-3" />
      <p>Нет уведомлений</p>
    </div>
  </v-navigation-drawer>
</template>
