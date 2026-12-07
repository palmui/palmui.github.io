# VideoPlaylist

`VideoPlaylist` показывает один `VideoEmbed` и список роликов. Смена ролика останавливает текущий плеер и показывает обложку выбранного видео. Воспроизведение начинается по нажатию Play.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { VideoPlaylist, type VideoPlaylistItem } from '@palmui/vue-media'

const selected = ref('spring')
const items: VideoPlaylistItem[] = [
  { id: 'spring', title: 'Spring', src: 'https://youtu.be/WhWc3b3KhnY', duration: 464 },
  { id: 'sintel', title: 'Sintel', src: 'https://youtu.be/eRsGyueVLvQ', duration: 'PT14M48S' },
]
</script>

<template>
  <VideoPlaylist v-model="selected" :items="items" title="Blender Open Movies" mode="plyr" layout="bottom" />
</template>
```

- `items` принимает ролики с уникальными `id`, `title` и `src`. `provider` переопределяет определение источника. Поддерживаются YouTube, Vimeo и прямые ссылки на видеофайлы.
- `poster` задаёт обложку плеера. `thumbnail` переопределяет миниатюру списка. По умолчанию список использует `poster` или превью YouTube. `duration` принимает секунды или ISO 8601.
- `v-model` управляет выбранным ID. Без модели `defaultValue` задаёт начальный ID. Если ID отсутствует в списке, отображается первый ролик. Пустой список показывает сообщение `labels.empty`.
- `layout="side"` по умолчанию размещает вертикальный список справа на широких контейнерах и под плеером на узких. `layout="bottom"` размещает ролики в одном прокручиваемом ряду под плеером при любой ширине.
- `mode` выбирает `native` или `plyr`, `ratio` задаёт пропорции плеера. `formatCount` локализует счётчик, `labels` переопределяет надписи `VideoEmbed` и пустого состояния.

Подключите сгенерированные токены, `@palmui/media/video-embed.css` и `@palmui/media/video-playlist.css`.

Vanilla JS: независимый `@palmui/media`, включая `mountVideoPlaylist`. Для Vue используется `@palmui/vue-media`; модальное воспроизведение карточки использует также `@palmui/modal/styles.css`.
