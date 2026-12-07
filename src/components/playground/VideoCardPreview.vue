<script setup lang="ts">
import { computed } from 'vue'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import VideoCard from '../ui/VideoCard.vue'
import type { PlaygroundValues } from './types'
import { videoCardExample } from './videoCardExample'

const props = defineProps<{ values: PlaygroundValues }>()
const { t } = useGalleryPreferences()
const example = computed(() => videoCardExample(props.values, t))
</script>

<template>
  <div class="video-card-preview">
    <VideoCard v-bind="example" />
  </div>
</template>
