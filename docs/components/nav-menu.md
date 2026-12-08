# NavMenu

Vue: `@palmui/vue-navigation`. CSS: `@palmui/navigation/styles.css` после токенов и базовых стилей.

Навигация сайта на Vue 3 с группами, мегаменю и мобильным раскрывающимся списком. Сочетает варианты [Wingo Nav Menu](https://wingo-ui.com/components/nav-menu) и типы пунктов [Rector](https://shelamkoff.github.io/editor/): заголовки, разделители, внешние ссылки, иконки, активные, недоступные и опасные действия. Это независимая реализация Palm UI на Composition API и TypeScript.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { IconBook } from '@tabler/icons-vue'
import { NavMenu, type NavMenuItem } from '@palmui/vue-navigation'

const active = shallowRef<string | null>(null)
const items: NavMenuItem[] = [
  { value: 'product', label: 'Продукт', panel: {
    layout: 'grid',
    groups: [
      { label: 'Компоненты', listStyle: 'icons', items: [
        { value: 'forms', label: 'Формы', description: 'Ввод и валидация', href: '/forms', icon: IconBook },
      ] },
      { label: 'Ресурсы', listStyle: 'plain', items: [
        { value: 'docs', label: 'Документация', href: 'https://vuejs.org/', external: true },
      ] },
    ],
  } },
  { value: 'pricing', label: 'Тарифы', href: '/pricing' },
]
</script>

<template>
  <NavMenu v-model="active" :items="items" label="Основная навигация"
    indicator="underline-reveal" underline-origin="left">
    <template #brand><a href="/">Palm UI</a></template>
  </NavMenu>
</template>
```

`indicator` принимает `pill` для общей скользящей подложки, `underline` для общей скользящей линии и `none` для текста. Общие индикаторы `pill` и `underline` при отсутствии активного, открытого или наведённого пункта плавно исчезают, сохраняя геометрию последней цели. При новом наведении индикатор перемещается от неё, а при наличии активного пункта возвращается к нему. Это визуальное состояние, не меняющее выбранное значение. В режиме `underline-reveal` у каждого пункта своя линия. Она раскрывается при наведении и клавиатурном фокусе. У текущего раздела и открытой панели линия остаётся видимой. `underlineOrigin` задаёт направление `left`, `center` или `right`.

`viewport=true` выравнивает общую меняющую размер панель относительно меню. `viewport=false` привязывает её к текущему триггеру. `align` принимает `start`, `center`, `end`. `size` — `sm` или `md`.

`panel.layout` принимает `list`, `grid`, `featured`. `groups` содержат заголовок, описание и пункты; `featured` добавляет выделенную ссылку с описанием. `listStyle`: `plain`, `icons`, `cards`, `bulleted`, `numbered`. Пункт поддерживает `icon`, `description`, `badge`, `shortcut`, `external`, `disabled`, `selected`, `tone: 'danger'`, `closeOnSelect`. Для заголовка внутри списка задайте `{ kind: 'heading', label }`, для разделителя — `{ kind: 'separator' }`. Все `value` должны быть уникальны среди соседних пунктов.

Слоты: `brand`, `actions`, `trigger` (`{ item, open }`), `panel` (`{ item, close }`), `item`, `item-leading`, `item-trailing`, `featured` (`{ item }`). Через `panel` можно вставить любую разметку мегаменю, а `NavMenuPanel` позволяет повторно использовать штатный рендер групп. Слот пункта заменяет его содержимое; не помещайте ссылку внутрь ссылки.

`v-model` хранит выбранное значение. `currentPath` подсвечивает совпадающую ссылку и её родительский раздел. `v-model:open` управляет открытым разделом (`string | null`); `defaultOpen` задаёт начальное значение. `v-model:mobileOpen` управляет мобильным меню; `defaultMobileOpen` задаёт начальное состояние. При наличии модели её владелец решает, принимать ли изменение. Событие `select(item, event)` позволяет вызвать `event.preventDefault()` и передать переход своему роутеру.

`mobileBreakpoint` принимает `md` (768px, по умолчанию), `lg` (1024px) или число. Измеряется контейнер, поэтому меню работает в узких колонках и предпросмотре. `modal=true` открывает мобильное меню через `Drawer`: блокировка прокрутки, focus trap, Escape и восстановление фокуса. `modal=false` показывает список прямо под панелью. В песочнице явно задано 600px, чтобы видеть оба состояния в области предпросмотра.

`delayDuration` (150ms) задерживает hover-открытие, `skipDelayDuration` (300ms) позволяет быстро перемещаться между разделами. Навигация поддерживает Tab, стрелки, Home/End и Escape; недоступные пункты пропускаются. Десктопная панель использует native Popover API и сохраняет наследование темы, выходя за обрезающие контейнеры. При прокрутке внешней страницы она закрывается; внутренняя прокрутка панели её не закрывает. Анимации учитывают `prefers-reduced-motion`. Обработчики, таймеры, ResizeObserver и анимации очищаются при размонтировании.

Радиус поля/триггера и панели разделён: `rounded` делает контролы круглыми, но выпадающие поверхности ограничены `radius.popup` (12px в rounded/smooth, 9px в soft, 4px в sharp).

Содержимое панели ограничивается viewport. Вертикальная прокрутка появляется только у длинного содержимого; анимация оболочки не создаёт горизонтальную полосу. Пользовательский слот `panel` вписывается в доступную ширину. Отступы `--palm-nav-menu-viewport-margin` и `--palm-nav-menu-popup-gap` поддерживают CSS-единицы и обновляются при изменении значений.

## Vanilla JS

`mountResponsiveNavMenu` из `@palmui/navigation` принимает элементы десктопного хоста, общего содержимого, кнопки меню, inline-хоста и (опционально) нативного dialog/Drawer. Укажите `mobileBreakpoint`, `mobileMode: 'drawer' | 'inline'` и `defaultMobileOpen`. Для Drawer подключите `@palmui/modal/styles.css`. Общая разметка перемещается между хостами без клонирования, а позиционирование и модальный жизненный цикл используют независимые пакеты. В песочнице доступны обе мобильные версии. Vanilla-реализация поддерживает все четыре варианта индикатора, `value`, `currentPath`, `align` и выбор якоря. Геометрия индикатора общая с Vue. В демонстрации ссылки представлены кнопками, чтобы не покидать песочницу; для сопоставления URL используется `data-nav-href`.
