<script setup lang="ts">
import { computed, shallowRef, useTemplateRef, watch } from 'vue'
import VanillaOverlayPreview from './VanillaOverlayPreview.vue'
import { overlayCloseLabel } from './overlayExample'
import Button from '../ui/Button.vue'
import Field from '../ui/Field.vue'
import Input from '../ui/Input.vue'
import { Dialog, Drawer, type ModalControls } from '@palmui/vue-modal'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues } from './types'
import { useGalleryPreferences } from '../../data/galleryPreferences'
const { t } = useGalleryPreferences()
const props = defineProps<{ id: string; values: PlaygroundValues }>()
const emit = defineEmits<{ notify: [message: string] }>()
const { text, flag, choice } = usePreviewValues(() => props.values, () => {})
const open = shallowRef(false), name = shallowRef('Palm Studio')
const overlay = useTemplateRef<ModalControls>('overlay')
const common = computed(() => ({ title: text('title'), closeLabel: overlayCloseLabel(props.id, t), description: text('description'), compact: flag('compact'), persistent: flag('persistent'), closeOnEsc: flag('closeOnEsc'), closeOnBackdrop: flag('closeOnBackdrop'), lockScroll: flag('lockScroll'), focusTrap: flag('focusTrap'), returnFocus: flag('returnFocus'), keepMounted: flag('keepMounted'), beforeClose: () => !flag('preventClose') }))
watch(() => props.values.renderer, () => { open.value = false }, { flush: 'sync' })
function show() { if (text('api') === 'imperative') overlay.value?.open(); else open.value = true }
function save() { if (flag('preventClose')) { emit('notify', 'Отключите preventClose, чтобы закрыть окно'); return }; overlay.value?.close(); emit('notify', `${t('Сохранено')}: ${name.value}`) }
</script>
<template>
  <VanillaOverlayPreview v-if="values.renderer === 'vanilla'" :id="id" :values="values" @notify="emit('notify', $event)" />
  <template v-else>
  <Button @click="show">{{ text('trigger') }}</Button>
  <component :is="id === 'drawer' ? Drawer : Dialog" ref="overlay" v-model="open" v-bind="common" :width="id === 'drawer' ? undefined : text('width')" :side="id === 'drawer' ? choice('side', ['left', 'right', 'top', 'bottom'], 'right') : undefined" :size="text('size') || undefined">
    <Field v-slot="field" :label="t('Название')"><Input :id="field.id" v-model="name" /></Field>
    <template #footer="slot"><Button variant="secondary" @click="slot.close()">{{ t('Отмена') }}</Button><Button @click="save">{{ t('Сохранить') }}</Button></template>
  </component>
  </template>
</template>
