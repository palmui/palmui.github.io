# VideoPlaylist

`VideoPlaylist` показывает один `VideoEmbed` и список роликов. Смена ролика останавливает текущий плеер и показывает обложку выбранного видео. Воспроизведение начинается по нажатию Play.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { VideoPlaylist, type VideoPlaylistItem } from '@palmui/vue-media'
import '@palmui/tokens/palm.css'
import '@palmui/styles/index.css'
import '@palmui/media/styles.css'

const selected = ref('spring')
const items: VideoPlaylistItem[] = [
  { id: 'spring', title: 'Spring', src: 'https://youtu.be/WhWc3b3KhnY', duration: 464 },
  { id: 'sintel', title: 'Sintel', src: 'https://youtu.be/eRsGyueVLvQ', duration: 'PT14M48S' },
]
</script>

<template>
  <VideoPlaylist v-model="selected" :items="items" title="Blender Open Movies" mode="enhanced" layout="bottom" />
</template>
```

- `items` принимает ролики с уникальными `id`, `title` и `src`. `provider` переопределяет определение источника. Поддерживаются YouTube, Vimeo и прямые ссылки на видеофайлы.
- `poster` задаёт обложку плеера. `thumbnail` переопределяет миниатюру списка. По умолчанию список использует `poster` или превью YouTube. `duration` принимает секунды или ISO 8601.
- `v-model` управляет выбранным ID. Без модели `defaultValue` задаёт начальный ID. Если ID отсутствует в списке, отображается первый ролик. Пустой список показывает сообщение `labels.empty`.
- `layout="side"` по умолчанию размещает вертикальный список справа на широких контейнерах и под плеером на узких. `layout="bottom"` размещает ролики в одном прокручиваемом ряду под плеером при любой ширине.
- `mode` выбирает `native` или `enhanced`, `ratio` задаёт пропорции плеера. `formatCount` локализует счётчик, `labels` переопределяет надписи `VideoEmbed` и пустого состояния.

Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css` и `@palmui/media/styles.css`.

## Vanilla JavaScript

```js
import { mountVideoPlaylist } from '@palmui/media'
import '@palmui/tokens/palm.css'
import '@palmui/styles/index.css'
import '@palmui/media/styles.css'

const playlist = mountVideoPlaylist(document.querySelector('#playlist'), {
  items: [
    { id: 'spring', title: 'Spring', src: 'https://youtu.be/WhWc3b3KhnY' },
    { id: 'sintel', title: 'Sintel', src: 'https://youtu.be/eRsGyueVLvQ' },
  ],
  defaultValue: 'spring',
  layout: 'bottom',
  onChange: id => console.log(id),
})
// playlist.destroy()
```

При переданном `modelValue` выбор контролируется приложением: обработайте `onChange` и передайте обновлённый полный набор параметров в `update(options)`. Без `modelValue` компонент хранит локальный выбор. Свойство `selectedId` возвращает фактический выбранный ID.
