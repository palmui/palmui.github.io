# SearchInput

Vue: `@palmui/vue-forms`. CSS: `@palmui/forms/styles.css` после токенов и базовых стилей.

`SearchInput` использует нативное поле поиска и строковый `v-model`. Enter отправляет событие `search` с текущим запросом. Кнопка очистки и Escape в поле сбрасывают запрос и отправляют событие `clear`, когда включён `clearable`.

```vue
<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { SearchInput } from '@palmui/vue-forms'

const query = shallowRef('')
const components = ['Input', 'SearchInput', 'Select', 'Tabs']
const results = computed(() => components.filter(item => item.toLowerCase().includes(query.value.trim().toLowerCase())))
</script>

<template>
  <SearchInput v-model="query" label="Поиск компонентов" v-bind="{ name: 'q' }">
    <template #clear>Очистить</template>
    <template #dropdown="{ close }">
      <ul v-if="results.length">
        <li v-for="item in results" :key="item">
          <button type="button" @click="query = item; close()">{{ item }}</button>
        </li>
      </ul>
      <p v-else role="status">Ничего не найдено</p>
    </template>
    <template v-if="query.trim()" #footer="{ query, close }">
      <a :href="'/search?q=' + encodeURIComponent(query)" @click="close">Все результаты</a>
    </template>
  </SearchInput>
</template>
```

- `#clear` заменяет содержимое кнопки очистки. По умолчанию показывается крестик. `clearLabel` задаёт доступное имя кнопки.
- `#filters` размещает фильтры перед результатами. `#dropdown` принимает разметку результатов, например список или карточки. `#footer` размещает действия после результатов, например ссылку на полную страницу поиска. Каждый слот получает `{ query, loading, close }`. По умолчанию слоты пустые.
- Панель открывается при фокусе или вводе, отделяется от поля зазором и закрывается по Escape, при клике снаружи или при уходе фокуса из компонента. Внутри панели работает обычный порядок Tab.
- Передавайте `:loading="pending"` на время асинхронного поиска. Лупа или содержимое `#leading` временно заменяется индикатором. `loadingLabel` настраивает текст для скринридера.
- `appearance` и `size` используют общие стили полей. Атрибуты `name`, `form`, `id` и ARIA передаются нативному полю. Через ref доступны `focus()` и `select()`.

Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css` и `@palmui/forms/styles.css`. В демо `#search-input` формат «Карточки» показывает секции «Видео», «Статьи» и «Пользователи». Для видео используется [VideoCard](video-card.md). Включите «Фильтры поиска» для множественного выбора областей. При пустом выборе или выборе всех чипов поиск идёт по всем областям.

## Vanilla JavaScript

```js
import { mountSearchInput } from '@palmui/forms/search'
const search = mountSearchInput(document.querySelector('#search'), {
  label: 'Поиск',
  renderPanel(panel, context) {
    const result = document.createElement('p')
    panel.append(result)
    function update({ query, loading }) { result.textContent = loading ? 'Загрузка…' : query }
    update(context)
    return { update, destroy() { result.remove() } }
  },
  onChange: query => console.log(query),
})
// search.update({ loading: true })
// search.close(true)
// search.destroy()
```

Установите `@palmui/select` для общей геометрии панели. `renderPanel` может вернуть объект `update/destroy`, сохраняющий DOM фильтров при обновлении результатов, либо функцию очистки для полной перерисовки. Поиск, фильтрация и запросы остаются ответственностью приложения.
