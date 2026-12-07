# VideoCard

Карточка видео с обложкой, заголовком, подписью и меткой длительности. В галерее `#video-card` можно переключить оформление, раскладку и способ воспроизведения.

```vue
<script setup lang="ts">
import '@palmui/tokens/palm.css'
import '@palmui/styles/index.css'
import '@palmui/modal/styles.css'
import '@palmui/media/styles.css'
import { VideoCard } from '@palmui/vue-media'
</script>

<template>
  <VideoCard
    title="Spring"
    description="Blender Studio"
    thumbnail="/images/spring.webp"
    :duration="464"
    src="https://youtu.be/WhWc3b3KhnY"
    variant="feature"
    playback="dialog"
  />
</template>
```

- `title` задаёт видимый заголовок и доступное имя. `description` добавляет подпись, например имя автора.
- `thumbnail` задаёт обложку. Для YouTube можно использовать автоматически определённую обложку. При ошибке загрузки сохраняются пропорции и кнопка воспроизведения.
- `duration` принимает секунды или ISO 8601, например `PT7M44S`.
- `variant` принимает `default`, `feature`, `filled`, `overlay`, `poster`, `publication` и `embed`. Базовая карточка целиком запускает видео, а над обложкой находятся Play, заголовок и длительность. В `feature` заголовок предшествует обложке, а под ней расположена кнопка «Смотреть». Фон `filled` заполняется сверху вниз при наведении.
- `poster` использует вертикальную обложку 5:7. Вся обложка запускает видео, а «Смотреть» и длительность расположены в её углах. Прежнее значение `editorial` открывает этот вариант.
- В варианте `overlay` («Витрина») заголовок, подпись и длительность находятся над обложкой. Кнопка «Смотреть» находится в левом нижнем углу обложки. Нажатие на обложку тоже запускает видео.
- `layout="horizontal"` размещает обложку рядом с текстом. На узкой ширине `poster` и `feature` могут выстраиваться в одну колонку. В `publication` плеер остаётся слева от текста, пока хватает ширины. В остальных вариантах встроенный плеер при запуске занимает всю ширину карточки.
- В `publication` передайте форматированное число просмотров через `publication.views`. Кнопка воспроизведения использует оформление и анимацию `VideoEmbed`.
- При заданном `src` `playback="inline"` запускает видео в карточке, а `playback="dialog"` открывает и запускает плеер в `Dialog`. Закрытие диалога останавливает видео и возвращает фокус на кнопку Play.
- `mode` выбирает `native` или `plyr`. `provider` при необходимости уточняет источник для `VideoEmbed`. `labels` задаёт надписи Play, загрузки, ошибки и закрытия диалога. `labels.watch` задаёт текст кнопки «Смотреть».
- Без `src` можно задать `href` или обработать `@click` на карточке-кнопке.

Подключите сгенерированные токены `@palmui/tokens/palm.css` и стили `@palmui/styles/index.css`, `@palmui/media/video-embed.css`, `@palmui/media/video-card.css`.

Постер «Alpha» для примера Spring создан Blender Foundation. В песочнице он кадрирован под обложку карточки. [Исходный постер](https://commons.wikimedia.org/wiki/File:Spring2019AlphaPosterBlender.jpg) · [Лицензия CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

## Vanilla JS

```ts
import '@palmui/tokens/palm.css'
import '@palmui/styles/index.css'
import '@palmui/modal/styles.css'
import '@palmui/media/styles.css'
import { mountVideoCard } from '@palmui/media'

const host = document.querySelector<HTMLElement>('#preview')!
const binding = mountVideoCard(host, { title: 'Preview', src: '/preview.mp4', variant: 'feature', playback: 'dialog' })
// binding.update(nextOptions) // полная замена параметров
// binding.destroy() // остановка воспроизведения и освобождение ресурсов
```

`play()` запускает видео, `stop()` останавливает его. Для модального воспроизведения используется независимый Modal.
