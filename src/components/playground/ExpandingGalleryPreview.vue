<script setup lang="ts">
import { computed } from 'vue'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import { ExpandingGallery } from '@palmui/vue-media'
import { expandingGalleryExample } from './expandingGalleryExample'
import type { PlaygroundValues } from './types'

const props = defineProps<{ values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: 'value', value: string] }>()
const { t } = useGalleryPreferences()
const example = computed(() => expandingGalleryExample(props.values, t))
</script>

<template>
  <ExpandingGallery v-bind="example" @update:model-value="emit('update', 'value', $event)" />
</template>
