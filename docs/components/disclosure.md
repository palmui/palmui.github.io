# Collapsible и Accordion

Vue: `@palmui/vue-disclosure`. CSS: `@palmui/disclosure/styles.css` после токенов и базовых стилей.

`Collapsible` раскрывает один блок. `label` задаёт название кнопки. Слот `default` принимает содержимое, а `trigger` заменяет текст кнопки. Оба слота получают состояние `open`. Используйте `v-model:open` для управления извне или `default-open` для начального состояния.

```vue
<Collapsible label="Параметры проекта" default-open>
  <p>Название, язык и часовой пояс проекта.</p>
</Collapsible>
```

`Accordion` принимает массив `items` с уникальными `value` и подписями `label`. У пункта могут быть `content` и `disabled`. Слоты `trigger` и `item` получают `item` и `open`. Модель хранит массив ключей открытых разделов. `multiple` разрешает открыть несколько разделов. Стрелки, Home и End перемещают фокус между доступными кнопками.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { Accordion, type AccordionItem } from '@palmui/vue-disclosure'

const sections = shallowRef<readonly string[]>(['general'])
const items: AccordionItem[] = [
  { value: 'general', label: 'Общие', content: 'Название и часовой пояс.' },
  { value: 'access', label: 'Доступ', content: 'Роли участников.' },
]
</script>

<template>
  <Accordion v-model="sections" :items="items" multiple />
</template>
```

Оба компонента сохраняют состояние содержимого при закрытии. `heading-level` задаёт уровень заголовков. `:animate="false"` и системная настройка уменьшенного движения отключают анимацию. Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css` и `@palmui/disclosure/disclosure.css`. Демо доступны в разделах `#collapsible` и `#accordion`.
