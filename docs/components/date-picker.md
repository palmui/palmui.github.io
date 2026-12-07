# DatePicker, TimePicker и PeriodPicker

Vue-компоненты экспортируются из `@palmui/vue-date-picker`, независимые Vanilla-поля — из `@palmui/date-picker`.

Подключите общие токены и стили, а также `@palmui/date-picker/styles.css` и `@palmui/popover/dropdown-menu.css`. Календарный движок `@shelamkoff/date-picker` 0.1.0 устанавливается из проверенного архива независимого пакета.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { DatePicker, TimePicker, PeriodPicker, type CalendarRange } from '@palmui/vue-date-picker'

const range = shallowRef<CalendarRange>({ start: null, end: null })
const time = shallowRef<string | null>('09:30')
const period = shallowRef<string | null>('2026-11')
</script>

<template>
  <DatePicker v-model="range" label="Период" format="iso"
    :options="{ view: 'calendar', mode: 'range', months: 2, presets: true, confirm: true, locale: 'ru' }" />
  <TimePicker v-model="time" label="Время" :options="{ minuteStep: 15, locale: 'ru' }" />
  <PeriodPicker v-model="period" label="Месяц" :options="{ precision: 'month', locale: 'ru' }" />
</template>
```

- DatePicker поддерживает календарь и колёса, выбор одной даты, нескольких дат или диапазона. Для одной даты `enableTime` добавляет время.
- `name` и `form` связывают скрытые сериализованные значения с формой. Некорректный черновик не заменяет подтверждённое значение.
- `confirm` в режиме диапазона требует применения выбора; Escape и Cancel отменяют черновик. `presets` задаёт готовые диапазоны.
- TimePicker хранит HH:mm или null; PeriodPicker хранит YYYY-MM, YYYY или null.
- CalendarDatePicker остаётся доступным Vue-адаптером, но для новых примеров предпочтителен DatePicker с `view: 'calendar'`.

## Vanilla JavaScript

```js
import { mountDatePickerField, mountTimePickerField, mountPeriodPickerField } from '@palmui/date-picker'
const date = mountDatePickerField(document.querySelector('#date'), {
  name: 'date', label: 'Дата', format: 'iso',
  value: new Date(2026, 10, 16),
  options: { view: 'calendar', locale: 'ru', clearable: true },
  onChange: (value, reason) => console.log(value, reason),
})
// date.update({ value: new Date(2026, 10, 20) })
// date.destroy()
```

Все три поля имеют `value`, `update`, `show`, `close`, `focus` и `destroy`. Даты передаются как локальные календарные значения, а не как строки UTC. Низкоуровневые mountCalendarDatePicker, mountWheelDatePicker, mountTimePicker и mountPeriodPicker сохраняют собственный интерфейс движка.
