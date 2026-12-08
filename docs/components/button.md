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
<Button effect="scale-fill" variant="ghost">Подписаться</Button>
<Button effect="fill-up">Продолжить</Button>
<Button effect="radial-fill">Обсудить проект</Button>
<Button effect="underline-from-center" variant="text">Подробнее</Button>
<IconButton effect="inset-to-outline" label="Корзина"><IconShoppingCart /></IconButton>
```

| Поведение | `effect` |
| --- | --- |
| Масштабирование подложки из центра | `scale-fill` |
| Направленная заливка | `fill-up`, `fill-down`, `fill-left`, `fill-right`, `fill-center-x`, `fill-center-y` |
| Подъём с тенью, свечение, раскрытие контура слева направо | `soft-shadow-lift`, `glow`, `border-wipe-right` |
| Пульсация тени | `shadow-pulse` |
| Подъём, нажатие и сдвиг с жёсткой тенью | `hard-shadow-lift`, `shadow-press`, `shadow-slide` |
| Расходящееся кольцо | `ring-pulse` |
| Радиальная заливка из центра | `radial-fill` |
| Переход внутренней подложки в контур | `inset-to-outline` |
| Подчёркивание слева направо, справа налево и из центра | `underline-from-left`, `underline-from-right`, `underline-from-center` |

`radial-fill` раскрывает заливку из центра. Иконки передаются через слоты `leading` и `trailing`. Эффекты подчёркивания доступны с `variant="text"`. Для кнопок с одной иконкой `IconButton` поддерживает раскрытие подложки, переход в контур, направленные заливки, эффекты тени, свечение и пульсацию. Эффекты реагируют на наведение и видимый фокус клавиатуры. При `prefers-reduced-motion` оформление состояния применяется без анимации.
