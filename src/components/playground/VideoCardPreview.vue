<script setup lang="ts">
import { computed } from 'vue'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import VideoCard from '../ui/VideoCard.vue'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues } from './types'
import { videoPlaylistItems } from './videoPlaylistExample'
import { publicationDetails, videoCardLabels } from './videoCardExample'

const props = defineProps<{ values: PlaygroundValues }>()
const { text, number, choice } = usePreviewValues(() => props.values, () => {})
const href = `?value=${encodeURIComponent(videoPlaylistItems[0].id)}#video-playlist`
const { t } = useGalleryPreferences()
const variant = computed(() => choice('variant', ['default', 'feature', 'filled', 'overlay', 'poster', 'publication', 'embed'], 'default'))
const publication = computed(() => variant.value === 'publication' ? publicationDetails(props.values) : undefined)
const provider = computed(() => choice('provider', ['auto', 'youtube', 'vimeo', 'file'], 'auto'))
const labels = computed(() => videoCardLabels(t))
</script>

<template>
  <div class="video-card-preview">
    <VideoCard
      :title="text('title')"
      :thumbnail="text('thumbnail')"
      :description="text('description')"
      :duration="number('duration')"
      :layout="choice('layout', ['vertical', 'horizontal'], 'vertical')"
      :variant="variant"
      :publication="publication"
      :src="text('src')"
      :playback="choice('playback', ['inline', 'dialog'], 'inline')"
      :provider="provider === 'auto' ? undefined : provider"
      :mode="choice('mode', ['native', 'enhanced'], 'native')"
      :labels="labels"
      :href="href"
    />
  </div>
</template>
