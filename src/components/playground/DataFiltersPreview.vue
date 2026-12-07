<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { IconCalendar, IconCircleCheck, IconEye, IconStar, IconTag, IconTextCaption, IconWallet } from '@tabler/icons-vue'
import { DataFilters } from '@palmui/vue-filters'
import { compileFilter, type FilterExpression } from '@palmui/filters'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import { exampleFilterLabels, exampleOperatorLabels, filterExampleFields, filterExampleRows, initialFilter } from './dataFiltersExample'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues } from './types'

const props = defineProps<{ values: PlaygroundValues }>()
const { t, language } = useGalleryPreferences()
const { choice, flag, number } = usePreviewValues(() => props.values, () => {})
const filter = shallowRef<FilterExpression>(initialFilter)
const icons = [IconTextCaption, IconCircleCheck, IconTag, IconEye, IconCalendar, IconWallet, IconStar]
const fields = computed(() => filterExampleFields(t).map((field, index) => ({ ...field, icon: icons[index] })))
const rows = computed(() => filterExampleRows(t).filter(compileFilter(filter.value, fields.value, (row, field) => row[field])))
const locale = computed(() => language.value === 'en' ? 'en-US' : 'ru-RU')
const dateFormatter = computed(() => new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium', timeZone: 'UTC' }))
const views = computed(() => flag('showViews') ? [{ id: 'popular', label: t('Популярные'), filter: initialFilter }] : undefined)
const labels = computed(() => ({ ...exampleFilterLabels(t), results: (count: number) => `${t('Результатов')} ${count}` }))
</script>

<template>
  <section class="data-filters-demo" :aria-label="t('Материалы')">
    <h2>{{ t('Материалы') }}</h2>
    <DataFilters v-model="filter" :fields="fields" :views="views" :locale="locale" :labels="labels" :operator-labels="exampleOperatorLabels(t)"
      :variant="choice('variant', ['conditions', 'fields'], 'conditions')"
      :apply-mode="choice('applyMode', ['instant', 'apply'], 'instant')" :size="choice('size', ['sm', 'md', 'lg'], 'sm')"
      :radius="choice('radius', ['sm', 'md', 'full'], 'sm')"
      :max-chips="number('maxChips')"
      :allow-or="flag('allowOr')" :allow-groups="flag('allowGroups')" :responsive="flag('responsive')"
      :disabled="flag('disabled')" :loading="flag('loading')" :result-count="flag('showResultCount') ? rows.length : null" />
    <table v-if="rows.length" class="data-filters-demo__table">
      <thead><tr><th scope="col">{{ t('Заголовок') }}</th><th scope="col">{{ t('Статус') }}</th><th scope="col">{{ t('Просмотры') }}</th><th scope="col">{{ t('Дата публикации') }}</th></tr></thead>
      <tbody><tr v-for="row in rows" :key="String(row.title)">
        <th scope="row">{{ row.title }}</th><td><span :data-published="row.status === 'published' || undefined">{{ t(row.status === 'published' ? 'Опубликовано' : 'Черновик') }}</span></td>
        <td>{{ Number(row.views).toLocaleString(locale) }}</td><td>{{ dateFormatter.format(new Date(String(row.date))) }}</td>
      </tr></tbody>
    </table>
    <p v-else class="data-filters-demo__empty">{{ t('Нет материалов по этим условиям') }}</p>
  </section>
</template>
