# VideoEmbed

`VideoEmbed` показывает превью и открывает плеер по нажатию. Поддерживает ссылки YouTube и Vimeo и прямые ссылки на видеофайлы.

```vue
<script setup lang="ts">
import { VideoEmbed } from '@palmui/vue-media'
import '@palmui/tokens/palm.css'
import '@palmui/styles/index.css'
import '@palmui/media/styles.css'
</script>

<template>
  <VideoEmbed
    src="https://youtu.be/jNQXAC9IVRw"
    mode="native"
    title="Me at the zoo"
    show-title
    duration="PT19S"
  />
</template>
```

- `src` принимает ссылку на видео, путь к файлу или идентификатор YouTube или Vimeo.
- `mode="native"` по умолчанию показывает контролы YouTube, Vimeo или браузера. `mode="enhanced"` добавляет контролы Video.js для тех же источников.
- `provider` задаёт провайдера для идентификатора или для файла без расширения в URL. Значения `youtube`, `vimeo` и `file`. Для ссылок на YouTube, Vimeo, MP4 и WebM провайдер определяется автоматически.
- `poster` задаёт обложку. Для YouTube по умолчанию используется превью видео.
- `duration` принимает число секунд или длительность ISO 8601, например `PT1M20S`.
- `ratio` задаёт пропорции. Доступны `16:9`, `4:3`, `1:1` и `9:16`. По умолчанию `16:9`. Для YouTube зарезервировано не менее 200 px по высоте.
- `title` даёт плееру доступное название. Добавьте `show-title`, чтобы показать его под видео на всю ширину. По умолчанию заголовок скрыт. Через `labels` можно передать свои подписи `play`, `loading` и `unavailable`.

Для управления загрузкой плеера из родительского компонента используйте `v-model:active`. Значение `true` запускает загрузку и запрашивает воспроизведение, `false` возвращает обложку и выгружает плеер. По умолчанию состояние меняется при нажатии Play.

Для видео со своего сервера можно передать `<VideoEmbed src="/media/preview.mp4" mode="enhanced" />`. Для адреса вроде `/api/video/42` добавьте `provider="file"`. Формат и кодеки файла должны поддерживаться браузером.

Событие `play` передаёт `{ provider, src }` в момент активации. В расширенном режиме обложка видна до начала воспроизведения. Если автозапуск задерживается, после ожидания становятся доступны контролы для ручного запуска. Если расширенные контролы или SDK провайдера недоступны, компонент переключается на нативный плеер.

В песочнице можно переключать источники, режимы и пропорции. Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css` и `@palmui/media/styles.css`. Контролы Video.js загружаются после нажатия в режиме `enhanced`.

## Vanilla JavaScript

```js
import { mountVideoEmbed } from '@palmui/media'
import '@palmui/tokens/palm.css'
import '@palmui/styles/index.css'
import '@palmui/media/styles.css'

const video = mountVideoEmbed(document.querySelector('#video'), {
  src: 'https://youtu.be/jNQXAC9IVRw',
  mode: 'native',
  title: 'Me at the zoo',
  showTitle: true,
  duration: 'PT19S',
})
// video.setActive(true)
// video.destroy()
```

`update(options)` заменяет набор параметров; `setActive(false)` останавливает воспроизведение. `destroy()` удаляет только DOM и ресурсы, принадлежащие компоненту.
