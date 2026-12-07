<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import { FileUpload } from '@palmui/vue-upload'
import { FileDropzone } from '@palmui/vue-upload'
import { ImageUpload } from '@palmui/vue-upload'
import type { Appearance, FieldSize } from '../ui/types'
import { demoFileUpload, localizedFileUploadLabels } from './fileUploadExample'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues } from './types'

const { id, values } = defineProps<{ id: string; values: PlaygroundValues }>()
const { t, language } = useGalleryPreferences()
const { text, flag, number } = usePreviewValues(() => values, () => {})
const files = shallowRef<readonly File[]>([])
const control = computed(() => id === 'image-upload' ? ImageUpload : id === 'file-dropzone' ? FileDropzone : FileUpload)
const fieldStyle = computed(() => id === 'file-upload' ? { appearance: text('appearance') as Appearance, size: text('size') as FieldSize } : {})
const maxSize = computed(() => {
  const mb = number('maxFileSizeMb')
  return mb === undefined ? undefined : mb * 1024 ** 2
})
</script>

<template>
  <component :is="control" v-model="files" v-bind="fieldStyle" class="file-upload-preview"
    :label="t(text('label') || (id === 'image-upload' ? 'Изображения' : 'Загрузка файлов'))" :hint="t(text('hint'))"
    :accept="text('accept')" :max-files="number('maxFiles')" :max-file-size="maxSize" :multiple="flag('multiple')"
    :auto-upload="flag('autoUpload')" :disabled="flag('disabled')" :upload="demoFileUpload"
    :locale="language" :labels="localizedFileUploadLabels(t)" />
</template>
