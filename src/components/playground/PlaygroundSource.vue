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
const imageFolders: Partial<Record<string, string>> = {
  'expanding-gallery': 'art/sailing', carousel: 'art/interiors', 'profile-card': 'profile-card',
  avatar: 'avatars', 'avatar-group': 'avatars', table: 'table',
}
const source = computed(() => {
  const code = native.value ? loaded.value?.factory(values, t, language.value).source : exampleCode(definition, values, t, language.value, radius)
  const folder = imageFolders[definition.id]
  if (!code || !folder) return code
  const path = import.meta.env.BASE_URL + folder + '/'
  // User-provided image URLs do not require the gallery's local assets.
  if (!code.includes('"' + path)) return code
  const hint = t('Разместите изображения в {path} на своём сайте или замените пути своими URL.').replace('{path}', path)
  return native.value ? '// ' + hint + '\n' + code : '<!-- ' + hint + ' -->\n' + code
})
</script>

<template>
  <div v-if="failed" role="alert">{{ t('Не удалось загрузить компонент') }} <button type="button" class="palm-ui-button palm-ui-button--secondary" @click="retry">{{ t('Повторить загрузку') }}</button></div>
  <PlaygroundCode v-else-if="source !== undefined" :source="source" :language="native || definition.family === 'overlay' && values.renderer === 'vanilla' ? 'javascript' : 'vue'" @notify="emit('notify', $event)" />
  <p v-else role="status">{{ t('Загрузка…') }}</p>
</template>
