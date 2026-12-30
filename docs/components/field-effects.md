# Подчёркивание текстового поля

`Field` поддерживает `variant="standard | underline"`. Underline — прозрачное поле только с нижним бордером; при фокусе поверх него раскрывается сплошная акцентная линия. Лейбл остаётся над полем. Внутри размещается один `Input`; идентификаторы, подсказка и ошибка принадлежат `Field`.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { Field, Input } from '@palmui/vue-forms'

const project = shallowRef('')
</script>

<template>
  <Field v-slot="field" label="Название проекта" variant="underline" underline-origin="left" size="md">
    <Input v-bind="{ id: field.id }" v-model="project" placeholder="Введите название" />
  </Field>
</template>
```

Параметр `underlineOrigin?: UnderlineOrigin` задаёт направление анимации:

| Значение | Заполнение при фокусе |
| --- | --- |
| `left` | Слева направо |
| `center` (по умолчанию) | Из центра к обоим краям |
| `right` | Справа налево |

При потере фокуса линия сжимается к той же точке. `left` и `right` обозначают физические стороны, включая интерфейс RTL. Параметр реактивен и применяется только к Underline. Тип `UnderlineOrigin` экспортируется из UI-модуля.

Размер задавайте на `Field`, который владеет высотой контрола: Small — 36 px, Medium — 44 px, Large — 50 px при базовом размере текста. При увеличении текста высота растёт, чтобы вмещать строку. Лейбл связан с нативным input через `for/id`; клик по нему фокусирует поле. Для составных контролов, select, textarea и NumberInput используйте `standard`.

`appearance` определяет нейтральный нижний бордер и его состояния. Underline всегда сохраняет прозрачный фон, нулевые верхний/боковые бордеры и нулевой радиус. Цвет линии — `field.underline-accent` → `color.accent.default`, без градиента. Каретка белая. Ошибка имеет приоритет над фокусом и hover, включая `aria-invalid="true | grammar | spelling"`. При передаче `error` связывайте редактор с `field.describedBy` и `field.invalid` из слота. Required, readonly и disabled сохраняют нативное поведение.

Движение длится 450 мс через `transform: scaleX()`. Исходный [визуальный ориентир AIMRAN](https://library.aimran.es/blocks/uv-in-line) раскрывает линию из центра; боковые направления используют ту же анимацию с другой точкой начала. JavaScript-анимация, таймеры и измерения DOM не используются. В reduced-motion режиме линия появляется сразу; forced colors использует системные цвета и сохраняет индикацию фокуса.

Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css` и `@palmui/forms/field-effects.css`. Если уже подключён `@palmui/forms/styles.css`, отдельный импорт эффектов не нужен.
