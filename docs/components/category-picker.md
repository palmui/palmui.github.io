# CategoryPicker

Vue: `@palmui/vue-choice`. CSS: `@palmui/choice/styles.css` после токенов и базовых стилей.

Горизонтальный ряд категорий с одиночным выбором. Круглые кнопки появляются у краёв, когда в соответствующую сторону можно прокрутить дальше.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { CategoryPicker, type ChoiceChipValue } from '@palmui/vue-choice'

const category = shallowRef<ChoiceChipValue | null>('all')
const options = [
  { value: 'all', label: 'Все' },
  { value: 'music', label: 'Музыка' },
  { value: 'live', label: 'Прямые эфиры' },
]
</script>

<template>
  <CategoryPicker
    v-model="category"
    :options="options"
    label="Категории видео"
    :scroll-labels="{ left: 'Прокрутить влево', right: 'Прокрутить вправо' }"
  />
</template>
```

- `options` принимает элементы `ChoiceChipOption` с `value`, `label`, необязательной `icon` и `disabled`.
- `v-model` хранит строку, число или `null`. `disabled` блокирует выбор, сохраняя возможность просмотреть категории прокруткой.
- Стрелки клавиатуры меняют выбор, Home и End переходят к первой и последней доступной категории. Кнопки прокрутки перемещают ряд без смены выбранной категории. На сенсорных экранах ряд можно прокручивать жестом.
- Подключите `@palmui/choice/choice-chips.css` и `@palmui/choice/category-picker.css`. Если фон родителя отличается от фона страницы, задайте его через `--palm-ui-category-picker-surface`, чтобы края ряда совпадали с фоном.
