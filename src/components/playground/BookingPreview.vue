<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'
import AppointmentBooking from '../ui/AppointmentBooking.vue'
import TimeSlotPicker from '../ui/TimeSlotPicker.vue'
import type { AppointmentRequest, AppointmentSelection } from '../ui'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import { exampleDate, exampleDays, exampleSlots } from './bookingExample'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues, PropValue } from './types'

const props = defineProps<{ id: string; values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: string, value: PropValue] }>()
const { language, t } = useGalleryPreferences()
const { text, number, flag, choice, setModel } = usePreviewValues(() => props.values, (key, value) => emit('update', key, value))
const selection = shallowRef<AppointmentSelection | null>({ date: exampleDate, slotId: null })
const view = computed(() => choice('view', ['week', 'month'], 'week'))
const result = shallowRef<AppointmentRequest>()
watch(selection, () => { result.value = undefined })
</script>

<template>
  <div class="input-preview" :class="{ 'booking-preview': id === 'appointment-booking' }">
    <TimeSlotPicker v-if="id === 'time-slot-picker'" :model-value="text('value') || null" :slots="exampleSlots" :label="text('label')"
      :variant="choice('variant', ['soft', 'solid'], 'soft')"
      :layout="choice('layout', ['grid', 'list'], 'grid')" :columns="number('columns')" :disabled="flag('disabled')" :required="flag('required')"
      :empty-label="t('Нет доступных слотов')" :unavailable-label="t('Недоступно')" @update:model-value="setModel" />
    <template v-else>
      <AppointmentBooking v-model="selection" :view="view" :days="exampleDays" :locale="language"
        :week-starts-on="text('weekStartsOn') === '0' ? 0 : 1" :disabled="flag('disabled')" :pending="flag('pending')"
        :show-confirm="flag('showConfirm')" :error="text('error')" @confirm="result = $event" />
      <p v-if="result" class="booking-preview__result" role="status">{{ t('Выбрано') }} {{ result.date }} · {{ result.slot.label }}</p>
    </template>
  </div>
</template>
