# ChoiceChips

Vue: `@palmui/vue-choice`. CSS: `@palmui/choice/styles.css` после токенов и базовых стилей.

`ChoiceChips` показывает группу переключаемых фильтров. В режиме `multiple` каждый чип переключается независимо, а `v-model` хранит массив значений. В режиме `single` можно выбрать один чип, и модель хранит его значение или `null`.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { IconCheck, IconSparkles } from '@tabler/icons-vue'
import { ChoiceChips, type ChoiceChipsValue } from '@palmui/vue-choice'

const filters = shallowRef<ChoiceChipsValue>(['glide'])
const options = [
  { value: 'spring', label: 'Spring' },
  { value: 'glide', label: 'Glide' },
  { value: 'bounce', label: 'Bounce' },
  { value: 'decay', label: 'Decay' },
]
</script>

<template>
  <ChoiceChips v-model="filters" :options="options" label="Эффекты">
    <template #icon="{ selected }">
      <IconCheck v-if="selected" :size="16" />
      <IconSparkles v-else :size="16" />
    </template>
  </ChoiceChips>
</template>
```

- `solid` использует акцентную заливку выбранного чипа.
- `soft` использует приглушённую акцентную заливку и галочку.
- `outline` использует акцентную рамку и галочку.

Иконку можно передать в `option.icon` или слот `#icon="{ option, selected }"`. `disabled` доступен для всей группы и для отдельного пункта. Space и Enter переключают чип. В одиночном режиме стрелки перемещают выбор по доступным пунктам, а Home и End переходят к краям группы.

`:animate="false"` отключает пружинный отклик. Системная настройка уменьшенного движения отключает анимации автоматически.

Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css` и `@palmui/choice/choice-chips.css`. Демо доступно в разделе `#choice-chips`.
