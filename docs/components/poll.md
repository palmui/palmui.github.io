# Poll

`Poll` позволяет выбрать один ответ. После голосования полосы вырастают прямо в строках вариантов, проценты выезжают сбоку, а общее число голосов появляется последним. Выбранный ответ отмечается галочкой. [Визуальный референс AIMRAN](https://library.aimran.es/blocks/uv-rd-poll).

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { Poll, type PollOption } from '@palmui/vue-feedback'

const options = shallowRef<readonly PollOption[]>([
  { id: 'export', label: 'Экспорт таблицы', votes: 8 },
  { id: 'shortcuts', label: 'Горячие клавиши', votes: 4 },
])

function recordVote(id: string) {
  options.value = options.value.map(option => option.id === id
    ? { ...option, votes: (option.votes ?? 0) + 1 }
    : option)
}
</script>

<template>
  <Poll question="Что сделать первым?" :options="options" @vote="recordVote" />
</template>
```

- `options` содержит уникальные `id`, подписи `label` и число голосов `votes`. Полосы показывают точные доли, подписи округляются до целых с общей суммой 100%. Компонент отправляет событие `vote(id, option)`, а приложение обновляет счётчики.
- `v-model` хранит выбранный `id` или `null`. `defaultValue` задаёт исходный голос для неуправляемого компонента. Для серверного подтверждения передайте `:model-value` и обработайте `vote`. На время запроса включите `pending`, а после подтверждения запишите идентификатор и свежие результаты.
- `showResults` включает режим просмотра результатов. `disabled` отключает выбор. `size`, `tone`, `animate`, `locale` и `labels` настраивают отображение и форматирование.
- Слот `option` меняет подпись варианта. Слот `footer` получает `total` и `formattedTotal`.

Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css` и `@palmui/feedback/poll.css`. Для Vanilla используйте `mountPoll` из `@palmui/feedback`; он возвращает `update`, `voted` и `destroy`. Пример доступен в песочнице `#poll`.
