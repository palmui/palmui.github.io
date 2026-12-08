<script setup lang="ts">
import { computed, shallowRef, useTemplateRef, watch } from 'vue'
import { useMentionInput } from '@palmui/vue-forms'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import type { PlaygroundValues } from './types'
import { mentionDelay, mentionMode, mentionTrigger } from './engineOptions'
import { createMention, mentionOptions } from './mentionDemo'
const props = defineProps<{ values: PlaygroundValues }>()
const { t } = useGalleryPreferences()
const editor = useTemplateRef<HTMLElement>('editor')
const selected = shallowRef('')
const mode = computed(() => mentionMode(props.values))
const revision = computed(() => JSON.stringify([mode.value, mentionTrigger(props.values), mentionDelay(props.values), props.values.allowSpacesInQuery]))
watch(revision, () => { selected.value = '' })
const mention = useMentionInput(editor, createMention, () => mentionOptions(props.values, name => { selected.value = name }))
function clear() { mention.value?.clear(); selected.value = '' }
</script>

<template>
  <div class="palm-engine-demo">
    <textarea v-if="mode === 'textarea'" :key="'textarea:' + revision" ref="editor" rows="4" class="palm-ui-input palm-engine-editor" :aria-label="t('Упоминание пользователя')" />
    <div v-else :key="'contenteditable:' + revision" ref="editor" contenteditable="true" role="textbox" aria-multiline="true" class="palm-ui-input palm-engine-editor palm-ui-mention-editor" :aria-label="t('Упоминание пользователя')" />
    <output aria-live="polite">{{ t('Выбранный пользователь') }}: {{ selected || '—' }}</output>
    <div class="palm-engine-actions"><button type="button" class="palm-ui-button palm-ui-button--secondary" @click="clear">{{ t('Очистить поле') }}</button></div>
  </div>
</template>
