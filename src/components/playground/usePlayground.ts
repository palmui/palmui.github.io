import { computed, onMounted, onScopeDispose, reactive, shallowRef, toValue, watch, type MaybeRefOrGetter } from 'vue'
import { defaultsFor } from './definitions'
import { visibleControls, tonePickerOptions } from './controls'
import type { PlaygroundDefinition, PlaygroundValues, PropControl, PropValue } from './types'
import { translateGalleryMessage, useGalleryPreferences } from '../../data/galleryPreferences'
import { videoCardPresetKeys, videoCardPresets } from './videoCardExample'
import { carouselCanFade } from './carouselExample'
import { isUnderlineButtonEffect } from '../ui/button.types'
import { tagInputItems } from './tagInputExample'

function parse(field: PropControl, raw: unknown): PropValue {
  if (raw === null || raw === '') return field.type === 'number' ? null : field.type === 'text' ? '' : field.initial
  if (field.type === 'toggle') return raw === true || raw === 'true'
  if (field.type === 'number') return Number.isFinite(Number(raw)) ? Number(raw) : field.initial
  if (field.type === 'select' || field.type === 'tone') return field.options?.some(option => option.value === raw) ? String(raw) : field.initial
  return Array.isArray(raw) ? raw.filter(value => typeof value === 'string' || typeof value === 'number') : String(raw)
}

// The URL and inspector are textual, but the async example uses numeric IDs.
function selectValue(value: PropValue, scenario: PropValue): PropValue {
  if (typeof value !== 'string') return value
  if (scenario === 'multiple') return value.split(',').map(item => item.trim()).filter(Boolean)
  if (scenario === 'async' && /^\d+$/.test(value) && Number.isSafeInteger(Number(value))) return Number(value)
  return value === '' ? null : value
}

/** Owns editable props and their URL representation; preview layout has its own owner. */
export function usePlayground(source: MaybeRefOrGetter<PlaygroundDefinition>) {
  const { language } = useGalleryPreferences()
  const definition = computed(() => toValue(source))
  const values = reactive<PlaygroundValues>({})
  const revision = shallowRef(0)
  let mounted = false, restoring = false
  let appliedSearch = ''
  function localizedDefaults(variant?: PropValue, scenario?: PropValue, locale = language.value): PlaygroundValues {
    const initial = defaultsFor(definition.value)
    if (definition.value.id === 'select' && scenario === 'multiple') initial.value = []
    if (definition.value.id === 'video-card' && (variant === 'publication' || variant === 'poster')) {
      Object.assign(initial, videoCardPresets[variant])
    }
    return Object.fromEntries(Object.entries(initial).map(([key, value]) => [
      key, typeof value === 'string' ? translateGalleryMessage(locale, value) : value,
    ]))
  }
  const defaults = computed(() => localizedDefaults(values.variant, values.scenario))
  const changedCount = computed(() => visibleControls(definition.value, values).filter(field => JSON.stringify(values[field.key]) !== JSON.stringify(defaults.value[field.key])).length)
  function normalizeEffects() {
    if (definition.value.id === 'carousel' && values.transition === 'fade' && !carouselCanFade(values)) values.transition = 'slide'
    if (definition.value.id === 'buttons' && values.variant !== 'text' && isUnderlineButtonEffect(values.effect)) values.effect = 'none'
  }
  function restore() {
    restoring = true
    if (mounted) appliedSearch = window.location.search
    for (const key of Object.keys(values)) delete values[key]
    const query = mounted ? new URLSearchParams(appliedSearch) : undefined
    Object.assign(values, localizedDefaults(query?.get('variant'), query?.get('scenario')))
    if (query) {
      for (const field of definition.value.controls) {
        if (!query.has(field.key)) continue
        values[field.key] = definition.value.id === 'tag-input' && field.key === 'value'
          ? tagInputItems(query.getAll(field.key))
          : parse(field, query.get(field.key))
      }
      if ('limitLength' in values && query.has('maxlength') && !query.has('limitLength')) values.limitLength = true
      if (definition.value.id === 'select') values.value = selectValue(values.value, values.scenario)
    }
    if (definition.value.id === 'tone-picker' && !tonePickerOptions(values).some(option => option.value === values.value)) values.value = tonePickerOptions(values)[0]?.value ?? 'accent'
    normalizeEffects()
    revision.value++
    restoring = false
  }
  function patch(key: string, raw: PropValue | undefined) {
    const field = definition.value.controls.find(control => control.key === key)
    if (!field) return
    let value = raw === undefined ? null : parse(field, raw)
    if (key === 'value' && definition.value.id === 'tag-input') value = tagInputItems(value)
    if (key === 'value' && definition.value.id === 'select') value = selectValue(value, values.scenario)
    const previousDefaults = key === 'variant' && definition.value.id === 'video-card' ? defaults.value : undefined
    values[key] = value
    if (previousDefaults) {
      for (const name of videoCardPresetKeys) {
        if (values[name] === previousDefaults[name]) values[name] = defaults.value[name]
      }
    }
    normalizeEffects()
    if (key === 'variant' && definition.value.family === 'button' && value !== 'primary') values.tone = 'accent'
    if (key === 'palette' && definition.value.id === 'tone-picker' && !tonePickerOptions(values).some(option => option.value === values.value)) values.value = tonePickerOptions(values)[0]?.value ?? 'accent'
    if (key === 'scenario') values.value = defaults.value.value
    if (key === 'value' && definition.value.id === 'otp-input') values.status = 'idle'
  }
  function reset() { Object.assign(values, localizedDefaults()); revision.value++ }
  function restart() { revision.value++ }
  watch(definition, restore, { immediate: true, flush: 'sync' })
  watch(language, (_, previous) => {
    const previousDefaults = localizedDefaults(values.variant, values.scenario, previous)
    for (const { key } of definition.value.controls) {
      if (typeof previousDefaults[key] === 'string' && values[key] === previousDefaults[key]) values[key] = defaults.value[key]
    }
  }, { flush: 'sync' })
  watch(values, () => {
    if (!mounted || restoring || window.location.hash.slice(1) !== definition.value.id) return
    const url = new URL(window.location.href)
    url.search = ''
    for (const field of visibleControls(definition.value, values)) {
      const value = values[field.key]
      if (value === undefined || JSON.stringify(value) === JSON.stringify(defaults.value[field.key])) continue
      if (value === null) { if (field.type === 'number') url.searchParams.set(field.key, ''); continue }
      if (definition.value.id === 'tag-input' && field.key === 'value') {
        const tags = tagInputItems(value)
        for (const tag of tags.length ? tags : ['']) url.searchParams.append(field.key, tag)
        continue
      }
      url.searchParams.set(field.key, Array.isArray(value) ? value.join(',') : String(value))
    }
    window.history.replaceState(null, '', url)
    appliedSearch = url.search
  }, { flush: 'post' })
  // The app mounts a new playground for a new component. A trailing hashchange
  // after popstate must not replace that preview and discard its local state.
  const syncHistory = () => {
    if (window.location.hash.slice(1) === definition.value.id && window.location.search !== appliedSearch) restore()
  }
  onMounted(() => { mounted = true; restore(); window.addEventListener('popstate', syncHistory); window.addEventListener('hashchange', syncHistory) })
  onScopeDispose(() => { if (mounted) { window.removeEventListener('popstate', syncHistory); window.removeEventListener('hashchange', syncHistory) } })
  return { definition, values, changedCount, revision, patch, reset, restart }
}
