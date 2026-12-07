<script setup lang="ts">
import { computed } from 'vue'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import { ProfileCard } from '@palmui/vue-primitives'
import { profileCardPhoto, profileCardStats } from './profileCardExample'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues, PropValue } from './types'

const props = defineProps<{ values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: string, value: PropValue]; notify: [message: string] }>()
const { t } = useGalleryPreferences()
const { text, flag } = usePreviewValues(() => props.values, (key, value) => emit('update', key, value))
const saved = computed({ get: () => flag('saved'), set: (value: boolean) => emit('update', 'saved', value) })
const stats = computed(() => profileCardStats(text, t))
</script>

<template>
  <ProfileCard v-model:saved="saved" :name="text('name')" :description="text('description')"
    :image-src="profileCardPhoto(text('imageSrc'))" :verified="flag('verified')"
    :stats="stats" :contact-label="t('Связаться')" :save-label="t('Сохранить профиль')" :verified-label="t('Подтверждённый профиль')"
    @contact="emit('notify', 'Действие «Связаться» выполнено')" />
</template>
