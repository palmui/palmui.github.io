# TagInput

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { TagInput } from '@palmui/vue-forms'
import '@palmui/tokens/palm.css'
import '@palmui/styles/index.css'
import '@palmui/forms/styles.css'
import '@palmui/popover/dropdown-menu.css'

const tags = shallowRef<readonly string[]>(['Vue'])
const suggestions = ['Vue', 'TypeScript', { value: 'pinia', label: 'Pinia', description: 'Хранилище состояния' }]
</script>

<template>
  <TagInput :model-value="tags" @update:model-value="tags = $event ?? []" name="tags" :suggestions="suggestions" :max="8" clearable />
</template>
```

Введите тег и нажмите Enter, запятую или точку с запятой. Вставленные значения разделяются также переносами строк и табуляцией. Стрелки вверх и вниз выбирают подсказку, Enter добавляет её, Escape закрывает список. Ctrl+Enter или Cmd+Enter добавляет текущий тег и отправляет форму.

В начале поля стрелка в сторону тегов переводит фокус на последний тег. Стрелки перемещают фокус между тегами, Backspace и Delete удаляют тег, F2 открывает редактор. Редактор также открывается двойным щелчком по тексту тега или касанием на сенсорном экране. Enter сохраняет правку, Escape отменяет её. Backspace в пустом поле по умолчанию переносит последний тег обратно в поле для редактирования.

| Настройка | Поведение |
| --- | --- |
| `v-model`, `defaultValue` | Управляемый массив строк и начальный список для автономного поля |
| `suggestions`, `restrictToSuggestions`, `openOnFocus` | Строки или объекты с `value`, подписью, описанием, ключевыми словами и состоянием `disabled` |
| `delimiters`, `addOnPaste`, `addOnBlur` | Разделители тегов и правила добавления при вставке и потере фокуса |
| `max`, `allowDuplicates` | Максимум тегов. По умолчанию дубли сравниваются без учёта регистра и диакритики |
| `transform`, `validate` | Преобразование тега перед проверкой. Верните `false` или сообщение, чтобы отклонить тег |
| `editable`, `backspace`, `clearable` | Редактирование, режим Backspace (`edit`, `select`, `remove`) и кнопка очистки |
| `label`, `hint`, `placeholder`, `error`, `labels` | Подпись поля, служебный текст и подписи действий для локализации |
| `appearance`, `size`, `chipVariant` | Общие варианты полей Palm UI и теги с заливкой или контуром |
| `name`, `form`, `required`, `readonly`, `disabled` | Нативная форма и состояния. `FormData.getAll(name)` возвращает теги, сброс формы восстанавливает начальный список |

Слоты `tag` и `option` меняют содержимое тега и подсказки. Событие `reject` передаёт отклонённый тег и причину. Компонент использует общие токены, стили формы и выпадающего списка из публичных пакетов. Нормализация, поиск и валидация реализованы в `@palmui/forms`. Отключённые подсказки нельзя добавить вручную.

Новые теги плавно входят в ряд, а соседние теги смещаются при удалении. При дубле пульсирует существующий тег, при ошибке слегка встряхивается поле ввода. Подсказки плавно открываются и закрываются. Настройка `prefers-reduced-motion` отключает эти эффекты.

## Vanilla JavaScript

```html
<div id="tag-field"></div>
```

```js
import '@palmui/tokens/palm.css'
import '@palmui/styles/index.css'
import '@palmui/forms/styles.css'
import '@palmui/popover/dropdown-menu.css'
import { mountTagInput } from '@palmui/forms'

const binding = mountTagInput(document.querySelector('#tag-field'), {
  label: 'Теги', name: 'tags', value: ['Vue'],
  suggestions: ['Vue', 'TypeScript', 'Pinia'], max: 8, clearable: true,
  onChange: tags => console.log(tags),
})
// binding.setValue(['TypeScript'])
// binding.destroy() при демонтаже
```

Vanilla-адаптер использует те же правила нормализации, поиска и валидации. Значения отправляются повторяющимися полями с одним именем. В текущей версии нет Vue-слотов и FLIP-анимаций перестановки тегов.
