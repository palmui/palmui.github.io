# RatingPicker

Vue: `@palmui/vue-choice`. CSS: `@palmui/choice/styles.css` после токенов и базовых стилей.

`RatingPicker` выбирает одну целую оценку. Вариант `compact` показывает шкалу 1–10, а `nps` показывает шкалу 0–10. Пустое значение представлено как `null`.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { RatingPicker } from '@palmui/vue-choice'

const rating = shallowRef<number | null>(null)
</script>

<template>
  <RatingPicker v-model="rating" label="Оценка" bordered />
</template>
```

Стрелки перемещают выбор по шкале. Home и End выбирают крайние значения. `disabled` блокирует выбор, сохраняя выбранную оценку. Шкала занимает одну строку. `bordered` включает рамку вокруг шкалы. Скругление следует общему пресету Palm UI (`data-palm-radius`).

В `compact` выбранная цифра выделяется цветом и начертанием на общей подложке. При наведении цифра увеличивается. Оценки 1–4 красные, 5–6 жёлтые, 7–10 зелёные.

В `nps` ячейки окрашиваются до выбранной оценки, а выбранная ячейка приподнимается. Подписи краёв задаются через `minLabel` и `maxLabel`. Пустая строка скрывает соответствующую подпись. Системная настройка уменьшенного движения отключает смещение и масштабирование.

Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css` и `@palmui/choice/styles.css`. Демо доступно в разделе `#rating-picker`.
