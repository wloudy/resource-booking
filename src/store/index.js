import { createStore } from 'vuex'
import resources from './modules/resources'
import bookings from './modules/bookings'
import ui from './modules/ui'
import persistData from './plugins/persistData'

export default createStore({
  modules: {
    resources,
    bookings,
    ui,
  },
  plugins: [persistData],
})
