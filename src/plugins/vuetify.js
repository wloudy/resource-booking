import { createVuetify } from 'vuetify'
import { ru } from 'vuetify/locale'

const savedTheme =
  typeof localStorage !== 'undefined'
    ? localStorage.getItem('booking-theme') || 'bookingLight'
    : 'bookingLight'

export default createVuetify({
  locale: {
    locale: 'ru',
    fallback: 'en',
    messages: { ru },
  },
  theme: {
    defaultTheme: savedTheme,
    themes: {
      bookingLight: {
        dark: false,
        colors: {
          background: '#eef2ff',
          surface: '#ffffff',
          'surface-bright': '#ffffff',
          'on-background': '#1e293b',
          'on-surface': '#1e293b',
          'on-surface-variant': '#475569',
          primary: '#4361ee',
          'on-primary': '#ffffff',
          secondary: '#748ffc',
          accent: '#4dabf7',
          error: '#fa5252',
          info: '#22b8cf',
          success: '#40c057',
          warning: '#fab005',
        },
      },
      bookingDark: {
        dark: true,
        colors: {
          background: '#0a0f1e',
          surface: '#161e32',
          'surface-bright': '#1c2540',
          'on-background': '#f1f5f9',
          'on-surface': '#f1f5f9',
          'on-surface-variant': '#cbd5e1',
          primary: '#8b9cff',
          'on-primary': '#0a0f1e',
          secondary: '#a5b4fc',
          accent: '#67e8f9',
          error: '#ff8787',
          info: '#5eead4',
          success: '#69db7c',
          warning: '#ffd43b',
        },
      },
    },
  },
})
