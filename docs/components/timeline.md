# Timeline

`Timeline` показывает историю событий, ленту активности и этапы процесса. Варианты `simple`, `activity`, `feed` и `tracking` используют токены текущей темы.

```vue
<script setup lang="ts">
import { Timeline, type TimelineEvent } from '@palmui/vue-feedback'

const items: TimelineEvent[] = [
  { id: 'received', title: 'Заявка получена', date: '2026-11-17T08:00:00Z', status: 'complete' },
  { id: 'review', title: 'Проверяем детали', date: '2026-11-17T10:00:00Z', status: 'current', details: 'Ответ придёт по почте.' },
  { id: 'approved', title: 'Заявка одобрена', status: 'upcoming' },
]
</script>

<template>
  <Timeline :items="items" variant="tracking" time-position="side" group-by-day />
</template>
```

- Порядок событий задаёт массив `items`. При группировке события с одинаковой локальной датой образуют один блок. `locale`, `timeZone` и `now` позволяют согласовать отображение времени, в том числе при SSR.
- `details` раскрывается по нажатию на заголовок. Для собственного слота `details` задайте событию `expandable: true`. Начальный набор задаётся `defaultExpandedKeys`, управляемый — `v-model:expanded-keys`.
- Слоты `marker`, `title`, `description`, `details`, `empty` и `footer` позволяют менять содержимое. `hasMore` показывает кнопку с событием `load-more`, а `loading` показывает статус загрузки.

Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css` и `@palmui/feedback/timeline.css`. Пример доступен в песочнице `#timeline`.


Общие стили и независимые модели поставляются через `@palmui/feedback`; Vue-компоненты — через `@palmui/vue-feedback`.

## Vanilla JS

```js
import '@palmui/tokens/palm.css'
import '@palmui/styles/index.css'
import '@palmui/feedback/styles.css'
import { mountTimeline } from '@palmui/feedback'

const timeline = mountTimeline(document.querySelector('#timeline'), {
  items: [{ id: 'review', title: 'Проверяем детали', details: 'Ответ придёт по почте.', status: 'current' }],
  variant: 'tracking', groupByDay: true,
  onExpandedChange: keys => console.log(keys),
})
// timeline.update({ items: nextItems })
// timeline.destroy() при демонтаже
```

`renderMarker`, `renderTitle`, `renderDescription`, `renderDetails` и `renderEmpty` принимают контекст и возвращают текст либо новые DOM-узлы. `controlledExpanded` и `setExpandedKeys` позволяют владельцу управлять раскрытыми событиями.
