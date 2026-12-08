<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import CategoryPicker from '../ui/CategoryPicker.vue'
import type { ChoiceChipValue } from '../ui'
import { categoryPickerLabels, categoryPickerOptions } from './categoryPickerExample'
import type { PlaygroundValues } from './types'

const props = defineProps<{ values: PlaygroundValues }>()
const { t } = useGalleryPreferences()
const value = shallowRef<ChoiceChipValue | null>('all')
const options = computed(() => categoryPickerOptions(props.values.example, t))
const scrollLabels = computed(() => categoryPickerLabels(t))
watch(options, next => {
  if (!next.some(option => option.value === value.value)) value.value = 'all'
})
</script>

<template>
  <CategoryPicker v-model="value" class="category-picker-preview" :options="options" :label="String(values.label ?? '') || t('Категории видео')"
    :scroll-labels="scrollLabels" :disabled="values.disabled === true" />
</template>
