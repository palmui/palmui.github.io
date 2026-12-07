# ProfileCard

Карточка профиля показывает портрет, имя, описание и показатели. Она наследует текущую тему кита, а также настройки радиусов и плотности.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { ProfileCard, type ProfileCardStat } from '@palmui/vue-primitives'

const saved = ref(false)
const stats: ProfileCardStat[] = [
  { label: 'Рейтинг', value: 4.9, kind: 'rating' },
  { label: 'Доход', value: '$110k+' },
  { label: 'Ставка', value: '$130/hr' },
]
</script>

<template>
  <ProfileCard
    v-model:saved="saved"
    name="Tausif"
    description="Продуктовый дизайнер (UX/UI)"
    image-src="/profile-card/tausif-light.jpg"
    :stats="stats"
    verified
  />
</template>
```

`name` задаёт заголовок карточки. `imageAlt` по умолчанию совпадает с именем. Если портрет недоступен, отображается иконка профиля.

`verifiedLabel`, `saveLabel` и `contactLabel` задают подписи. Закладка передаёт новое значение через `update:saved`. Обработчик `@contact` задаёт действие кнопки связи в приложении.

Стили доступны в `@palmui/styles/profile-card.css` и входят в агрегат `@palmui/styles/index.css`. CSS не зависит от Vue.
