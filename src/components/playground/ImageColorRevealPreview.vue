<script setup lang="ts">
import { ImageColorReveal } from '@palmui/vue-media'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import { posterImages } from './imageColorRevealExample'
import type { PlaygroundValues } from './types'

defineProps<{ values: PlaygroundValues }>()
const { t } = useGalleryPreferences()
</script>

<template>
  <div class="image-color-reveal-preview">
    <ul class="image-color-reveal-preview__list" role="list" :aria-label="t('Постеры фильмов')">
      <li v-for="poster in posterImages" :key="poster.src">
        <ImageColorReveal v-bind="poster" :animate="values.animate !== false" />
      </li>
    </ul>
  </div>
</template>
