<script setup lang="ts">
import { computed } from 'vue'
import { TagInput } from '@palmui/vue-forms'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import { localizedTagInputLabels, tagInputItems } from './tagInputExample'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues, PropValue } from './types'

const { values } = defineProps<{ values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: string, value: PropValue] }>()
const { text, flag, choice, number } = usePreviewValues(() => values, (key, value) => emit('update', key, value))
const { t } = useGalleryPreferences()
const tags = computed(() => tagInputItems(values.value))
const suggestions = computed(() => tagInputItems(values.suggestions))
const labels = computed(() => localizedTagInputLabels(t))
</script>

<template>
  <TagInput
    class="tag-input-preview"
    :model-value="tags"
    :suggestions="suggestions"
    :label="text('label')"
    :hint="text('hint')"
    :placeholder="text('placeholder')"
    :error="text('error')"
    :max="number('max')"
    :appearance="choice('appearance', ['subtle', 'filled', 'transparent', 'transparent-strong', 'borderless', 'borderless-raised'], 'filled')"
    :size="choice('size', ['sm', 'md', 'lg'], 'md')"
    :chip-variant="choice('chipVariant', ['solid', 'outline'], 'solid')"
    :backspace="choice('backspace', ['edit', 'select', 'remove'], 'edit')"
    :editable="flag('editable')"
    :clearable="flag('clearable')"
    :add-on-blur="flag('addOnBlur')"
    :add-on-paste="flag('addOnPaste')"
    :allow-duplicates="flag('allowDuplicates')"
    :restrict-to-suggestions="flag('restrictToSuggestions')"
    :open-on-focus="flag('openOnFocus')"
    :required="flag('required')"
    :readonly="flag('readonly')"
    :disabled="flag('disabled')"
    :labels="labels"
    @update:model-value="emit('update', 'value', $event ?? [])"
  />
</template>
