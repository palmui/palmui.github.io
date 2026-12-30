<script setup lang="ts">
import { computed } from 'vue'
import { useGalleryPreferences, type GalleryNotice } from '../../data/galleryPreferences'
import PlaygroundCode from './PlaygroundCode.vue'
import { exampleCode } from './code'
import { supportsNative } from './nativeSupport'
import { useNativeExampleFactory } from './useNativeExampleFactory'
import type { PlaygroundDefinition, PlaygroundValues, PreviewEnvironment } from './types'

const { definition, values, radius } = defineProps<{ definition: PlaygroundDefinition; values: PlaygroundValues; radius: PreviewEnvironment['radius'] }>()
const emit = defineEmits<{ notify: [message: GalleryNotice] }>()
const { t, language } = useGalleryPreferences()
const native = computed(() => values.renderer === 'vanilla' && supportsNative(definition.id))
const { loaded, failed, retry } = useNativeExampleFactory(() => native.value ? definition.id : undefined)
const source = computed(() => native.value ? loaded.value?.factory(values, t, language.value).source : exampleCode(definition, values, t, language.value, radius))
</script>

<template>
  <div v-if="failed" role="alert">{{ t('Не удалось загрузить компонент') }} <button type="button" class="palm-ui-button palm-ui-button--secondary" @click="retry">{{ t('Повторить загрузку') }}</button></div>
  <PlaygroundCode v-else-if="source !== undefined" :source="source" :language="native || definition.family === 'overlay' && values.renderer === 'vanilla' ? 'javascript' : 'vue'" @notify="emit('notify', $event)" />
  <p v-else role="status">{{ t('Загрузка…') }}</p>
</template>
