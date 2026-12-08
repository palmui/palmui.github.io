<script setup lang="ts">
import { computed, onMounted, onScopeDispose, shallowRef, useTemplateRef } from 'vue'
import { mountAudioPlayer } from '@shelamkoff/audio/view'
import { usePalmAudioPlayer } from '@palmui/vue-media'
import { createDemoAudio } from './audioDemo'
import { audioViewOptions } from './engineOptions'
import type { PlaygroundValues } from './types'
const props = defineProps<{ values: PlaygroundValues }>()
const demo = shallowRef<ReturnType<typeof createDemoAudio> | null>(null)
const holder = useTemplateRef<HTMLDivElement>('holder')
const options = computed(() => audioViewOptions(props.values))
const player = computed(() => demo.value?.player ?? null)
usePalmAudioPlayer(holder, player, (el, source, config) => {
  if (!source) throw new Error('Audio demo not mounted')
  return mountAudioPlayer(el, source, config)
}, options)
onMounted(() => { demo.value = createDemoAudio() })
onScopeDispose(() => { demo.value?.destroy(); demo.value = null })
</script>

<template>
  <div v-if="demo" class="palm-engine-demo palm-engine-demo--audio"><div ref="holder" /></div>
</template>
