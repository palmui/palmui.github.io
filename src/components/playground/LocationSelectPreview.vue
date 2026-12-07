<script setup lang="ts">
import { computed } from 'vue'
import { CountrySelect, TimeZoneSelect } from '@palmui/vue-select'
import type { Appearance, FieldSize } from '../ui'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import { usePreviewValues } from './usePreviewValues'
import { countrySelectValue, suggestedTimeZones, timeZoneExampleDate } from './locationSelectExample'
import type { PlaygroundValues, PropValue } from './types'

const props = defineProps<{ id: string; values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: string, value: PropValue] }>()
const { language } = useGalleryPreferences()
const { text, flag, choice, setModel } = usePreviewValues(() => props.values, (key, value) => emit('update', key, value))
const common = computed(() => ({
  locale: language.value, label: text('label'), placeholder: text('placeholder'),
  appearance: choice<Appearance>('appearance', ['subtle', 'filled', 'transparent', 'transparent-strong', 'borderless', 'borderless-raised'], 'filled'),
  size: choice<FieldSize>('size', ['sm', 'md', 'lg'], 'md'),
  clearable: flag('clearable'), required: flag('required'), disabled: flag('disabled'), error: flag('error'),
}))
</script>

<template>
  <div class="input-preview">
    <CountrySelect v-if="id === 'country-select'" v-bind="common" :model-value="countrySelectValue(text('value'))"
      :prefix="choice('prefix', ['flag', 'icon', 'code', 'calling-code', 'none'], 'flag')"
      :show-flag="flag('showFlag')" :show-country-code="flag('showCountryCode')" :show-calling-code="flag('showCallingCode')"
      @update:model-value="setModel" />
    <TimeZoneSelect v-else v-bind="common" :model-value="text('value').trim() || null"
      :prefix="choice('prefix', ['icon', 'offset', 'none'], 'icon')"
      :group-by="choice('groupBy', ['region', 'offset', 'none'], 'region')" :date="timeZoneExampleDate(text('date'))"
      :searchable="flag('searchable')"
      :suggested-zones="flag('showSuggested') ? suggestedTimeZones : undefined"
      :show-offset="flag('showOffset')" :show-time="flag('showTime')" :detect="flag('detect')" @update:model-value="setModel" />
  </div>
</template>
