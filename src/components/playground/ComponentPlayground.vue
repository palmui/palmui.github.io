<script setup lang="ts">
import './componentStyles'
import { computed, nextTick, shallowRef, useId, defineAsyncComponent } from 'vue'
import { IconDeviceDesktop, IconDeviceTablet, IconDeviceMobile, IconRotateClockwise, IconChevronLeft, IconChevronRight, IconSandbox, IconBook, IconCode } from '@tabler/icons-vue'
import { canRestoreFocus } from '@palmui/core'
import { componentHref } from '../../data/playgroundRoutes'
import type { CatalogItem } from '../../data/catalog'
import { useGalleryPreferences, type GalleryNotice } from '../../data/galleryPreferences'
import { definitionFor } from './definitions'
import { usePlayground } from './usePlayground'
import { previewFor, type PreviewBindings } from './previews'
import { visibleControls, previewAxes } from './controls'
import { supportsNative } from './nativeSupport'
import Select from '../ui/select/Select.vue'
import Tabs from '../ui/Tabs.vue'
import Breadcrumb from '../ui/breadcrumb/Breadcrumb.vue'
import BreadcrumbList from '../ui/breadcrumb/BreadcrumbList.vue'
import BreadcrumbItem from '../ui/breadcrumb/BreadcrumbItem.vue'
import BreadcrumbLink from '../ui/breadcrumb/BreadcrumbLink.vue'
import BreadcrumbPage from '../ui/breadcrumb/BreadcrumbPage.vue'
import BreadcrumbSeparator from '../ui/breadcrumb/BreadcrumbSeparator.vue'
import type { SelectModelValue } from '../ui'
import { inspectorSelectProps } from './inspectorSelectProps'
import type { PreviewEnvironment } from './types'
import PropControls from './PropControls.vue'
const NativeComponentPreview = defineAsyncComponent(() => import('./NativeComponentPreview.vue'))
const PlaygroundSource = defineAsyncComponent(() => import('./PlaygroundSource.vue'))
const props = defineProps<{ item: CatalogItem; previous?: CatalogItem; next?: CatalogItem }>()
defineSlots<{ 'sidebar-toggle'?: () => unknown }>()
const environment = defineModel<PreviewEnvironment>('environment', { required: true })
const emit = defineEmits<{ navigate: [id: string]; follow: [event: MouseEvent, id: string]; notify: [message: GalleryNotice] }>()
const { t } = useGalleryPreferences()
const { definition, values, changedCount, revision, patch, reset, restart } = usePlayground(() => definitionFor(props.item.id))
const preview = computed(() => previewFor(definition.value))
const previewBindings = computed(() => {
  const bindings: PreviewBindings = {
    id: props.item.id, values, onUpdate: patch,
    onNavigate: id => emit('navigate', id), onNotify: message => emit('notify', message),
  }
  return Object.fromEntries(preview.value.bindings.map(name => [name, bindings[name]]))
})
const tab = shallowRef('playground')
const tabs = computed(() => [
  { value: 'playground', label: t('Песочница'), icon: IconSandbox },
  { value: 'docs', label: t('Документация'), icon: IconBook },
  { value: 'code', label: t('Код'), icon: IconCode },
])
const groups = [{ id: 'content', label: 'Содержимое' }, { id: 'layout', label: 'Раскладка' }, { id: 'appearance', label: 'Оформление' }, { id: 'motion', label: 'Анимация' }, { id: 'state', label: 'Состояние' }, { id: 'behavior', label: 'Поведение' }] as const
const shownControls = computed(() => visibleControls(definition.value, values))
const axes = computed(() => previewAxes(definition.value, values))
const controlGroups = computed(() => groups.map(group => ({ ...group, fields: shownControls.value.filter(field => field.group === group.id) })))
const previewOptions = computed(() => ({
  surface: [{ value: 'page', label: t('Страница') }, { value: 'card', label: t('Карточка') }],
  radius: [{ value: 'soft', label: t('Мягкие') }, { value: 'sharp', label: t('Чёткие') }, { value: 'smooth', label: 'Smooth' }, { value: 'rounded', label: 'Rounded' }],
  density: [{ value: 'comfortable', label: t('Обычная') }, { value: 'compact', label: t('Компактная') }],
}))
function updateEnvironment(key: 'surface' | 'radius' | 'density', value: SelectModelValue) {
  if (key === 'surface' && (value === 'page' || value === 'card')) environment.value.surface = value
  if (key === 'radius' && (value === 'soft' || value === 'sharp' || value === 'smooth' || value === 'rounded')) environment.value.radius = value
  if (key === 'density' && (value === 'comfortable' || value === 'compact')) environment.value.density = value
}
function resetProps(event: MouseEvent) {
  const button = event.currentTarget
  const focused = button instanceof HTMLButtonElement && button === document.activeElement
  reset()
  if (focused) void nextTick(() => {
    if (!button.disabled || !canRestoreFocus(button, button)) return
    const inspector = button.closest('.playground-inspector')
    inspector?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus({ preventScroll: true })
  })
}
const uid = useId()
</script>
<template>
  <div class="component-playground">
    <section class="preview-pane" :class="{ 'preview-pane--foundation': definition.family === 'foundation' }" :aria-label="t('Демонстрация')">
      <header class="preview-header"><Breadcrumb class="preview-breadcrumb" :label="t('Путь компонента')"><BreadcrumbList><BreadcrumbItem><BreadcrumbLink href="#home" @click.exact.prevent="emit('navigate', 'home')">{{ t('Главная') }}</BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator /><BreadcrumbItem><h1><BreadcrumbPage>{{ item.title }}</BreadcrumbPage></h1></BreadcrumbItem></BreadcrumbList></Breadcrumb>
        <div class="preview-tools" :aria-label="t('Инструменты предпросмотра')">
          <slot name="sidebar-toggle" />
          <span v-if="$slots['sidebar-toggle']" class="tool-divider" aria-hidden="true" />
          <button v-for="device in ([{ id: 'desktop', label: 'Десктопный предпросмотр', icon: IconDeviceDesktop }, { id: 'tablet', label: 'Планшетный предпросмотр', icon: IconDeviceTablet }, { id: 'mobile', label: 'Мобильный предпросмотр', icon: IconDeviceMobile }] as const)" :key="device.id" :aria-label="t(device.label)" :title="t(device.label)" :aria-pressed="environment.viewport === device.id" @click="environment.viewport = device.id">
            <component :is="device.icon" :size="18" aria-hidden="true" />
          </button>
          <span class="tool-divider" aria-hidden="true" />
          <button :aria-label="t('Перезапустить пример')" :title="t('Перезапустить пример')" @click="restart">
            <IconRotateClockwise :size="18" aria-hidden="true" />
          </button>
          <button :aria-label="t('Фон карточки')" :title="t('Фон карточки')" :aria-pressed="environment.surface === 'card'" @click="environment.surface = environment.surface === 'card' ? 'page' : 'card'">
            <span class="surface-icon" aria-hidden="true"></span>
          </button>
        </div>
      </header>
      <div class="preview-scroll"><div class="playground-viewport" :data-viewport="environment.viewport" :data-palm-density="environment.density" :data-palm-radius="environment.radius">
        <div class="preview-stage" role="region" :aria-label="t('Предпросмотр компонента')" :class="{ 'preview-stage--foundation': definition.family === 'foundation' }"><div class="preview-example" :class="{ 'preview-example--card': environment.surface === 'card', 'preview-example--wide': ['top-menu', 'colors', 'typography'].includes(item.id) }">
          <NativeComponentPreview v-if="supportsNative(item.id) && values.renderer === 'vanilla'" :key="revision" :id="item.id" :values="values" @update="patch" @notify="emit('notify', $event)" @navigate="emit('navigate', $event)" />
          <component v-else :is="preview.component" :key="revision" v-bind="previewBindings" />
        </div></div><p v-if="definition.note" class="preview-note">{{ t(definition.note) }}</p>
      </div></div>
      <footer class="preview-footer"><a v-if="previous" :href="componentHref(previous.id)" @click="emit('follow', $event, previous.id)"><IconChevronLeft :size="16" aria-hidden="true" />{{ previous.title }}</a><span v-else></span><a v-if="next" :href="componentHref(next.id)" @click="emit('follow', $event, next.id)">{{ next.title }}<IconChevronRight :size="16" aria-hidden="true" /></a></footer>
    </section>
    <section class="playground-inspector" role="region" :aria-label="t('Параметры компонента')">
      <Tabs v-model="tab" :items="tabs" :label="t('Панель компонента')" variant="segmented" data-palm-radius="rounded" full-width :animate-content="false" class="inspector-tabs-root">
      <template #after-list>
        <div v-if="tab !== 'code'" class="inspector-actions">
          <span>{{ t(tab === 'playground' ? 'Текущие параметры' : 'API компонента') }}</span>
          <button v-if="tab === 'playground'" type="button" :aria-label="t('Сбросить параметры')" :disabled="!changedCount" @click="resetProps">
            <IconRotateClockwise :size="14" aria-hidden="true" />{{ t('Сбросить') }}
            <span v-if="changedCount" class="change-count">{{ changedCount }}</span>
          </button>
        </div>
      </template>
      <template #default>
        <template v-if="tab === 'playground'"><section v-for="group in controlGroups" v-show="group.fields.length" :key="group.id" class="prop-group"><h2>{{ t(group.label) }}</h2><PropControls :controls="group.fields" :values="values" @update="patch" /></section>
          <section class="prop-group"><h2>{{ t('Среда предпросмотра') }}</h2><div class="prop-row"><label :for="`${uid}-surface`">{{ t('Поверхность') }}</label><Select :id="`${uid}-surface`" :model-value="environment.surface" :options="previewOptions.surface" :aria-label="t('Поверхность предпросмотра')" v-bind="inspectorSelectProps" @update:model-value="updateEnvironment('surface', $event)" /></div><div v-if="axes.radius" class="prop-row"><label :for="`${uid}-radius`">{{ t('Радиусы') }}</label><Select :id="`${uid}-radius`" :model-value="environment.radius" :options="previewOptions.radius" :aria-label="t('Радиусы предпросмотра')" v-bind="inspectorSelectProps" @update:model-value="updateEnvironment('radius', $event)" /></div><div v-if="axes.density" class="prop-row"><label :for="`${uid}-density`">{{ t('Плотность') }}</label><Select :id="`${uid}-density`" :model-value="environment.density" :options="previewOptions.density" :aria-label="t('Плотность предпросмотра')" v-bind="inspectorSelectProps" @update:model-value="updateEnvironment('density', $event)" /></div></section>
        </template>
        <div v-else-if="tab === 'docs'" class="playground-docs"><h2>{{ definition.component }}</h2><p>{{ t(item.description) }}</p><p>{{ t(definition.docs) }}</p><h3>{{ t('Параметры примера') }}</h3><dl><template v-for="field in shownControls" :key="field.key"><dt>{{ field.key }} <small>{{ field.type === 'toggle' ? 'boolean' : field.type === 'number' ? 'number' : field.type === 'select' || field.type === 'tone' ? 'enum' : 'string' }}</small></dt><dd>{{ field.options?.map(option => t(option.label)).join(' · ') || (field.help ? t(field.help) : field.prop === false ? t('Настройка содержимого примера') : `${t('По умолчанию')}: ${JSON.stringify(typeof field.initial === 'string' ? t(field.initial) : field.initial)}`) }}</dd></template></dl><p>{{ t('Плотность, радиусы и фон настраивают контейнер предпросмотра.') }}</p></div>
        <PlaygroundSource v-else :definition="definition" :values="values" :radius="environment.radius" @notify="emit('notify', $event)" />
      </template>
      </Tabs>
    </section>
  </div>
</template>
