<script setup lang="ts">
import { computed } from 'vue'
import { IconLayersIntersect } from '@tabler/icons-vue'
import Select from '../ui/select/Select.vue'
import type { SelectModelValue } from '../ui'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues, PropValue } from './types'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import { createSelectDemoLoader, selectExample, selectExampleLabels, selectedParticipants } from './selectExample'
const props = defineProps<{ values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: string, value: PropValue] }>()
const { text, number, flag, choice } = usePreviewValues(() => props.values, (key, value) => emit('update', key, value))
const { language, t } = useGalleryPreferences()
const example = computed(() => selectExample(t))
const selectedOptions = computed(() => props.values.scenario === 'async' ? selectedParticipants(props.values.value, t) : undefined)
const labels = computed(() => ({
  ...selectExampleLabels(t),
  ...(language.value === 'en' ? { multipleText: (count: number) => `${count} selected`, removeAriaLabel: (label: string) => `Remove ${label}` } : {}),
}))
const model = computed<SelectModelValue>({ get() { const value = props.values.value; return typeof value === 'string' || typeof value === 'number' || Array.isArray(value) ? value as SelectModelValue : null }, set(value) { emit('update', 'value', value) } })
const asyncOptions = computed(() => createSelectDemoLoader(t, () => {
  if (!flag('failNext')) return false
  emit('update', 'failNext', false)
  return true
}))
</script>
<template>
  <div class="input-preview">
    <Select :key="`${text('scenario')}-${text('variant')}`" v-model="model" v-bind="labels" :selected-options="selectedOptions" :options="text('scenario') === 'async' ? asyncOptions : example.options" :groups="text('scenario') === 'groups' ? example.groups : undefined" :cascade="text('scenario') === 'cascade'" :cascade-options="example.cascade" :multiple="text('scenario') === 'multiple'" :label="text('label')" :placeholder="text('placeholder')" :variant="choice('variant', ['default', 'typeahead'], 'default')" :appearance="choice('appearance', ['subtle', 'filled', 'transparent', 'transparent-strong', 'borderless', 'borderless-raised'], 'filled')" :size="choice('size', ['sm', 'md', 'lg'], 'md')" :disabled="flag('disabled')" :error="flag('error')" :required="flag('required')" :searchable="flag('searchable')" :show-select-all="flag('showSelectAll')" :clearable="flag('clearable')" :toggle-select="flag('toggleSelect')" :align-item-with-trigger="flag('alignItemWithTrigger')" :nullable="flag('nullable')" :virtual="flag('virtual')" :max-tag-rows="number('maxTagRows')">
      <template v-if="flag('optionIcon')" #option-prefix><IconLayersIntersect :size="16" aria-hidden="true" /></template>
      <template v-if="flag('tagIcon')" #tag-prefix><IconLayersIntersect :size="14" aria-hidden="true" /></template>
    </Select>
  </div>
</template>
