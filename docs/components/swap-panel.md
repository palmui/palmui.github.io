# SwapPanel

`SwapPanel` анимирует обмен местами двух блоков. Поля из слотов `first` и `second` сохраняют свои значения. По умолчанию первым отображается слот `first`. Передайте `v-model:swapped` для управления порядком извне.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { CurrencyInput } from '@palmui/vue-forms'
import { SwapPanel } from '@palmui/vue-disclosure'

const swapped = shallowRef(false)
const euros = shallowRef<number | null>(100)
const dollars = shallowRef<number | null>(125)
</script>

<template>
  <SwapPanel v-model:swapped="swapped">
    <template #first><CurrencyInput v-model="euros" label="Евро" currency="EUR" /></template>
    <template #second><CurrencyInput v-model="dollars" label="Доллар США" currency="USD" /></template>
  </SwapPanel>
</template>
```

`label` задаёт доступное имя кнопки. `disabled` отключает кнопку. При `:animate="false"` или системной настройке уменьшенного движения порядок меняется мгновенно.

Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css` и `@palmui/disclosure/swap-panel.css`. Для Vanilla используйте `mountSwapPanel` из `@palmui/disclosure` и передайте существующие DOM-элементы `root`, `first`, `action`, `second`, `trigger`. Демо доступно в разделе `#swap-panel`.
