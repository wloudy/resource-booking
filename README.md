# БрониРесурс — бронирование общих ресурсов

Учебный проект: сервис бронирования общих ресурсов (конференц-залы, фотографы, оборудование) с **Vue 3**, **Vue Router 4**, **Vuex 4** и **Vuetify 4**.

## Возможности

- **Календарь** — выбор даты, расписание ресурса по часам, создание брони
- **Бронирования** — список, редактирование и отмена
- **Ресурсы** — добавление, редактирование, удаление, ответственный
- **Конфликты** — проверка пересечения времени, предупреждение при двойном бронировании
- **Уведомления** — оповещение участников (панель + snackbar)
- **Синхронизация** — имитация отправки в календари участников

## Маршруты (Vue Router)

| Путь | Имя (`name`) | Страница |
|------|----------------|----------|
| `/` | `calendar` | Календарь |
| `/bookings` | `bookings` | Бронирования |
| `/resources` | `resources` | Ресурсы |

## Vuex (store)

Два **именованных модуля** в `src/store/`:

### `resources`

| Тип | Примеры |
|-----|---------|
| **state** | `items[]` |
| **getters** | `all`, `byId`, `sorted` |
| **mutations** | `ADD`, `UPDATE`, `REMOVE` |
| **actions** | `add`, `update`, `remove` |

### `bookings`

| Тип | Примеры |
|-----|---------|
| **state** | `items[]`, `filterResourceId`, `filterDate` |
| **getters** | `forResourceOnDate`, `hasConflict`, `upcoming` |
| **mutations** | `ADD`, `UPDATE`, `REMOVE` |
| **actions** | `create`, `update`, `remove` (с проверкой конфликтов) |

### `ui`

| Тип | Примеры |
|-----|---------|
| **state** | `bookingDialogOpen`, `snackbar`, `notifications[]` |
| **actions** | `openBookingDialog`, `showSnackbar`, `addNotification` |

### Plugin

`persistData` — сохраняет ресурсы и брони в `localStorage`.

## Запуск

```bash
npm install --ignore-scripts
npm run dev
```

Если `npm run dev` падает с ошибкой про Python:

```bash
node node_modules/vite/bin/vite.js
```

Откройте адрес из терминала (обычно http://localhost:5173).

Сборка: `npm run build`

## Публикация на GitHub

1. Создайте **публичный** репозиторий на github.com/new (например, `resource-booking`).
2. В папке проекта выполните:

```bash
git init
git add .
git commit -m "БрониРесурс: Vue Router + Vuex + Vuetify"
git branch -M main
git remote add origin https://github.com/ВАШ_ЛОГИН/resource-booking.git
git push -u origin main
```

> Репозиторий должен быть **public**, иначе проверяющий не откроет ссылку.

## Структура

```
src/
├── store/
│   ├── index.js
│   ├── modules/resources.js
│   ├── modules/bookings.js
│   ├── modules/ui.js
│   └── plugins/persistData.js
├── router/index.js
├── views/CalendarView.vue, BookingsView.vue, ResourcesView.vue
└── components/BookingDialog.vue, ResourceFormDialog.vue, ...
```

## Стек

- Vue 3
- Vue Router 4
- Vuex 4
- Vuetify 4
- Vite
