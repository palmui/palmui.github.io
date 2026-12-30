<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'
import { IconAlertCircle, IconCircleCheck as CheckCircle2, IconX as X } from '@tabler/icons-vue'
import { useGalleryPreferences, type GalleryNotice } from '../../data/galleryPreferences'
const { t } = useGalleryPreferences()
const message = defineModel<GalleryNotice>({ required: true })
let timer: ReturnType<typeof setTimeout> | undefined
function pause() { clearTimeout(timer) }
function schedule() { pause(); if (message.value) timer = setTimeout(() => { message.value = '' }, 7000) }
watch(message, schedule, { immediate: true })
onBeforeUnmount(pause)
</script>

<template>
  <Transition name="toast">
    <div v-if="message" class="palm-ui-toast gallery-toast" role="status" @mouseenter="pause" @mouseleave="schedule" @focusin="pause" @focusout="schedule">
      <CheckCircle2 v-if="typeof message === 'string'" :size="19" class="success-icon" aria-hidden="true" />
      <IconAlertCircle v-else :size="19" class="error-icon" aria-hidden="true" />
      <span>{{ typeof message === 'string' ? message : message.error }}</span>
      <button class="icon-button" type="button" :aria-label="t('Закрыть уведомление')" @click="message = ''"><X :size="16" /></button>
    </div>
  </Transition>
</template>

<style scoped>
.gallery-toast { display: flex; align-items: center; gap: var(--palm-space-3); }
.gallery-toast span { flex: 1; }
.error-icon { color: var(--palm-color-feedback-danger); flex: none; }
.success-icon { color: var(--palm-color-feedback-success); flex: none; }
.toast-enter-active, .toast-leave-active { transition: opacity var(--palm-motion-duration-normal), transform var(--palm-motion-duration-normal); }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(var(--palm-space-2)); }
@media (prefers-reduced-motion: reduce) { .toast-enter-active, .toast-leave-active { transition: none; } }
</style>
