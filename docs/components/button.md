# Button и IconButton

Компоненты поставляются из `@palmui/vue-primitives`. Подключите `@palmui/tokens/palm.css` и `@palmui/styles/index.css` либо модули `tones.css`, `button.css`, `button-effects.css` в указанном порядке.

```vue
<script setup lang="ts">
import { IconPlus, IconArrowRight, IconX } from '@tabler/icons-vue'
import { Button, IconButton } from '@palmui/vue-primitives'
</script>

<template>
  <Button>
    <template #leading><IconPlus :size="18" /></template>
    Создать
    <template #trailing><IconArrowRight :size="18" /></template>
  </Button>
  <IconButton label="Закрыть" variant="ghost"><IconX :size="18" /></IconButton>
</template>
```

`Button` имеет основной слот для текста и отдельные `leading` / `trailing` для декоративных иконок. Они получают `{ loading, disabled }`, где `disabled` учитывает загрузку. Обёртки иконок появляются только при наличии слота и автоматически имеют `aria-hidden="true"`. Не помещайте внутрь кнопки интерактивные элементы: ссылки, другие кнопки и поля ввода.

`IconButton` — отдельный публичный компонент на базе `Button`. Обязательный непустой `label` задаёт `aria-label`; основной слот содержит только изображение или иконку. Размеры `sm`, `md`, `lg` делают кнопку квадратной и учитывают плотность. По умолчанию используется `variant="ghost"`. Компонент поддерживает те же `variant`, `tone`, `size`, `type`, `disabled` и `loading`, что и обычная кнопка. `tone`, если задан, имеет тот же приоритет над variant, что у `Button`.

При загрузке содержимое остаётся в DOM и сохраняет занимаемое место и доступное название, но визуально заменяется центральным индикатором. Кнопка получает `disabled` и `aria-busy`. Геометрия не меняется при неизменном содержимом слотов. Reduced motion отключает вращение. `aria-disabled="true"` сохраняет клавиатурный фокус, но блокирует активацию и действие формы. Оба компонента передают нативные атрибуты/события кнопке и предоставляют `focus(options?)`, `blur()` и exposed `button`.

В песочнице обычные кнопки показывают оба слота через настройку `icon=both`, а `IconButton` имеет самостоятельный пункт меню с применимыми параметрами. Для иконок в примерах используется Tabler Icons.

## Эффекты

Выберите `effect` в песочнице или передайте его как пропс. Значение по умолчанию `none`.

```vue
<Button effect="bloom" variant="ghost">Подписаться</Button>
<Button effect="fill-up">Продолжить</Button>
<Button effect="phenomenon">Обсудить проект</Button>
<Button effect="underline-center" variant="text">Подробнее</Button>
<IconButton effect="volt" label="Корзина"><IconShoppingCart /></IconButton>
```

| Референс | `effect` |
| --- | --- |
| Подложка кнопки подписки | `bloom` |
| Colorion 01–06 | `fill-up`, `fill-down`, `fill-left`, `fill-right`, `fill-x`, `fill-y` |
| Colorion 13–15 | `shadow-grow`, `glow`, `border-draw` |
| Colorion 40 | `pulse` |
| Colorion 58–60 | `hard-shadow`, `brutalist`, `shadow-slide` |
| Colorion 63 | `ring-pulse` |
| Главная кнопка Phenomenon Studio | `phenomenon` |
| Кнопки шапки Volt | `volt` |
| Подчёркивание слева направо, справа налево и из центра | `underline-left`, `underline-right`, `underline-center` |

`phenomenon` раскрывает заливку из центра. Иконки передаются через слоты `leading` и `trailing`. Эффекты подчёркивания доступны с `variant="text"`. Для кнопок с одной иконкой `IconButton` поддерживает раскрытие подложки, переход в контур, направленные заливки, эффекты тени, свечение и пульсацию. Эффекты реагируют на наведение и видимый фокус клавиатуры. При `prefers-reduced-motion` оформление состояния применяется без анимации.

### Совместимость с вариантами

Эффекты не должны изменять назначение кнопки: цветовой тон, текст и существующая рамка сохраняются. У `volt` залитые кнопки сохраняют собственную подложку, а `ghost`, `outline` и `text` — прозрачное исходное состояние. Контур формируется в цвет текста. При отключении кнопки декоративная анимация немедленно прекращается.

| Вариант | Предпочтительные эффекты | С осторожностью |
| --- | --- | --- |
| `primary`, цветовые тона | bloom, fill-*, phenomenon, shadow-grow, glow | brutalist, hard-shadow, pulse, ring-pulse — только для акцентных действий |
| `secondary` | bloom, fill-*, border-draw, volt | hard-shadow, shadow-slide, brutalist |
| `outline` | border-draw, volt, fill-*, glow | тяжёлые тени и частая пульсация |
| `ghost` | bloom, volt, мягкие fill-*, border-draw | brutalist и hard-shadow могут создавать излишне выраженный силуэт |
| `danger` | none, мягкий fill, bloom, border-draw | пульсации и жёсткие тени отвлекают от семантики опасного действия |
| `text` | none, underline-left, underline-right, underline-center | объёмные тени, заливки и рамки, если требуется сохранить вид текстовой ссылки |

Это рекомендации по визуальному применению, а не новые ограничения API. Единственное прежнее ограничение: направленные подчёркивания предназначены для `text`, а `phenomenon` и подчёркивания не входят в API IconButton. При `effect="none"` текстовая кнопка получает обычное подчёркивание при наведении. Независимые стили проверяют все 406 допустимых сочетаний варианта и эффекта в каждой из восьми тем, включая сохранение семантических цветов и контраст текста. Это не заменяет проверку конкретного интерфейса и пользовательского содержимого.
