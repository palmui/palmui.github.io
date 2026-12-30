<script setup lang="ts">
import { shallowRef, useTemplateRef } from 'vue'
import { IconLink, IconX } from '@tabler/icons-vue'
import Input from '../ui/Input.vue'
import InputGroup from '../ui/InputGroup.vue'
import Select from '../ui/select/Select.vue'
import type { Appearance, FieldSize, SelectModelValue } from '../ui'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues, PropValue } from './types'

const props = defineProps<{ values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: string, value: PropValue] }>()
const { t } = useGalleryPreferences()
const { text, flag, choice, modelText } = usePreviewValues(() => props.values, (key, value) => emit('update', key, value))
const input = useTemplateRef<InstanceType<typeof Input>>('input')
const protocol = shallowRef<SelectModelValue>('https://')
const protocols = [{ value: 'https://', label: 'https://' }, { value: 'http://', label: 'http://' }]

function clear(): void {
  modelText.value = ''
  input.value?.focus()
}
</script>

<template>
  <div class="input-preview">
    <InputGroup :label="text('label')" :hint="text('hint')" :error="text('error')" :required="flag('required')" :show-dividers="flag('showDividers')"
      :disabled="flag('disabled')" :readonly="flag('readonly')" :size="choice<FieldSize>('size', ['sm', 'md', 'lg'], 'md')"
      :appearance="choice<Appearance>('appearance', ['subtle', 'filled', 'transparent', 'transparent-strong', 'borderless', 'borderless-raised'], 'filled')">
      <template v-if="text('start') !== 'none'" #start="{ disabled, readonly }">
        <Select v-if="text('start') === 'select'" v-model="protocol" :options="protocols" :aria-label="t('Протокол')" :list-aria-label="t('Список опций')"
          :disabled="disabled || readonly" :searchable="false" :clearable="false" :toggle-select="false" />
        <span v-else class="palm-ui-input-group__addon">
          <IconLink v-if="text('start') === 'icon'" :size="16" aria-hidden="true" />
          <template v-else>https://</template>
        </span>
      </template>
      <template #default="{ id, describedBy, invalid, required, readonly, disabled }">
        <Input :id="id" ref="input" v-model="modelText" :placeholder="text('placeholder')" :required="required"
          :disabled="disabled" :readonly="readonly" :aria-describedby="describedBy" :aria-invalid="invalid" />
      </template>
      <template v-if="text('end') !== 'none'" #end="{ disabled, readonly }">
        <button v-if="text('end') === 'clear'" type="button" class="palm-ui-input-group__action"
          :aria-label="t('Очистить')" :disabled="disabled || readonly || !modelText" @click="clear">
          <IconX :size="16" aria-hidden="true" />
        </button>
        <span v-else class="palm-ui-input-group__addon">:443</span>
      </template>
    </InputGroup>
  </div>
</template>
