export const RESOURCE_TYPES = [
  { value: 'room', label: 'Конференц-зал', icon: 'mdi-meeting-room' },
  { value: 'photo', label: 'Фотограф', icon: 'mdi-camera' },
  { value: 'equipment', label: 'Оборудование', icon: 'mdi-tools' },
  { value: 'vehicle', label: 'Транспорт', icon: 'mdi-car' },
  { value: 'other', label: 'Другое', icon: 'mdi-dots-horizontal' },
]

export const WORK_HOURS = { start: 8, end: 20 }

export function timeToMinutes(time) {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

export function minutesToTime(minutes) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function timesOverlap(startA, endA, startB, endB) {
  const a1 = timeToMinutes(startA)
  const a2 = timeToMinutes(endA)
  const b1 = timeToMinutes(startB)
  const b2 = timeToMinutes(endB)
  return a1 < b2 && b1 < a2
}

export function isoToLocalDate(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function localDateToIso(date) {
  if (!date) return todayIso()
  const d = date instanceof Date ? date : new Date(date)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function formatDateRu(isoDate) {
  return isoToLocalDate(isoDate).toLocaleDateString('ru-RU', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function todayIso() {
  return localDateToIso(new Date())
}

export const SEED_RESOURCES = [
  {
    id: 1,
    name: 'Конференц-зал «Альфа»',
    type: 'room',
    description: 'До 12 человек, проектор, доска',
    responsible: 'Иванова Мария',
    responsibleEmail: 'ivanova@company.ru',
  },
  {
    id: 2,
    name: 'Студия фото',
    type: 'photo',
    description: 'Фотограф Петров, студия на 3 этаже',
    responsible: 'Петров Алексей',
    responsibleEmail: 'petrov@company.ru',
  },
  {
    id: 3,
    name: 'Проектор Epson',
    type: 'equipment',
    description: 'Full HD, HDMI, кейс для переноски',
    responsible: 'Сидорова Елена',
    responsibleEmail: 'sidorova@company.ru',
  },
  {
    id: 4,
    name: 'Переговорная «Бета»',
    type: 'room',
    description: 'До 6 человек, видеоконференция',
    responsible: 'Иванова Мария',
    responsibleEmail: 'ivanova@company.ru',
  },
]

export const SEED_BOOKINGS = [
  {
    id: 1,
    resourceId: 1,
    title: 'Планёрка отдела продаж',
    date: todayIso(),
    startTime: '10:00',
    endTime: '11:00',
    organizer: 'Козлов Дмитрий',
    organizerEmail: 'kozlov@company.ru',
    participants: ['petrov@company.ru', 'sidorova@company.ru'],
    note: 'Подготовить отчёт Q2',
  },
  {
    id: 2,
    resourceId: 2,
    title: 'Корпоративные портреты',
    date: todayIso(),
    startTime: '14:00',
    endTime: '16:00',
    organizer: 'Новикова Анна',
    organizerEmail: 'novikova@company.ru',
    participants: ['petrov@company.ru'],
    note: '',
  },
]

export function getTypeMeta(type) {
  return RESOURCE_TYPES.find((t) => t.value === type) || RESOURCE_TYPES[4]
}
