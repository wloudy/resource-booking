import { SEED_BOOKINGS, timesOverlap, todayIso } from '../../utils/booking'

let nextId = SEED_BOOKINGS.length + 1

function findConflict(state, { resourceId, date, startTime, endTime, excludeId = null }) {
  return state.items.find(
    (b) =>
      b.resourceId === resourceId &&
      b.date === date &&
      b.id !== excludeId &&
      timesOverlap(startTime, endTime, b.startTime, b.endTime),
  )
}

export default {
  namespaced: true,

  state: () => ({
    items: [...SEED_BOOKINGS],
    filterResourceId: null,
    filterDate: null,
  }),

  getters: {
    all: (state) => state.items,

    count: (state) => state.items.length,

    byId: (state) => (id) => state.items.find((b) => b.id === Number(id)),

    forResourceOnDate: (state) => (resourceId, date) =>
      state.items
        .filter((b) => b.resourceId === resourceId && b.date === date)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),

    forDate: (state) => (date) =>
      state.items
        .filter((b) => b.date === date)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),

    upcoming: (state) => {
      const today = new Date().toISOString().slice(0, 10)
      return [...state.items]
        .filter((b) => b.date >= today)
        .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`))
    },

    hasConflict:
      (state) =>
      ({ resourceId, date, startTime, endTime, excludeId = null }) =>
        Boolean(findConflict(state, { resourceId, date, startTime, endTime, excludeId })),
  },

  mutations: {
    ADD(state, booking) {
      state.items.push({ ...booking, id: nextId++ })
    },

    UPDATE(state, booking) {
      const index = state.items.findIndex((b) => b.id === booking.id)
      if (index !== -1) state.items.splice(index, 1, booking)
    },

    REMOVE(state, id) {
      state.items = state.items.filter((b) => b.id !== id)
    },

    REMOVE_BY_RESOURCE(state, resourceId) {
      state.items = state.items.filter((b) => b.resourceId !== resourceId)
    },

    SET_FILTER_RESOURCE(state, id) {
      state.filterResourceId = id
    },

    SET_FILTER_DATE(state, date) {
      state.filterDate = date
    },

    SET_ALL(state, items) {
      state.items = items
      const maxId = items.reduce((max, b) => Math.max(max, b.id), 0)
      nextId = maxId + 1
    },
  },

  actions: {
    reset({ commit }) {
      const bookings = SEED_BOOKINGS.map((b) => ({ ...b, date: todayIso() }))
      commit('SET_ALL', bookings)
    },

    create({ commit, dispatch, state, rootState }, payload) {
      const conflict = findConflict(state, payload)
      if (conflict) {
        dispatch(
          'ui/showSnackbar',
          {
            message: `Конфликт: ресурс занят ${conflict.startTime}–${conflict.endTime} («${conflict.title}»)`,
            color: 'error',
          },
          { root: true },
        )
        return { ok: false, conflict }
      }

      if (payload.startTime >= payload.endTime) {
        dispatch(
          'ui/showSnackbar',
          { message: 'Время окончания должно быть позже начала', color: 'error' },
          { root: true },
        )
        return { ok: false }
      }

      commit('ADD', payload)
      const resource = rootState.resources.items.find((r) => r.id === payload.resourceId)

      const participantList = [
        payload.organizerEmail,
        resource?.responsibleEmail,
        ...payload.participants,
      ].filter(Boolean)

      dispatch(
        'ui/addNotification',
        {
          type: 'booking',
          title: 'Новое бронирование',
          message: `«${payload.title}» — ${resource?.name || 'ресурс'}, ${payload.date} ${payload.startTime}–${payload.endTime}`,
          participants: [...new Set(participantList)],
        },
        { root: true },
      )

      dispatch(
        'ui/showSnackbar',
        {
          message: 'Бронирование создано. Участники уведомлены.',
          color: 'success',
        },
        { root: true },
      )

      return { ok: true }
    },

    update({ commit, dispatch, state, rootState }, payload) {
      const conflict = findConflict(state, { ...payload, excludeId: payload.id })
      if (conflict) {
        dispatch(
          'ui/showSnackbar',
          {
            message: `Конфликт с бронью «${conflict.title}» (${conflict.startTime}–${conflict.endTime})`,
            color: 'error',
          },
          { root: true },
        )
        return { ok: false, conflict }
      }

      commit('UPDATE', payload)
      const resource = rootState.resources.items.find((r) => r.id === payload.resourceId)
      dispatch(
        'ui/addNotification',
        {
          type: 'info',
          title: 'Бронирование изменено',
          message: `«${payload.title}» — ${resource?.name || 'ресурс'}`,
        },
        { root: true },
      )
      dispatch(
        'ui/showSnackbar',
        { message: 'Изменения сохранены', color: 'success' },
        { root: true },
      )
      return { ok: true }
    },

    remove({ commit, dispatch, state }, id) {
      const booking = state.items.find((b) => b.id === id)
      commit('REMOVE', id)
      if (booking) {
        dispatch(
          'ui/addNotification',
          {
            type: 'warning',
            title: 'Бронирование отменено',
            message: `«${booking.title}» на ${booking.date}`,
          },
          { root: true },
        )
      }
    },

    removeByResource({ commit }, resourceId) {
      commit('REMOVE_BY_RESOURCE', resourceId)
    },
  },
}
