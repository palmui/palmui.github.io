# TimeSlotPicker и AppointmentBooking

Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css` и `@palmui/booking/styles.css`. Для `AppointmentBooking` также нужны `@palmui/date-picker/styles.css` и `@palmui/popover/dropdown-menu.css`.

`TimeSlotPicker` показывает доступное время сеткой или списком. Нативные радиокнопки поддерживают выбор стрелками и пропускают недоступные варианты. Передайте `name`, чтобы выбранный ID отправлялся с формой.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { TimeSlotPicker } from '@palmui/vue-booking'

const selected = ref<string | null>(null)
const slots = [
  { id: '09:00', label: '09:00' },
  { id: '09:30', label: '09:30', disabled: true },
  { id: '10:00', label: '10:00' },
]
</script>

<template>
  <TimeSlotPicker v-model="selected" :slots="slots" name="time" :columns="3" required />
</template>
```

- `v-model` хранит уникальный ID слота или `null`.
- `layout` принимает `grid` или `list`. `columns` задаёт до шести колонок при достаточной ширине.
- `variant="soft"` задаёт мягкую заливку выбранного слота. `variant="solid"` включает сплошную акцентную заливку.
- `#slot="{ slot, selected }"` задаёт содержимое подписи. Передавайте текст и декоративные элементы, поскольку сама карточка уже управляет радиокнопкой.
- `label`, `emptyLabel` и `unavailableLabel` настраивают подписи. `form` связывает компонент с внешней формой по ID.

## AppointmentBooking

`AppointmentBooking` объединяет недельную ленту, месячный календарь и `TimeSlotPicker`. Передайте `days` с датами в формате `YYYY-MM-DD` и списком слотов на каждую дату. Даты, для которых нет доступного времени, недоступны для выбора в обоих режимах. При выборе другой даты ID ранее выбранного слота сбрасывается.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { AppointmentBooking, type AppointmentRequest, type AppointmentSelection } from '@palmui/vue-booking'

const selection = ref<AppointmentSelection | null>(null)
const days = [
  { date: '2026-11-16', slots: [{ id: '09:00', label: '09:00' }] },
  { date: '2026-11-18', slots: [{ id: '10:30', label: '10:30' }] },
]
const request = ref<AppointmentRequest>()
</script>

<template>
  <AppointmentBooking
    v-model="selection"
    view="week"
    :days="days"
    @confirm="request = $event"
  />
</template>
```

- `v-model` хранит `{ date, slotId }` или `null`. `initialDate` задаёт начальный период до выбора даты.
- `view` задаёт недельную ленту (`week`) или месячный календарь (`month`). `showConfirm` управляет отображением подтверждения.
- `weekStartsOn` задаёт первый день недели от `0` (воскресенье) до `6` (суббота). По умолчанию это понедельник.
- `locale` форматирует календарные подписи. `labels` заменяет отдельные подписи, а `#slot` настраивает карточки времени.
- `confirm` передаёт приложению дату, слот и значение опционального `timeZone`. Этот параметр используется в данных подтверждения. Приложение поставляет даты и подписи в часовом поясе расписания, обрабатывает подтверждение и передаёт состояние через `pending` и `error`.

## Vanilla JavaScript

```js
import { mountAppointmentBooking } from '@palmui/booking'
const booking = mountAppointmentBooking(document.querySelector('#booking'), {
  days: [{ date: '2026-11-16', slots: [{ id: '09:00', label: '09:00' }] }],
  onChange: selection => console.log(selection),
  onConfirm: request => console.log(request),
})
// booking.update({ pending: true })
// booking.destroy()
```

Для самостоятельных слотов используйте `mountTimeSlotPicker`. Программные обновления не отправляют пользовательские события; подтверждение лишь возвращает запрос приложению и не бронирует время автоматически.
