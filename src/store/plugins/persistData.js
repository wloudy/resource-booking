const STORAGE_KEY = 'resource-booking-data'

export default function persistData(store) {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved) {
    try {
      const { resources, bookings } = JSON.parse(saved)
      if (resources?.length) store.commit('resources/SET_ALL', resources)
      if (bookings?.length) store.commit('bookings/SET_ALL', bookings)
    } catch {
      /* ignore corrupt data */
    }
  }

  store.subscribe((_mutation, state) => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        resources: state.resources.items,
        bookings: state.bookings.items,
      }),
    )
  })
}
