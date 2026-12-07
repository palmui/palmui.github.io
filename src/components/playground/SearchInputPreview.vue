<script setup lang="ts">
import { computed, shallowRef, watch, type Component } from 'vue'
import { IconArrowUpRight, IconCompass, IconDots, IconFileText, IconForms, IconUsers, IconVideo } from '@tabler/icons-vue'
import ChoiceChips from '../ui/ChoiceChips.vue'
import SearchInput from '../ui/SearchInput.vue'
import type { ChoiceChipValue, ChoiceChipsValue } from '../ui'
import { searchCards, searchCatalog, searchScopes } from './searchInputExample'
import SearchResultGroups from './SearchResultGroups.vue'
import { matchSearchResults } from './searchDemo.mjs'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues, PropValue } from './types'
import { useGalleryPreferences } from '../../data/galleryPreferences'
const { t } = useGalleryPreferences()

const props = defineProps<{ values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: string, value: PropValue]; navigate: [id: string] }>()
const { text, flag, choice, modelText } = usePreviewValues(() => props.values, (key, value) => emit('update', key, value))
const appearance = computed(() => choice('appearance', ['subtle', 'filled', 'transparent', 'transparent-strong', 'borderless', 'borderless-raised'], 'filled'))
const resultMode = computed(() => choice('resultMode', ['catalog', 'cards'], 'catalog'))
const chipOptions = computed(() => searchScopes[resultMode.value].map(option => ({ ...option, label: t(option.label) })))
const chipIcons: Record<ChoiceChipValue, Component> = {
  fields: IconForms, navigation: IconCompass, other: IconDots,
  video: IconVideo, articles: IconFileText, people: IconUsers,
}
const selectedScopes = shallowRef<ChoiceChipsValue>([])
watch(resultMode, () => { selectedScopes.value = [] }, { flush: 'sync' })
const request = computed(() => ({
  query: modelText.value.trim().toLocaleLowerCase(),
  mode: resultMode.value,
  scopes: flag('showFilters') && Array.isArray(selectedScopes.value) ? selectedScopes.value : [],
}))
const resolved = shallowRef(request.value)
const loading = computed(() => Boolean(request.value.query) && request.value !== resolved.value)
watch([request, () => flag('simulateRequest')], ([next, simulate], _, onCleanup) => {
  if (!next.query || !simulate) {
    resolved.value = next
    return
  }
  const timer = setTimeout(() => { resolved.value = next }, 240)
  onCleanup(() => clearTimeout(timer))
})

const matches = computed(() => matchSearchResults(resolved.value, {catalog:searchCatalog,cards:searchCards,scopes:searchScopes}, t))

function repositorySearch(query: string) {
  return `https://github.com/palmui/palmui.github.io/search?${new URLSearchParams({ q: query.trim() })}`
}
</script>

<template>
    <SearchInput class="search-preview"
      v-model="modelText"
      :label="text('label')" :clear-label="t('Очистить поиск')"
      :placeholder="text('placeholder')"
      :appearance="appearance"
      :size="choice('size', ['sm', 'md', 'lg'], 'md')"
      :clearable="flag('clearable')"
      :loading="loading" :loading-label="t('Идёт поиск…')" :dropdown-label="t('Панель поиска')"
      :disabled="flag('disabled')"
      :readonly="flag('readonly')"
    >
      <template v-if="text('clearContent') === 'text'" #clear>{{ t('Очистить') }}</template>
      <template v-if="flag('showFilters')" #filters>
        <ChoiceChips v-model="selectedScopes" :options="chipOptions" :label="t('Область поиска')" mode="multiple" variant="soft">
          <template #icon="{ option }"><component :is="chipIcons[option.value]" :size="14" /></template>
        </ChoiceChips>
      </template>
      <template #dropdown="{ query, loading: pending, close }">
        <p v-if="pending" class="search-preview__heading">{{ t('Идёт поиск…') }}</p>
        <SearchResultGroups v-else-if="resultMode === 'cards' && matches.length" :items="matches" @activate="close" />
        <template v-else-if="matches.length">
          <p class="search-preview__heading">{{ t(query.trim() ? 'Результаты поиска' : 'Популярные компоненты') }}</p>
          <ul class="search-preview__results" role="list" :aria-label="t(query.trim() ? 'Результаты поиска' : 'Популярные компоненты')">
            <li v-for="item in matches" :key="item.id">
              <a :href="`#${item.id}`" class="palm-ui-dropdown-menu__item" @click.exact.prevent="close(); emit('navigate', item.id)">
                <span>{{ item.title }}</span><IconArrowUpRight :size="14" aria-hidden="true" />
              </a>
            </li>
          </ul>
        </template>
        <p v-else class="search-preview__heading" role="status">{{ t('Ничего не найдено') }}</p>
      </template>
      <template v-if="flag('showFooter') && modelText.trim()" #footer="{ query, close }">
        <a :href="repositorySearch(query)" target="_blank" rel="noopener" class="palm-ui-dropdown-menu__item search-preview__footer-link" @click.exact="close">
          <span>{{ t('Поиск в репозитории') }}</span><IconArrowUpRight :size="14" aria-hidden="true" />
        </a>
      </template>
    </SearchInput>
</template>
