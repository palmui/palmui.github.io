<script setup lang="ts">
import { computed } from 'vue'
import { IconLayersIntersect } from '@tabler/icons-vue'
import Select from '../ui/select/Select.vue'
import type { SelectModelValue, AsyncOptionsFn } from '../ui'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues, PropValue } from './types'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import { selectExample } from './selectExample'
const props = defineProps<{ values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: string, value: PropValue] }>()
const { text, number, flag, choice } = usePreviewValues(() => props.values, (key, value) => emit('update', key, value))
const { language, t } = useGalleryPreferences()
const example = computed(() => selectExample(t))
const labels = computed(() => ({
  noOptionsText: t('Нет опций'), noResultsText: t('Ничего не найдено'), selectAllText: t('Выбрать все'),
  loadingText: t('Загрузка...'), searchPlaceholder: t('Поиск...'), clearAriaLabel: t('Очистить выбор'),
  listAriaLabel: t('Список опций'), loadErrorText: t('Не удалось загрузить варианты.'), retryText: t('Повторить загрузку'),
  scrollToLoadText: t('Прокрутите вниз, чтобы загрузить варианты'), cascadeBackText: t('Назад'), cascadeSelectText: t('Выбрать'),
  ...(language.value === 'en' ? { multipleText: (count: number) => `${count} selected`, removeAriaLabel: (label: string) => `Remove ${label}` } : {}),
}))
const model = computed<SelectModelValue>({ get() { const value = props.values.value; return typeof value === 'string' || typeof value === 'number' || Array.isArray(value) ? value as SelectModelValue : null }, set(value) { emit('update', 'value', value) } })
function page(offset: number, label: string): AsyncOptionsFn<Record<string, unknown>> { return async context => {
  if (context?.signal.aborted) throw new DOMException('Aborted', 'AbortError')
  await new Promise<void>((resolve, reject) => {
    const abort = () => { clearTimeout(timer); reject(new DOMException('Aborted', 'AbortError')) }
    const timer = setTimeout(() => { context?.signal.removeEventListener('abort', abort); resolve() }, 250)
    context?.signal.addEventListener('abort', abort, { once: true })
  })
  if (flag('failNext')) { emit('update', 'failNext', false); throw new Error(t('Пример ошибки загрузки')) }
  return { data: Array.from({ length: 20 }, (_, index) => ({ label: `${label} ${offset + index + 1}`, value: offset + index + 1 })), next: offset < 120 ? page(offset + 20, label) : null }
} }
const asyncOptions = computed(() => page(0, t('Участник')))
</script>
<template>
  <div class="input-preview">
    <Select :key="`${text('scenario')}-${text('variant')}`" v-model="model" v-bind="labels" :options="text('scenario') === 'async' ? asyncOptions : example.options" :groups="text('scenario') === 'groups' ? example.groups : undefined" :cascade="text('scenario') === 'cascade'" :cascade-options="example.cascade" :multiple="text('scenario') === 'multiple'" :label="text('label')" :placeholder="text('placeholder')" :variant="choice('variant', ['default', 'typeahead'], 'default')" :appearance="choice('appearance', ['subtle', 'filled', 'transparent', 'transparent-strong', 'borderless', 'borderless-raised'], 'filled')" :size="choice('size', ['sm', 'md', 'lg'], 'md')" :disabled="flag('disabled')" :error="flag('error')" :required="flag('required')" :searchable="flag('searchable')" :show-select-all="flag('showSelectAll')" :clearable="flag('clearable')" :toggle-select="flag('toggleSelect')" :align-item-with-trigger="flag('alignItemWithTrigger')" :nullable="flag('nullable')" :virtual="flag('virtual')" :max-tag-rows="number('maxTagRows')">
      <template v-if="flag('optionIcon')" #option-prefix><IconLayersIntersect :size="16" aria-hidden="true" /></template>
      <template v-if="flag('tagIcon')" #tag-prefix><IconLayersIntersect :size="14" aria-hidden="true" /></template>
    </Select>
  </div>
</template>
