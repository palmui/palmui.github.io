# DataFilters

`DataFilters` редактирует дерево условий. Передайте схему полей в `fields` и применённое дерево через `v-model`. Модель содержит только IDs, операторы и значения. Подписи, иконки, источники вариантов и данные вашей таблицы принадлежат приложению.

```vue
<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { DataFilters, type FilterField } from '@palmui/vue-filters'
import { compileFilter, emptyFilter, type FilterExpression } from '@palmui/filters'
import '@palmui/tokens/palm.css'
import '@palmui/styles/index.css'
import '@palmui/forms/styles.css'
import '@palmui/select/styles.css'
import '@palmui/modal/styles.css'
import '@palmui/popover/styles.css'
import '@shelamkoff/date-picker/style.css'
import '@palmui/filters/styles.css'

const fields = [
  { id: 'title', label: 'Заголовок', type: 'text', operators: ['contains', 'eq'] },
  { id: 'views', label: 'Просмотры', type: 'number' },
] satisfies FilterField[]
const filter = shallowRef<FilterExpression>(emptyFilter())
const articles = [{ title: 'Компоненты Vue', views: 120 }, { title: 'CSS Grid', views: 75 }]
const results = computed(() => articles.filter(compileFilter(filter.value, fields, (article, field) => article[field as keyof typeof article])))
</script>

<template>
  <DataFilters v-model="filter" :fields="fields" :result-count="results.length" />
  <ul><li v-for="article in results" :key="article.title">{{ article.title }}</li></ul>
</template>
```

## Модель и интеграция

- Корень имеет `combinator: 'and' | 'or'` и массив `rules`. Элемент массива задаётся как `{ kind: 'rule', id, field, operator, value }` или как `{ kind: 'group', id, combinator, rules }`. ID условий и групп должны быть уникальными в пределах дерева. UI добавляет группы первого уровня. Уже сохранённые вложенные группы можно открыть и редактировать.
- Типы полей `text`, `number`, `currency`, `date`, `boolean`, `select`, `multi-select` определяют набор операторов и редактор. `operators` ограничивает поддерживаемые операции. Для `date` используйте локальный календарный ключ `YYYY-MM-DD`. Диапазон содержит два значения по возрастанию, а `empty` и `notEmpty` используют `null`.
- `compileFilter(expression, fields, getValue)` строит чистый предикат. Пустой корень пропускает все строки. Сравнение текста нечувствительно к регистру, опции сравниваются по ID, а `allOf` для массива требует присутствия всех выбранных значений. Пустые значения проверяются операторами `empty` и `notEmpty`.
- `serializeFilter` возвращает JSON. `parseFilter(text, fields)` возвращает `null` при неизвестном поле, недопустимом операторе, некорректном значении или структуре. Для URL используйте `URLSearchParams`. На сервере сопоставьте разрешённые поля с колонками или параметрами API и повторно валидируйте входные данные.
- `select` и `multi-select` показывают локальные варианты сразу списком. В `options` можно передать `tone` для цветовой метки. Опциональные `loadOptions` и `searchOptions` используют контракт `Select` с `AbortSignal`. Для удалённых вариантов передайте метки выбранных ID через `options`, чтобы они отражались в чипах. Слот `#value` получает `{ field, operator, value, disabled, setValue }` и позволяет заменить редактор значения с сохранением проверки типа.
- Числовые и денежные диапазоны редактируются в полях «От» и «До». Дата и диапазон дат выбираются во встроенном календаре. Частично выбранный диапазон остаётся в редакторе до выбора второй даты.

## Оформление и поведение

| Параметр | Назначение |
| --- | --- |
| `variant` | `conditions` (по умолчанию) показывает чипы с операторами и связи И/ИЛИ. Кнопка «Добавить» открывает список полей и действие «Добавить группу». При `applyMode="instant"` выбор одного локального значения в существующем чипе `select` сразу применяет условие. `fields` открывает список полей и отдельно показывает активные фильтры. В обоих представлениях операторы, включая «любое из», «все из» и «ни одного из», доступны рядом с названием поля. |
| `applyMode` | `instant` обновляет модель при подтверждении готового условия или изменении списка. `apply` держит изменения в черновике до «Применить». Удаление чипа, очистка и смена И/ИЛИ открывают панель с предложенным изменением. Закрытие, «Отмена» и Escape отклоняют черновик. |
| `allowOr`, `allowGroups` | Ограничивают создание новых комбинаций и групп. Сохранённые условия сохраняют смысл при выключении опции. |
| `size`, `radius`, `maxChips`, `responsive` | Размер, скругление чипов и кнопки, лимит видимых чипов и нижняя панель на мобильной ширине. При `maxChips=0` лимита нет. |
| `tone` | Переопределяет акцент темы для бейджей, выбранных значений и обводки открытой кнопки «Фильтры». |
| `views` | Именованные фильтры из приложения. Выбор сразу применяет выражение и отправляет `select-view`. Хранением и именами управляет приложение. |
| `resultCount`, `loading` | Счётчик результатов и состояние запроса, включая объявление изменений для скринридера. |
| `labels`, `operatorLabels`, `locale` | Подписи, названия операторов и формат чисел, валют и дат. |

Режимы редактируют одну и ту же модель. «По полям» повторно открывает первое условие для поля на верхнем уровне. Если поле используется только во вложенной группе, откроется редактор условий. Дополнительные условия можно открыть через чипы или список условий. Событие `apply` передаёт новое выражение при применении изменений. Для серверного поиска запускайте запрос по этому событию и передавайте актуальные `resultCount` и `loading`. Внешнее изменение `v-model` закрывает открытый редактор со старым черновиком.

Подключите стили из примера выше. Оба режима доступны в песочнице `#data-filters`.


Модель выражений, проверка, сериализация и компиляция фильтров доступны из `@palmui/filters` независимо от Vue. Vue-редактор поставляется через `@palmui/vue-filters`. Календарь использует независимый адаптер `@palmui/filters/calendar`. Он требует `@shelamkoff/date-picker` версии `^0.2.0`. Для галереи [соберите и установите движок версии 0.2.0](date-picker.md) отдельно.

## Vanilla JS

```js
import '@palmui/tokens/palm.css'
import '@palmui/styles/index.css'
import '@palmui/forms/styles.css'
import '@palmui/select/styles.css'
import '@palmui/modal/styles.css'
import '@palmui/popover/styles.css'
import '@shelamkoff/date-picker/style.css'
import '@palmui/filters/styles.css'
import { compileFilter, emptyFilter } from '@palmui/filters'
import { mountDataFilters } from '@palmui/filters/dom'

const fields = [{ id: 'title', label: 'Заголовок', type: 'text' }]
const binding = mountDataFilters(document.querySelector('#filters'), {
  fields, value: emptyFilter(), applyMode: 'apply',
  onChange(expression) {
    const matches = rows.filter(compileFilter(expression, fields, (row, field) => row[field]))
    binding.update({ resultCount: matches.length })
  },
})
// binding.destroy() при демонтаже
```

Корневой модуль остаётся независимой моделью. DOM-адаптер использует общий reducer, Select, числовые поля, календарь и адаптивный диалог. `renderFieldIcon` принимает поле и документ; `renderValue(host, context)` поддерживает пользовательские DOM-редакторы с AbortSignal и освобождением ресурсов. В управляемом режиме подтвердите предложенное выражение синхронным вызовом `setValue()`. Параметры инспектора не пересоздают выбранное выражение.
