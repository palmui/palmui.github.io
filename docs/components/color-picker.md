# ColorPicker

Vue-компонент поставляется из `@palmui/vue-color-picker`, независимый DOM-адаптер — из `@palmui/color-picker`. Подключите токены, общие стили, `@palmui/popover/dropdown-menu.css` и `@palmui/color-picker/styles.css`.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { ColorPicker } from '@palmui/vue-color-picker'
const color = shallowRef<string | null>('#7c5cff')
</script>

<template>
  <ColorPicker :model-value="color" @update:model-value="color = $event ?? null" label="Цвет" locale="ru" clearable />
</template>
```

Значение нормализуется в HEX, включая альфа-канал при необходимости. `clearable` разрешает очистку до null; `readonly` и `disabled` блокируют изменение. `appearance`, `size`, `radius`, `label` и `locale` задают представление. Движок поддерживает ввод CSS-цветов и экранную пипетку при наличии браузерной поддержки.

```js
import { mountColorPicker } from '@palmui/color-picker'
const picker = mountColorPicker(document.querySelector('#color'), {
  value: '#7c5cff', label: 'Цвет', locale: 'ru', clearable: true,
  onChange: color => console.log(color),
})
// picker.update({ value: '#ff0000' })
// picker.destroy()
```

Адаптер требует `@shelamkoff/color-picker` версии `^1.1.0`. Для установки проверенной в галерее версии выполните `npm install @shelamkoff/color-picker@1.1.0`. Изменение значения через `update` не отправляет пользовательское событие.
