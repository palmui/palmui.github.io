<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, useTemplateRef, watch } from 'vue'
import { mountModalHost, type NativeModalHost, type NativeModalOptions, type NativeModalContentContext, type ModalHandle } from '@palmui/modal'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import { nativeOverlayOptions } from './overlayExample'
import type { PlaygroundValues } from './types'

const props = defineProps<{ id: string; values: PlaygroundValues }>()
const emit = defineEmits<{ notify: [message: string] }>()
const { t } = useGalleryPreferences()
const container = useTemplateRef<HTMLDivElement>('host')
const options = computed(() => nativeOverlayOptions(props.id, props.values))
let runtime: NativeModalHost | undefined
let handle: ModalHandle<string, NativeModalOptions> | undefined
let disposed = false
let name = 'Palm Studio'
let editor: HTMLInputElement | undefined

function render(content: HTMLElement) {
  const doc = content.ownerDocument
  const label = doc.createElement('label')
  label.className = 'palm-ui-field'
  const caption = doc.createElement('span')
  caption.className = 'palm-ui-field__label'
  caption.textContent = t('Название')
  const input = doc.createElement('input')
  input.className = 'palm-ui-input'
  input.value = name
  label.append(caption, input)
  editor = input
  content.append(label)
  return () => { if (editor === input) editor = undefined }
}
function renderFooter(footer: HTMLElement, context: NativeModalContentContext) {
  const doc = footer.ownerDocument
  const cancel = doc.createElement('button')
  cancel.type = 'button'
  cancel.className = 'palm-ui-button palm-ui-button--secondary'
  cancel.textContent = t('Отмена')
  const save = doc.createElement('button')
  save.type = 'button'
  save.className = 'palm-ui-button palm-ui-button--primary'
  save.textContent = t('Сохранить')
  const cancelAction = () => { void context.cancel() }
  const saveAction = async () => {
    const accepted = await context.close(editor?.value ?? name)
    if (!accepted && !disposed && props.values.preventClose) emit('notify', t('Отключите preventClose, чтобы закрыть окно'))
  }
  cancel.addEventListener('click', cancelAction)
  save.addEventListener('click', saveAction)
  footer.append(cancel, save)
  return () => {
    cancel.removeEventListener('click', cancelAction)
    save.removeEventListener('click', saveAction)
  }
}
function show() {
  if (!runtime || disposed) return
  if (handle) { handle.focus(); return }
  const current = runtime.service.open<string>({
    ...options.value, render, renderFooter, closeLabel: t('Закрыть диалог'),
    beforeClose: () => props.values.preventClose !== true,
  })
  handle = current
  void current.closed.then(result => {
    if (handle === current) handle = undefined
    if (!disposed && result.reason === 'programmatic' && result.value !== undefined) {
      name = result.value
      emit('notify', `${t('Сохранено')}: ${name}`)
    }
  })
}
watch(options, next => handle?.update(next), { flush: 'sync' })
onMounted(() => { if (container.value) runtime = mountModalHost(container.value) })
onBeforeUnmount(() => {
  disposed = true
  runtime?.destroy()
  runtime = undefined
  handle = undefined
})
</script>

<template>
  <div data-renderer="vanilla">
    <button type="button" class="palm-ui-button palm-ui-button--primary" @click="show">{{ values.trigger }}</button>
    <div ref="host" />
  </div>
</template>
