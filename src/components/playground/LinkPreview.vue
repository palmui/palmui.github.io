<script setup lang="ts">
import { computed } from 'vue'
import { Link } from '@palmui/vue-popover'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import { localizedLinkPreviewLabels } from './linkExample'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues } from './types'

const props = defineProps<{ values: PlaygroundValues }>()
const { text, choice, flag } = usePreviewValues(() => props.values, () => {})
const { t } = useGalleryPreferences()
const previewLabels = computed(() => localizedLinkPreviewLabels(t))
</script>

<template>
  <span>
    <Link
      :href="text('href')"
      :variant="choice('variant', ['accent', 'neutral'], 'accent')"
      :underline="choice('underline', ['always', 'hover'], 'always')"
      :underline-style="choice('underlineStyle', ['solid', 'dashed'], 'solid')"
      :target="flag('newTab') ? '_blank' : undefined"
      :external="flag('external')"
      :preview="flag('preview')"
      :preview-labels="previewLabels"
    >{{ text('text') }}</Link>
  </span>
</template>
