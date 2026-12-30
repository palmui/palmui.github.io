# ExpandingGallery

Панели плавно делят доступное место. Выбранная карточка раскрывается и показывает описание. Наведите мышь, коснитесь карточки или переведите на неё фокус. Стрелки, Home и End перемещают фокус внутри галереи.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { ExpandingGallery, type ExpandingGalleryItem } from '@palmui/vue-media'

const active = shallowRef('forest')
const items: ExpandingGalleryItem[] = [
  { id: 'forest', title: 'Лес', description: 'Утренняя прогулка', image: '/photos/forest.webp' },
  { id: 'lake', title: 'Озеро', description: 'Вечер у воды', image: '/photos/lake.webp' },
]
</script>

<template>
  <ExpandingGallery v-model="active" :items="items" label="Места для прогулок" />
</template>
```

- `items` принимает карточки с уникальными `id` и `title`. `description`, `image` и `imagePosition` опциональны. `imagePosition` задаёт CSS `object-position`.
- Необязательный `v-model` позволяет родителю читать и менять ID раскрытой карточки. В самостоятельной галерее `defaultValue` задаёт начальный ID, а при его отсутствии раскрывается первая карточка.
- `orientation` принимает `horizontal` или `vertical`. Горизонтальные панели складываются в колонку при ширине контейнера меньше 29 rem.
- `animate` управляет переходами. При `prefers-reduced-motion: reduce` панели меняют размер сразу.

Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css` и `@palmui/media/expanding-gallery.css`. В демонстрации использованы фотографии парусников с [Unsplash](https://unsplash.com/s/photos/sailboats).

## Vanilla JS

```js
import '@palmui/media/styles.css'
import { mountExpandingGallery } from '@palmui/media'
const gallery = mountExpandingGallery(document.querySelector('#gallery'), {
  items: [{ id: 'one', title: 'Парусник', image: '/sailboat.jpg' }],
  onChange: id => console.log(id),
})
// gallery.destroy() при демонтаже
```

Стили и общие контракты поставляются через `@palmui/media`, Vue-адаптер — через `@palmui/vue-media`.
