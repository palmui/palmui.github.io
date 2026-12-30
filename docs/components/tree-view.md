# TreeView

Vue: `@palmui/vue-navigation`. CSS: `@palmui/navigation/styles.css` после токенов и базовых стилей.

`TreeView` отображает иерархию. Узлы задаются массивом `TreeNode[]` и имеют уникальный `id`, подпись `label` и опциональные `children`, `description`, `icon` и `disabled`.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { TreeView, type TreeNode } from '@palmui/vue-navigation'

const items: TreeNode[] = [
  { id: 'docs', label: 'Документация', children: [
    { id: 'start', label: 'Начало работы' },
    { id: 'api', label: 'API' },
  ] },
]
const checked = shallowRef<readonly string[] | undefined>(['api'])
</script>

<template>
  <TreeView v-model:checked-keys="checked" :items="items" label="Файлы проекта"
    selection-mode="check" :default-expanded-keys="['docs']" searchable />
</template>
```

- `selectionMode` поддерживает `none`, `single`, `multiple` и `check`. Модели `expandedKeys`, `selectedKeys` и `checkedKeys` управляются отдельно. В режиме флажков хранятся ключи конечных узлов, а состояние родителя вычисляется по доступным потомкам.
- Поиск показывает совпадения с их родительскими ветками. После очистки восстанавливается прежнее раскрытие. Стрелки перемещают фокус и раскрывают ветки. Пробел меняет выбор, Enter активирует узел, Home и End переводят фокус к краям списка.
- `loadChildren(node, { signal })` загружает дочерние узлы при открытии ветки с `hasChildren: true`. После сбоя можно повторить загрузку. `signal` отменяется при размонтировании и смене массива `items` или функции загрузки в Vue. ID загруженных узлов должны быть уникальны во всём дереве. Поиск работает по уже загруженным данным.
- Слоты `icon`, `label`, `row-actions` и `empty` меняют разметку. `activate` получает активированный узел, `load-error` получает узел и ошибку.
- Для больших раскрытых деревьев передайте `:virtual="{ height: 320 }"`. `height` ограничивает высоту прокручиваемой области в пикселях. TreeView измеряет высоту строк и монтирует строки вокруг окна прокрутки. При навигации с клавиатуры компонент прокручивает область до найденного узла. Ключи выбора, поиска и раскрытия относятся ко всему дереву.

Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css`, `@palmui/forms/styles.css` и `@palmui/navigation/styles.css`. Пример доступен в песочнице `#tree-view`.

Vanilla: `mountTreeView(root, { nodes, loadChildren, virtual: { height: 320 }, selectionMode: 'check' })` из `@palmui/navigation`. В обеих реализациях используется общий загрузчик и расчёт виртуального окна. Нативный API сохраняет состояние через `expanded`, `selected`, `checked` и методы изменения; при размонтировании вызовите `destroy()`. В песочнице можно отдельно включить загрузку ветвей и виртуализацию 250 файлов.
