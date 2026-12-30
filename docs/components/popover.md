# Popover

`Popover` открывает привязанную к кнопке панель с произвольным содержимым. Подходит для настроек, фильтров и небольших форм.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { Button, Switch } from '@palmui/vue-primitives'
import { Popover } from '@palmui/vue-popover'

const compact = shallowRef(false)
</script>

<template>
  <Popover title="Настройки таблицы" side="bottom" align="start">
    <template #trigger="{ triggerProps }">
      <Button v-bind="triggerProps" variant="outline">Настроить вид</Button>
    </template>
    <Switch v-model="compact" label="Компактные строки" />
    <template #footer="{ close }">
      <Button size="sm" @click="close">Готово</Button>
    </template>
  </Popover>
</template>
```

- `label` задаёт текст встроенной кнопки. Для своей кнопки передайте `triggerProps` одному интерактивному элементу внутри слота `trigger`. Слоты `title`, `description`, `default` и `footer` принимают `close()`.
- Состояние задаётся через `v-model:open` или начальный параметр `defaultOpen`. Через ссылку на компонент доступны `show()`, `close()` и `toggle()`.
- `side` выбирает сторону, `align` выравнивает панель вдоль кнопки. При нехватке места панель меняет сторону и ограничивает высоту. Ширина настраивается переменной `--palm-ui-popover-width`.
- При открытии фокус переходит на панель. `initialFocus` принимает CSS-селектор или функцию, возвращающую элемент внутри панели. Escape и закрытие из панели возвращают фокус кнопке. Клик и уход фокуса наружу закрывают панель по умолчанию. За это отвечает `closeOnOutside`.

Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css` и `@palmui/popover/popover.css`. Демо `#popover`.
