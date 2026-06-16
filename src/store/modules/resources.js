import { SEED_RESOURCES } from '../../utils/booking'

let nextId = SEED_RESOURCES.length + 1

export default {
  namespaced: true,

  state: () => ({
    items: [...SEED_RESOURCES],
  }),

  getters: {
    all: (state) => state.items,

    byId: (state) => (id) => state.items.find((r) => r.id === Number(id)),

    count: (state) => state.items.length,

    sorted: (state) => [...state.items].sort((a, b) => a.name.localeCompare(b.name, 'ru')),
  },

  mutations: {
    ADD(state, resource) {
      state.items.push({ ...resource, id: nextId++ })
    },

    UPDATE(state, resource) {
      const index = state.items.findIndex((r) => r.id === resource.id)
      if (index !== -1) state.items.splice(index, 1, resource)
    },

    REMOVE(state, id) {
      state.items = state.items.filter((r) => r.id !== id)
    },

    SET_ALL(state, items) {
      state.items = items
      const maxId = items.reduce((max, r) => Math.max(max, r.id), 0)
      nextId = maxId + 1
    },
  },

  actions: {
    reset({ commit }) {
      commit('SET_ALL', [...SEED_RESOURCES])
    },

    add({ commit, dispatch }, payload) {
      commit('ADD', payload)
      dispatch(
        'ui/addNotification',
        {
          type: 'success',
          title: 'Ресурс добавлен',
          message: `«${payload.name}» доступен для бронирования`,
        },
        { root: true },
      )
    },

    update({ commit, dispatch }, payload) {
      commit('UPDATE', payload)
      dispatch(
        'ui/addNotification',
        {
          type: 'info',
          title: 'Ресурс обновлён',
          message: `Изменения сохранены для «${payload.name}»`,
        },
        { root: true },
      )
    },

    remove({ commit, dispatch, rootState }, id) {
      const resource = rootState.resources.items.find((r) => r.id === id)
      commit('REMOVE', id)
      dispatch('bookings/removeByResource', id, { root: true })
      if (resource) {
        dispatch(
          'ui/addNotification',
          {
            type: 'warning',
            title: 'Ресурс удалён',
            message: `«${resource.name}» и связанные брони сняты`,
          },
          { root: true },
        )
      }
    },
  },
}
