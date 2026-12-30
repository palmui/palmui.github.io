<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, shallowRef, watch } from 'vue'
import { IconCheck, IconCopy } from '@tabler/icons-vue'
import IconButton from '../ui/IconButton.vue'
import type { highlightVue } from './highlightVue'
import { useGalleryPreferences, type GalleryNotice } from '../../data/galleryPreferences'

const { source, language = 'vue' } = defineProps<{ source: string; language?: 'vue' | 'javascript' }>()
const emit = defineEmits<{ notify: [message: GalleryNotice] }>()
const { t } = useGalleryPreferences()
const tokenize = shallowRef<typeof highlightVue>()
const copied = shallowRef(false)

let attempt = 0
watch(() => source, () => { attempt++; copied.value = false })
onBeforeUnmount(() => { attempt++ })

async function copyCode() {
  const current = ++attempt
  const text = source
  try {
    await navigator.clipboard.writeText(text)
    if (current !== attempt || text !== source) return
    copied.value = true
    emit('notify', language === 'vue' ? 'Vue-пример скопирован' : 'Пример JavaScript скопирован')
  } catch {
    if (current !== attempt || text !== source) return
    copied.value = false
    emit('notify', { error: 'Не удалось скопировать. Выделите и скопируйте код вручную.' })
  }
}

onMounted(async () => {
  try {
    tokenize.value = (await import('./highlightVue')).highlightVue
  } catch {
    // Keep the source visible if the optional highlighter chunk fails to load.
  }
})

const tokens = computed(() => {
  try {
    return tokenize.value?.(source, language)
  } catch {
    return undefined
  }
})
</script>

<template>
  <div class="playground-code-block">
    <IconButton class="playground-code-copy" size="sm" :label="t('Скопировать код')" :title="t('Скопировать код')" @click="copyCode">
      <IconCheck v-if="copied" :size="16" />
      <IconCopy v-else :size="16" />
    </IconButton>
    <pre class="playground-code"><code><template v-if="tokens"><span v-for="(token, index) in tokens" :key="index" :style="{ color: token.color }">{{ token.content }}</span></template><template v-else>{{ source }}</template></code></pre>
  </div>
</template>
