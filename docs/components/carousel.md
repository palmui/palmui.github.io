# Carousel

Карусель изображений с круглыми стрелками, точками и подписью активного слайда. Движение, свайпы, клавиатура и автопрокрутка используют [Shelamkoff/carousel](https://github.com/Shelamkoff/carousel). Оформление опирается на токены Palm UI и [пример Wingo UI](https://wingo-ui.com/components/carousel?autoplay=true&interval=7000).

```vue
<script setup lang="ts">
import { Carousel, type CarouselItem } from '@palmui/vue-carousel'

const items: CarouselItem[] = [
  { id: 'living', src: '/photos/living-room.webp', alt: 'Диван у окна', title: 'Гостиная' },
  { id: 'kitchen', src: '/photos/kitchen.webp', alt: 'Кухня с островом', title: 'Кухня' },
]
</script>

<template>
  <Carousel :items="items" label="Интерьеры" autoplay :interval="7000" />
</template>
```

- У каждого слайда есть уникальный `id`, `src` и `alt`. `title` и `description` показываются под каруселью. `tag` и `badge` добавляют метки поверх изображения. `thumbnail` задаёт отдельный источник миниатюры.
- `orientation` переключает горизонтальную и вертикальную раскладки. `viewportHeight` задаёт высоту вертикальной области. `slidesPerView` поддерживает дробные значения, `slidesPerScroll` задаёт шаг числом или значением `auto`, `gap` задаёт зазор в пикселях. `peek` добавляет частично видимый слайд к целому значению `slidesPerView`.
- `layout="expand"` увеличивает активную карточку и анимирует её подпись поверх изображения. `expandVisible` и `expandRatio` задают видимость соседей и соотношение размеров, `expandPeek` задаёт начальный отступ в пикселях. В этой раскладке карусель держит один логически активный слайд и использует `slide`, если передан `fade`.
- `arrows` принимает `auto`, `always` или `never`. `arrowPosition` размещает стрелки по бокам внутри (`inside`) или снаружи (`outside`), в верхних углах слайда (`top-left`, `top-right`) или под слайдом в одном ряду с точками и Play/Pause (`bottom-left`, `bottom-right`).
- У `indicator` доступны `dots`, `bars`, `progress`, `counter`, `thumbnails` и `none`. Миниатюры размещаются снизу, слева или справа через `thumbnailPosition`. `counter` добавляет отдельный счётчик слайдов.
- `autoplay` включает автоматическое воспроизведение. В режиме `autoplayMode="interval"` интервал задаётся в миллисекундах через `interval`, а `progress` показывает оставшееся время линией или кольцом. В режиме `autoplayMode="continuous"` параметры `scrollSpeed` и `scrollDirection` задают скорость в пикселях в секунду и направление движения.
- Play/Pause находится под слайдами справа от индикатора. `pauseOnHover` и `pauseOnFocus` приостанавливают воспроизведение, а `pauseOnInteraction` останавливает его после ручной навигации. При системном уменьшении движения интервальный автопоказ доступен по кнопке, непрерывный приостанавливается до изменения системной настройки.
- `loop` замыкает последовательность. `mouseDrag` управляет перетаскиванием мышью. Свайпы на сенсорных экранах доступны в обоих случаях.
- `transition` принимает [14 встроенных эффектов или пользовательский эффект](https://github.com/Shelamkoff/carousel#transitions). `transitionDuration` задаёт длительность в миллисекундах, `parallax` добавляет смещение изображения. При `fade` несколько видимых слайдов переключаются сдвигом.

Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css` и `@palmui/carousel/styles.css`. Последний импорт включает стили движка. Проверенный архив `@shelamkoff/carousel` 1.0.0 хранится в независимом репозитории [palmui/carousel](https://github.com/palmui/carousel/tree/main/vendor); версия движка и локальные исправления сохранены при переносе.

## Vanilla JavaScript

```js
import { mountCarousel } from '@palmui/carousel'
const carousel = mountCarousel(document.querySelector('#carousel'), {
  items: [{ id: 'living', src: '/photos/living-room.webp', alt: 'Гостиная' }],
  arrows: 'always',
})
// carousel.update({ items: nextItems }) // полная замена настроек
// carousel.destroy()
```
