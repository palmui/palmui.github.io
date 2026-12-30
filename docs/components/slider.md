# Slider

Vue: `@palmui/vue-slider`. CSS: `@palmui/slider/styles.css` после токенов и базовых стилей.

`Slider` принимает число или массив значений. Для одиночного горизонтального ползунка по умолчанию используется упругий вариант `elastic`. Вариант `track` добавляет обычную шкалу, диапазоны, метки и подсказки значений. Он включается автоматически для массива или вертикальной ориентации.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { Slider } from '@palmui/vue-slider'

const price = shallowRef<readonly number[]>([200, 800])
</script>

<template>
  <Slider v-model="price" variant="track" label="Цена" :max="1000" :step="50"
    :min-steps-between-thumbs="2" :thumb-labels="['Мин. цена', 'Макс. цена']"
    :marks="[0, 250, 500, 750, 1000]" show-mark-labels />
</template>
```

- `min`, `max` и `step` по умолчанию равны 0, 100 и 1. В `track` бегунки отсортированы, не пересекаются и соблюдают расстояние `minStepsBetweenThumbs` в пределах доступной шкалы.
- Для `track` доступны `orientation="vertical"`, `inverted`, размеры, цветовые роли, `readonly` и `disabled`. `showValue` управляет подсказками, `showValueLabel` управляет значением рядом с подписью. `locale`, `formatOptions` и `formatValue` задают формат.
- Стрелки меняют значение. Shift со стрелкой или Page Up и Page Down в `track` используют десять шагов. Home и End переводят к доступным границам. `commit` в `track` срабатывает после завершения изменения.
- `name` и `form` подключают ползунок к форме. Для нескольких бегунков значения отправляются полями `name[]` в порядке возрастания.

Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css` и `@palmui/slider/slider.css`. Демо доступно в разделе `#slider`.
