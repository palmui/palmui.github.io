# DatePicker, TimePicker и PeriodPicker

Vue-компоненты экспортируются из `@palmui/vue-date-picker`, независимые Vanilla-поля — из `@palmui/date-picker`.

Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css`, `@palmui/date-picker/styles.css` и `@palmui/popover/dropdown-menu.css`. Адаптер требует `@shelamkoff/date-picker` версии `^0.2.0`. Галерея собирает версию `0.2.0` из [закреплённой ревизии движка](https://github.com/Shelamkoff/date-picker/tree/96a56259e1fb91c1c69c913c2ef36fdb3c817c8c).

Чтобы установить ту же сборку, в отдельном каталоге выполните следующие команды.

```sh
git clone https://github.com/Shelamkoff/date-picker.git
cd date-picker
git checkout --detach 96a56259e1fb91c1c69c913c2ef36fdb3c817c8c
npm ci --ignore-scripts
npm pack
```

В проекте приложения выполните `npm install /path/to/date-picker/shelamkoff-date-picker-0.2.0.tgz`, указав путь к собранному архиву.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { DatePicker, TimePicker, PeriodPicker, type CalendarRange } from '@palmui/vue-date-picker'

const range = shallowRef<CalendarRange>({ start: null, end: null })
const time = shallowRef<string | null>('09:30')
const period = shallowRef<string | null>('2026-11')
</script>

<template>
  <DatePicker :model-value="range" @update:model-value="range = $event ?? { start: null, end: null }" label="Период" format="iso"
    :options="{ view: 'calendar', mode: 'range', months: 2, presets: true, confirm: true, locale: 'ru' }" />
  <TimePicker :model-value="time" @update:model-value="time = $event ?? null" label="Время" :options="{ minuteStep: 15, locale: 'ru' }" />
  <PeriodPicker :model-value="period" @update:model-value="period = $event ?? null" label="Месяц" :options="{ precision: 'month', locale: 'ru' }" />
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
