<script setup lang="ts">
import { watch } from 'vue'
import { usePalmNotifier } from '@palmui/vue-feedback'
import { createDemoNotifier } from './notificationsDemo'
import { notificationOptions, notificationPosition, notificationTone } from './engineOptions'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import type { PlaygroundValues } from './types'
const props = defineProps<{ values: PlaygroundValues }>()
const { t } = useGalleryPreferences()
const notifier = usePalmNotifier(() => createDemoNotifier(props.values))
watch(() => notificationPosition(props.values), position => notifier.value?.instance.setPosition(position))
function show() { notifier.value?.show(notificationTone(props.values), notificationOptions(props.values)) }
</script>

<template>
  <div class="palm-engine-demo"><div class="palm-engine-actions">
    <button type="button" data-testid="show-notification" class="palm-ui-button palm-ui-button--primary" @click="show">{{ t('Показать уведомление') }}</button>
    <button type="button" class="palm-ui-button palm-ui-button--secondary" @click="notifier?.removeAll()">{{ t('Очистить уведомления') }}</button>
  </div></div>
</template>
