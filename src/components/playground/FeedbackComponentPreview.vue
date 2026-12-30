<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { useRouteLoading } from './useRouteLoading'
import { IconFolderPlus, IconSearch } from '@tabler/icons-vue'
import Button from '../ui/Button.vue'
import { CommentSubscriptionButton } from '@palmui/vue-feedback'
import { CookieConsent } from '@palmui/vue-feedback'
import { NotificationBell } from '@palmui/vue-feedback'
import Progress from '../ui/Progress.vue'
import { RouteProgress } from '@palmui/vue-feedback'
import { SetupChecklist } from '@palmui/vue-feedback'
import Spinner from '../ui/Spinner.vue'
import { Tour } from '@palmui/vue-feedback'
import type { ConsentSelection, SetupChecklistItem } from '../ui'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import { checklistExample, checklistIcons, checklistLabels, consentExample, consentLabels, tourExample, tourLabels } from './feedbackExample'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues, PropValue } from './types'

const props = defineProps<{ id: string; values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: string, value: PropValue] }>()
const { t } = useGalleryPreferences()
const { text, number, flag, choice, modelFlag } = usePreviewValues(() => props.values, (key, value) => emit('update', key, value))
const size = computed(() => choice('size', ['sm', 'md', 'lg'], 'md'))
const tone = computed(() => choice('tone', ['white', 'accent', 'blue', 'green', 'yellow', 'red'], 'accent'))
const { loading, setLoading } = useRouteLoading()
const tourOpen = shallowRef(false)
const step = shallowRef(0)
const settings = shallowRef(false)
const consent = shallowRef<ConsentSelection | null>(null)
const consentVariant = computed(() => choice('variant', ['bar', 'card'], 'bar'))
const completed = shallowRef<readonly string[]>(['profile'])
const dismissed = shallowRef(false)
const spinnerRun = shallowRef(0)
const count = computed(() => Math.max(0, Math.floor(number('count') ?? 0)))
const checklistItems = computed(() => checklistExample(t).map(item => ({ ...item, icon: checklistIcons[item.id] })))

function completeTask(item: SetupChecklistItem) {
  if (!completed.value.includes(item.id)) completed.value = [...completed.value, item.id]
}
</script>

<template>
  <div class="input-preview" :class="{
    'feedback-demo--center': id === 'progress' && text('variant') === 'ring',
    'feedback-demo--checklist': id === 'setup-checklist',
    'feedback-demo--bell': id === 'notification-bell',
    'input-preview--cookie-bar': id === 'cookie-consent' && consentVariant === 'bar',
  }">
    <Progress v-if="id === 'progress'" :value="flag('indeterminate') ? null : number('value') ?? null"
      :max="number('max')" :buffer="number('buffer')" :segments="number('segments')" :tone="tone" :size="size"
      :label="text('label')" :show-value="flag('showValue')" :variant="choice('variant', ['bar', 'segmented', 'ring'], 'bar')" />
    <div v-else-if="id === 'route-progress'" class="feedback-demo">
      <div class="feedback-demo__route">
        <RouteProgress v-model:active="loading" position="inline" :value="number('value')" :delay="number('delay')"
          :finish-delay="number('finishDelay')" :tone="tone" :label="text('label')" />
        <p>{{ t('Загрузка страницы') }}</p>
      </div>
      <div ref="commands" class="palm-ui-feedback-actions">
        <Button size="sm" :disabled="loading" @click="setLoading(true)">{{ t('Начать загрузку') }}</Button>
        <Button size="sm" variant="secondary" :disabled="!loading" @click="setLoading(false)">{{ t('Завершить загрузку') }}</Button>
      </div>
    </div>
    <div v-else-if="id === 'spinner'" class="feedback-demo feedback-demo--center">
      <div class="feedback-demo__spinner">
        <Spinner :key="spinnerRun" :active="flag('active')" :variant="choice('variant', ['ring', 'sweeping-arc', 'dots', 'bars', 'pulse', 'orbit', 'spokes'], 'sweeping-arc')"
          :size="size" :tone="tone" :delay="number('delay')" :speed="number('speed')" :label="text('label')" />
      </div>
      <Button variant="secondary" size="sm" @click="spinnerRun++">{{ t('Повторить') }}</Button>
    </div>
    <div v-else-if="id === 'tour'" class="feedback-demo">
      <div class="feedback-demo__route">
        <div class="palm-ui-feedback-actions">
          <Button id="tour-example-search" variant="secondary" size="sm" :aria-label="t('Поиск')"><IconSearch :size="17" aria-hidden="true" />{{ t('Поиск') }}</Button>
          <Button id="tour-example-create" variant="secondary" size="sm"><IconFolderPlus :size="17" aria-hidden="true" />{{ t('Новый проект') }}</Button>
        </div>
      </div>
      <Button size="sm" @click="step = 0; tourOpen = true">{{ t('Начать тур') }}</Button>
      <Tour v-model="tourOpen" v-model:step="step" :steps="tourExample(t)" :labels="tourLabels(t)"
        :progress="choice('progress', ['fraction', 'dots', 'bar', 'none'], 'fraction')" :spotlight-padding="number('spotlightPadding')" />
    </div>
    <div v-else-if="id === 'cookie-consent'" class="feedback-demo">
      <CookieConsent v-model="consent" v-model:settings="settings" :categories="consentExample(t)" :labels="consentLabels(t)"
        :position="choice('position', ['inline', 'fixed'], 'inline')"
        :variant="consentVariant" :policy-href="text('policyHref')" :version="number('version')" :storage-key="text('storageKey')" />
      <div v-if="consent !== null" class="palm-ui-feedback-actions">
        <Button size="sm" variant="secondary" @click="settings = true">{{ t('Настройки cookie') }}</Button>
        <Button size="sm" variant="ghost" @click="consent = null">{{ t('Показать баннер снова') }}</Button>
      </div>
    </div>
    <SetupChecklist v-else-if="id === 'setup-checklist'" v-model="completed" v-model:dismissed="dismissed"
      :items="checklistItems" :labels="checklistLabels(t)" :title="text('title')" :description="text('description')" position="inline"
      :variant="choice('variant', ['card', 'inline', 'floating'], 'card')" :collapsible="flag('collapsible')" :dismissible="flag('dismissible')"
      @action="completeTask" @secondary-action="completeTask" />
    <div v-else-if="id === 'comment-subscription-button'" class="feedback-demo feedback-demo--center">
      <CommentSubscriptionButton v-model="modelFlag" :label="text('label')" :pending="flag('pending')"
        :disabled="flag('disabled')" :animate="flag('animate')" />
    </div>
    <div v-else class="feedback-demo feedback-demo--center">
      <NotificationBell :count="count" :max="number('max')" :size="size" :tone="tone" :disabled="flag('disabled')" :animate="flag('animate')"
        :label="text('label')" :unread-label="t('непрочитанных')" @click="emit('update', 'count', count + 1)" />
      <Button size="sm" variant="secondary" @click="emit('update', 'count', count + 1)">{{ t('Новое уведомление') }}</Button>
    </div>
  </div>
</template>
