# ImageColorReveal

Наведение и клавиатурный фокус проявляют цвет от центра изображения и открывают подпись. Клик, касание, Enter и пробел закрепляют раскрытие. Повторное нажатие снимает закрепление.

```vue
<script setup lang="ts">
import { ImageColorReveal } from '@palmui/vue-media'
</script>

<template>
  <ImageColorReveal src="/posters/dune.jpg" title="Dune" subtitle="2021" />
</template>
```

- Каждый экземпляр хранит состояние раскрытия сам. Для ряда изображений разместите несколько экземпляров в своей сетке.
- `src` задаёт изображение. `title` и `subtitle` добавляют подпись. `label` задаёт доступное имя, например для изображения без подписи.
- `aspectRatio` принимает пропорции CSS, по умолчанию `2 / 3`. `position` задаёт кадрирование через `object-position`.
- `animate` управляет переходами. Компонент также учитывает `prefers-reduced-motion`.

Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css` и `@palmui/media/image-color-reveal.css`.

## Vanilla JS

```js
import '@palmui/media/styles.css'
import { mountImageColorReveal } from '@palmui/media'
const reveal = mountImageColorReveal(document.querySelector('#poster'), { src: '/poster.jpg', title: 'Фильм' })
// reveal.destroy() при демонтаже
```

Стили и общие контракты поставляются через `@palmui/media`, Vue-адаптер — через `@palmui/vue-media`.
