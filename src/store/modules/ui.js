export default {
  namespaced: true,

  state: () => ({
    bookingDialogOpen: false,
    resourceDialogOpen: false,
    editingBooking: null,
    editingResource: null,
    snackbar: { visible: false, message: '', color: 'primary' },
    notifications: [],
    notificationsPanelOpen: false,
  }),

  getters: {
    unreadCount: (state) => state.notifications.filter((n) => !n.read).length,
  },

  mutations: {
    OPEN_BOOKING_DIALOG(state, booking = null) {
      state.editingBooking = booking
      state.bookingDialogOpen = true
    },

    CLOSE_BOOKING_DIALOG(state) {
      state.bookingDialogOpen = false
      state.editingBooking = null
    },

    OPEN_RESOURCE_DIALOG(state, resource = null) {
      state.editingResource = resource
      state.resourceDialogOpen = true
    },

    CLOSE_RESOURCE_DIALOG(state) {
      state.resourceDialogOpen = false
      state.editingResource = null
    },

    SHOW_SNACKBAR(state, { message, color = 'primary' }) {
      state.snackbar = { visible: true, message, color }
    },

    HIDE_SNACKBAR(state) {
      state.snackbar.visible = false
    },

    ADD_NOTIFICATION(state, notification) {
      state.notifications.unshift({
        id: Date.now(),
        read: false,
        createdAt: new Date().toISOString(),
        ...notification,
      })
    },

    MARK_ALL_READ(state) {
      state.notifications.forEach((n) => {
        n.read = true
      })
    },

    CLEAR_NOTIFICATIONS(state) {
      state.notifications = []
    },

    SET_NOTIFICATIONS_PANEL(state, open) {
      state.notificationsPanelOpen = open
    },
  },

  actions: {
    openBookingDialog({ commit }, booking = null) {
      commit('OPEN_BOOKING_DIALOG', booking)
    },

    closeBookingDialog({ commit }) {
      commit('CLOSE_BOOKING_DIALOG')
    },

    openResourceDialog({ commit }, resource = null) {
      commit('OPEN_RESOURCE_DIALOG', resource)
    },

    closeResourceDialog({ commit }) {
      commit('CLOSE_RESOURCE_DIALOG')
    },

    showSnackbar({ commit }, payload) {
      commit('SHOW_SNACKBAR', payload)
    },

    hideSnackbar({ commit }) {
      commit('HIDE_SNACKBAR')
    },

    addNotification({ commit }, payload) {
      commit('ADD_NOTIFICATION', payload)
    },

    markAllRead({ commit }) {
      commit('MARK_ALL_READ')
    },

    toggleNotificationsPanel({ commit, state }) {
      commit('SET_NOTIFICATIONS_PANEL', !state.notificationsPanelOpen)
      if (!state.notificationsPanelOpen) commit('MARK_ALL_READ')
    },

    resetDemoData({ dispatch }) {
      dispatch('resources/reset', null, { root: true })
      dispatch('bookings/reset', null, { root: true })
      dispatch('showSnackbar', {
        message: 'Демо-данные восстановлены',
        color: 'success',
      })
    },
  },
}
