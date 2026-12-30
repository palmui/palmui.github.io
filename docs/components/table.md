# Table

Нативная HTML-таблица наследует тему, радиусы и плотность контейнера. На узком экране доступна горизонтальная прокрутка. Область прокрутки можно сфокусировать клавишей `Tab`.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { Table, type TableColumn, type TableSort } from '@palmui/vue-table'

const rows = [
  { id: 'design', name: 'Дизайн-система', budget: 420000 },
  { id: 'catalog', name: 'Каталог', budget: 310000 },
]
const columns: TableColumn<(typeof rows)[number]>[] = [
  { key: 'name', label: 'Проект', value: row => row.name, rowHeader: true },
  { key: 'budget', label: 'Бюджет', value: row => row.budget, sortable: true, align: 'end' },
]
const sort = shallowRef<TableSort | null>(null)
const money = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB' })
</script>

<template>
  <Table caption="Проекты" :rows="rows" :columns="columns" :row-key="row => row.id"
    :sort="sort" @update:sort="sort = $event ?? null" locale="ru-RU">
    <template #cell-budget="{ row }">{{ money.format(row.budget) }}</template>
  </Table>
</template>
```

- `rowKey` возвращает уникальный стабильный ключ каждой строки. `column.key` идентифицирует колонку, слот и состояние сортировки.
- `sortable` включает кнопку сортировки. Повторные нажатия переключают порядок по возрастанию, по убыванию и исходный порядок. `sortValue` позволяет задать отдельное значение для сортировки. Пустые значения остаются внизу при обоих направлениях.
- `v-model:sort` позволяет читать и менять состояние сортировки снаружи. По умолчанию состояние хранится внутри таблицы.
- Для серверной сортировки установите `sort-mode="manual"`. Таблица меняет `v-model:sort` и показывает направление в заголовке. Порядок строк определяет `rows`. При серверной пагинации передавайте в `rows` текущую страницу.
- `cell-{key}` получает `row`, `column` и `value`. Текст пустого состояния задаётся через `emptyText` или слот `empty`.
- `header-{key}` получает `column`. Для сортируемого заголовка содержимое слота находится внутри кнопки сортировки.
- Чтобы оставить заголовок визуально пустым, передайте `label: ''` и задайте доступную подпись через `headerAriaLabel`.
- `selectable` добавляет колонку выбора. `v-model:selected-keys` связывает массив ключей строк с состоянием приложения. Общий чекбокс работает со строками из `rows` и сохраняет ключи строк, скрытых фильтром. `selectAllLabel` и `rowSelectionLabel` задают доступные подписи.
- Ctrl или Cmd вместе с левой кнопкой мыши переключает выбор строки. `modifierRowSelection: false` отключает этот способ. Интерактивные элементы ячеек сохраняют обычное поведение. Для особых элементов слота можно указать `data-table-ignore-row-selection`.
- `rowMenu` получает строку и возвращает группы `DropdownMenuGroup[]` для ПКМ или Shift+F10 на строке в фокусе. Таблица использует одно меню для всех строк. Событие `row-action` передаёт `{ row, key, item }`. Пустой список групп оставляет доступным системное контекстное меню.
- `gridLines` добавляет вертикальные разделители. `hideCaption` визуально скрывает подпись, когда над таблицей уже есть заголовок.

## Большие наборы данных

Передавайте текущую страницу через `rows`, а общее число страниц передавайте компоненту `Pagination`. Для сортировки всего набора используйте `sort-mode="manual"` и меняйте страницу в источнике данных по `v-model:sort`. Храните `v-model:selected-keys` рядом с пагинацией, чтобы выбор сохранялся при переходе между страницами. `column.value` читает значение ячейки. Для сортировки по другому признаку задайте `sortValue`.

## Массовые действия

Слот `bulk-actions` включает панель со счётчиком и кнопкой сброса, когда `selectable` включён и есть выбранные ключи. Слот получает `selectedKeys`, `visibleSelectedRows`, `count`, `pending` и `clearSelection`. `selectedKeys` охватывает весь выбор, включая другие страницы и скрытые фильтром строки. `visibleSelectedRows` возвращает только записи, переданные в `rows`.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { Button } from '@palmui/vue-primitives'
import { Table, type TableColumn, type TableRowKey } from '@palmui/vue-table'

defineProps<{ saving: boolean }>()
const emit = defineEmits<{ requestRemoval: [keys: readonly TableRowKey[]] }>()
const rows = [{ id: 'employee-1', name: 'Алексей' }, { id: 'employee-2', name: 'Мария' }]
const columns: TableColumn<(typeof rows)[number]>[] = [
  { key: 'name', label: 'Имя', value: row => row.name, rowHeader: true },
]
const selection = shallowRef<readonly TableRowKey[]>([])
</script>

<template>
  <Table :selected-keys="selection" @update:selected-keys="selection = $event ?? []"
    selectable :bulk-actions-pending="saving"
    :bulk-actions-options="{ position: 'inline', align: 'end' }"
    caption="Сотрудники" :rows="rows" :columns="columns" :row-key="row => row.id">
    <template #bulk-actions="{ selectedKeys, pending }">
      <Button variant="danger" size="sm" :disabled="pending" @click="emit('requestRemoval', selectedKeys)">
        Удалить
      </Button>
    </template>
  </Table>
</template>
```

Обработчик приложения подтверждает и выполняет операцию по ключам. `bulkActionsPending` блокирует выбор строк и встроенный сброс, а действия слота получают этот флаг через `pending`. Подписи панели задаются через `bulkActionsLabel`, `selectedCountLabel` и `clearSelectionLabel`.

`bulkActionsOptions` задаёт положение (`fixed` или `inline`), логическое выравнивание (`start`, `center` или `end`) и видимость встроенной кнопки сброса (`showClear`). При `showClear: false` слот может вызывать `clearSelection` из собственной кнопки. Счётчик остаётся отдельным элементом панели.


Общие стили и независимые модели поставляются через `@palmui/table`; Vue-компоненты — через `@palmui/vue-table`.

## Vanilla JS

```js
import '@palmui/tokens/palm.css'
import '@palmui/styles/index.css'
import '@palmui/table/styles.css'
import '@palmui/popover/dropdown-menu.css'
import { mountTable } from '@palmui/table'

const binding = mountTable(document.querySelector('#table'), {
  caption: 'Сотрудники', rows: [{ id: 1, name: 'Лиам' }],
  columns: [{ key: 'name', label: 'Имя', sortable: true, value: row => row.name }],
  rowKey: row => row.id, selectable: true,
  rowMenu: row => [{ id: 'actions', items: [{ id: 'edit', label: 'Редактировать' }] }],
  bulkActions: [{ id: 'hide', label: 'Скрыть' }],
  onRowAction: ({ row, item }) => console.log(row, item.id),
  onBulkAction: (action, context) => console.log(action.id, context.selectedKeys),
})
// binding.update({ rows: nextRows })
// binding.destroy() при демонтаже
```

Сортировка и выбор строк используют общую модель. `renderCell`, `renderHeader` и `renderBulkAction` принимают контекст и возвращают текст либо новые DOM-узлы; содержимое строк не интерпретируется как HTML. Для контролируемой сортировки и выбора используйте `controlledSort`, `controlledSelection` и соответствующие callbacks. Состояние доступно через `getSnapshot()` и `subscribe()`. Демонстрация включает поиск, фильтры, редактирование и подтверждение удаления, которые реализуются приложением поверх API таблицы.
