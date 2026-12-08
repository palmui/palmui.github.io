<script setup lang="ts">
import { computed, useId } from 'vue'
import Input from '../ui/Input.vue'
import NumberInput from '../ui/NumberInput.vue'
import Switch from '../ui/Switch.vue'
import Select from '../ui/select/Select.vue'
import TonePicker from '../ui/TonePicker.vue'
import { DEFAULT_TONE_OPTIONS } from '../ui/tone-picker/types'
import type { Tone, TonePickerOption, TonePickerValue, SelectModelValue } from '../ui'
import { inspectorFieldStyle, inspectorSelectProps } from './inspectorSelectProps'
import type { PropControl, PlaygroundValues, PropValue } from './types'
import { useGalleryPreferences } from '../../data/galleryPreferences'
const props = defineProps<{ controls: readonly PropControl[]; values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: string, value: PropValue] }>()
const uid = useId()
const { t } = useGalleryPreferences()
const tones = new Set(DEFAULT_TONE_OPTIONS.map(option => option.value))
const options = computed(() => new Map(props.controls.map(field => [field.key, field.options?.map(option => ({ ...option, label: t(option.label) })) ?? []])))
const toneOptions = computed(() => new Map(props.controls.filter(field => field.type === 'tone').map(field => [field.key, field.options?.flatMap<TonePickerOption>(option => {
  if (option.value === '') return [{ value: null, label: t(option.label) }]
  return tones.has(option.value as Tone) ? [{ value: option.value as Tone, label: option.label }] : []
}) ?? []])))
function toneValue(key: string): TonePickerValue { const value = props.values[key]; return typeof value === 'string' && tones.has(value as Tone) ? value as Tone : null }
function selectValue(key: string) { const value = props.values[key]; return typeof value === 'string' ? value : null }
function select(field: PropControl, value: SelectModelValue) { if (typeof value === 'string') emit('update', field.key, value) }
function description(field: PropControl) { return field.help ? `${uid}-${field.key}-help` : undefined }
function placeholder(field: PropControl) { return field.type !== 'number' || field.key === 'value' ? '—' : ['min', 'max', 'maxlength'].includes(field.key) ? t('Без ограничения') : 'auto' }
function display(key: string) { const value = props.values[key]; return Array.isArray(value) ? value.join(', ') : String(value ?? '') }
function numericValue(key: string) { const value = props.values[key]; return typeof value === 'number' ? value : null }
</script>
<template>
  <div v-for="field in controls" :key="field.key" class="prop-row" :class="{ 'prop-row--tone': field.type === 'tone' }">
    <Switch v-if="field.type === 'toggle' && !(field.key === 'value' && typeof values.value === 'string')" :model-value="values[field.key] === true" :label="t(field.label ?? field.key)" @update:model-value="value => emit('update', field.key, value)" />
    <template v-else><label :for="field.type === 'tone' ? undefined : `${uid}-${field.key}`">{{ t(field.label ?? field.key) }}</label>
      <TonePicker v-if="field.type === 'tone'" :model-value="toneValue(field.key)" :label="field.key" :options="toneOptions.get(field.key)" :aria-describedby="description(field)" @update:model-value="value => emit('update', field.key, value ?? '')" />
      <Select v-else-if="field.type === 'select'" :id="`${uid}-${field.key}`" :model-value="selectValue(field.key)" :aria-label="field.key" :aria-describedby="description(field)" :options="options.get(field.key)" v-bind="inspectorSelectProps" @update:model-value="select(field, $event)" />
      <div v-else class="prop-input-editor" :class="`palm-ui-field-appearance--${inspectorFieldStyle.appearance}`">
        <NumberInput v-if="field.type === 'number'" :id="`${uid}-${field.key}`" :model-value="numericValue(field.key)" :min="field.key === 'maxlength' ? 0 : undefined" :inputmode="field.key === 'maxlength' ? 'numeric' : 'decimal'" :aria-describedby="description(field)" :placeholder="placeholder(field)" :size="inspectorFieldStyle.size" steppers="none" autocomplete="off" @update:model-value="value => emit('update', field.key, value ?? null)" />
        <Input v-else :id="`${uid}-${field.key}`" :model-value="display(field.key)" :aria-describedby="description(field)" :placeholder="placeholder(field)" :size="inspectorFieldStyle.size" autocomplete="off" @update:model-value="value => emit('update', field.key, value)" />
      </div>
    </template>
    <small v-if="field.help" :id="description(field)" class="prop-help">{{ t(field.help) }}</small>
  </div>
</template>
