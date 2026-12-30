<script setup lang="ts">
import { computed, shallowRef, useTemplateRef, watch } from 'vue'
import { IconSlash, IconPoint } from '@tabler/icons-vue'
import Breadcrumb from '../ui/breadcrumb/Breadcrumb.vue'
import BreadcrumbList from '../ui/breadcrumb/BreadcrumbList.vue'
import BreadcrumbItem from '../ui/breadcrumb/BreadcrumbItem.vue'
import BreadcrumbLink from '../ui/breadcrumb/BreadcrumbLink.vue'
import BreadcrumbPage from '../ui/breadcrumb/BreadcrumbPage.vue'
import BreadcrumbSeparator from '../ui/breadcrumb/BreadcrumbSeparator.vue'
import BreadcrumbEllipsis from '../ui/breadcrumb/BreadcrumbEllipsis.vue'
import { useClickOutside } from '../ui/select/useClickOutside'
import type { PlaygroundValues } from './types'
import { useGalleryPreferences } from '../../data/galleryPreferences'
const { t } = useGalleryPreferences()
const props = defineProps<{ values: PlaygroundValues }>()
const text = (key: string) => typeof props.values[key] === 'string' ? props.values[key] as string : ''
const separator = computed(() => text('separator') === 'slash' ? IconSlash : text('separator') === 'dot' ? IconPoint : undefined)
const root = useTemplateRef<HTMLElement>('root'), disclosure = useTemplateRef<HTMLDetailsElement>('disclosure')
const expanded = shallowRef(false)
function close(focus = true) { expanded.value = false; if (disclosure.value?.open) { disclosure.value.open = false; if (focus) disclosure.value.querySelector('summary')?.focus() } }
function onEscape(event: KeyboardEvent) {
  if (!disclosure.value?.open) return
  event.preventDefault()
  event.stopPropagation()
  close()
}
function focusOut(event: FocusEvent) { if (!disclosure.value?.contains(event.relatedTarget as Node | null)) close(false) }
useClickOutside(root, () => close(false))
watch(() => props.values.variant, () => close(false))
</script>
<template>
  <div ref="root" class="breadcrumb-preview">
    <Breadcrumb :label="text('label')"><BreadcrumbList>
      <BreadcrumbItem><BreadcrumbLink href="#home">{{ text('home') }}</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbSeparator><component :is="separator" v-if="separator" :size="16" /></BreadcrumbSeparator>
      <template v-if="text('variant') !== 'basic'">
        <BreadcrumbItem>
          <details v-if="text('variant') === 'dropdown'" ref="disclosure" class="palm-ui-breadcrumb-disclosure" @keydown.esc="onEscape" @focusout="focusOut" @toggle="expanded = !!disclosure?.open">
            <summary role="button" :aria-label="t('Показать скрытые разделы')" :aria-expanded="expanded"><BreadcrumbEllipsis /></summary>
            <ul><li><BreadcrumbLink href="#docs" @click="close()">{{ t('Документация') }}</BreadcrumbLink></li><li><BreadcrumbLink href="#buttons" @click="close()">{{ t('Кнопки') }}</BreadcrumbLink></li></ul>
          </details>
          <BreadcrumbEllipsis v-else />
        </BreadcrumbItem>
        <BreadcrumbSeparator><component :is="separator" v-if="separator" :size="16" /></BreadcrumbSeparator>
      </template>
      <BreadcrumbItem><BreadcrumbLink href="#buttons">{{ text('section') }}</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbSeparator><component :is="separator" v-if="separator" :size="16" /></BreadcrumbSeparator>
      <BreadcrumbItem><BreadcrumbPage>{{ text('page') }}</BreadcrumbPage></BreadcrumbItem>
    </BreadcrumbList></Breadcrumb>
  </div>
</template>
