# Link

`Link` использует нативный элемент `a`. Vue-компонент экспортируется из `@palmui/vue-popover`, Vanilla API — из `@palmui/popover`. Подключите `@palmui/tokens/palm.css`, `@palmui/styles/link.css` и `@palmui/popover/link-preview.css`.

```vue
<script setup lang="ts">
import { Link } from '@palmui/vue-popover'
</script>

<template>
  <p>Примеры оформления есть в <Link href="#typography">разделе типографики</Link>.</p>
  <Link href="https://github.com/palmui/palmui.github.io" target="_blank" underline="hover" underline-style="dashed" external preview>
    Репозиторий Palm UI (новая вкладка)
  </Link>
</template>
```

| Проп | Тип | По умолчанию |
| --- | --- | --- |
| `href` | `string` | Обязательный URL |
| `variant` | `'accent' \| 'neutral'` | `'accent'` |
| `underline` | `'always' \| 'hover'` | `'always'` |
| `underlineStyle` | `'solid' \| 'dashed'` | `'solid'` |
| `target` | `string` | Текущая вкладка |
| `rel` | `string` | При `target="_blank"` компонент добавляет `noopener` к переданным значениям |
| `external` | `boolean` | `false`. Включает стрелку внешней ссылки |
| `preview` | `boolean` | `false`. Включает панель с адресом |
| `previewLabels` | `Partial<LinkPreviewLabels>` | Русские подписи кнопок и сообщения о копировании |

Передайте название в слот по умолчанию. Слоты `leading` и `trailing` принимают декоративные иконки. Слот `trailing` заменяет стрелку внешней ссылки. Атрибуты `aria-current`, `download` и другие атрибуты ссылки передаются элементу `a`.

Режим `underline="hover"` рисует линию слева направо при наведении и клавиатурном фокусе. На сенсорном экране подчёркивание видно сразу. При включённом уменьшении движения линия появляется мгновенно. В обычном тексте используйте режим `always`.

`preview` работает для HTTP, HTTPS и относительных адресов, разрешающихся в HTTP или HTTPS. Панель показывает полный адрес, позволяет открыть его в новой вкладке и скопировать. Она открывается при наведении или клавиатурном фокусе на ссылке. На устройствах без наведения панель можно открыть кнопкой перед ссылкой. Escape закрывает панель и возвращает фокус на ссылку или видимую кнопку открытия.

## Vanilla JavaScript

```js
import { mountLink } from '@palmui/popover'
const link = mountLink(document.querySelector('#example'), {
  href: '/docs', text: 'Документация', target: '_blank', external: true, preview: true,
})
// link.update({ href: '/guide' })
// link.destroy() при размонтировании
```

Обе реализации используют общие правила изоляции новых вкладок и разрешения HTTP(S)-адресов. Предпросмотр не загружает содержимое страниц.
