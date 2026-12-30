<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { isSupportedCountry } from 'libphonenumber-js'
import { IconPhone, IconUser, IconSearch, IconMail, IconInfoCircle, IconX } from '@tabler/icons-vue'
import Input from '../ui/Input.vue'
import Field from '../ui/Field.vue'
import NumberInput from '../ui/NumberInput.vue'
import CurrencyInput from '../ui/CurrencyInput.vue'
import PhoneInput from '../ui/PhoneInput.vue'
import EmailInput from '../ui/EmailInput.vue'
import PasswordInput from '../ui/PasswordInput.vue'
import OtpInput from '../ui/OtpInput.vue'
import type { PhoneCountry, Appearance, FieldSize } from '../ui'
import { usePreviewValues } from './usePreviewValues'
import { inputCounterMode, inputLengthLimit } from './controls'
import { passwordInputLabels } from './passwordInputExample'
import { emailExampleLabels, otpExampleLabels } from './formExampleLabels'
import type { PlaygroundValues, PropValue } from './types'
import { useGalleryPreferences } from '../../data/galleryPreferences'
const { language, t } = useGalleryPreferences()
const props = defineProps<{ id: string; values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: string, value: PropValue] }>()
const { text, number, flag, choice, modelText, setModel } = usePreviewValues(() => props.values, (key, value) => emit('update', key, value))
const appearance = computed(() => choice<Appearance>('appearance', ['subtle', 'filled', 'transparent', 'transparent-strong', 'borderless', 'borderless-raised'], 'filled'))
const size = computed(() => choice<FieldSize>('size', ['sm', 'md', 'lg'], 'md'))
const common = computed(() => ({ label: text('label'), hint: text('hint'), error: text('error'), required: flag('required'), readonly: flag('readonly'), disabled: flag('disabled'), appearance: appearance.value, size: size.value }))
const stepper = computed(() => ({
  decrementLabel: t('Уменьшить значение'), incrementLabel: t('Увеличить значение'),
  steppers: choice('steppers', ['end', 'split', 'stacked', 'none'], 'end'), step: number('step'), largeStep: number('largeStep'), min: number('min'), max: number('max'), holdToRepeat: flag('holdToRepeat') }))
const country = computed<PhoneCountry>({ get() { const code = text('country').toUpperCase(); return isSupportedCountry(code) ? code : 'ES' }, set(value) { emit('update', 'country', value) } })
const nativeProps = computed(() => ({ placeholder: text('placeholder'), disabled: flag('disabled'), readonly: flag('readonly'), required: flag('required') }))
// Passwords are transient preview data, never part of URL-configured props.
const passwordValue = shallowRef('')
const passwordLabels = computed(() => passwordInputLabels(t))
const maxlength = computed(() => inputLengthLimit(props.values))
const counter = computed(() => inputCounterMode(props.values))
const fieldVariant = computed(() => text('control') === 'input' && text('variant') === 'underline' ? 'underline' : 'standard')
</script>
<template>
  <div class="input-preview" :class="{ 'input-preview--otp': id === 'otp-input' }">
    <CurrencyInput v-if="id === 'currency'" :model-value="number('value') ?? null" v-bind="{ ...common, ...stepper }" :currency-label="t('Валюта')" :placeholder="text('placeholder')" :currency="text('currency')" :locale="text('locale')" :currency-display="choice('currencyDisplay', ['symbol', 'narrowSymbol', 'code'], 'narrowSymbol')" :currency-position="choice('currencyPosition', ['auto', 'start', 'end'], 'auto')" :precision="number('precision')" :use-grouping="flag('useGrouping')" :allow-negative="flag('allowNegative')" @update:model-value="setModel" />
    <PasswordInput v-else-if="id === 'password-input'" v-model="passwordValue" v-bind="{ ...common, ...passwordLabels }" :visible="flag('visible')" :show-icon="flag('showIcon')" :show-toggle="flag('showToggle')" :show-strength="flag('showStrength')" :strength-variant="choice('strengthVariant', ['segments', 'progress'], 'segments')" :strength-debounce="number('strengthDebounce')" :maxlength="maxlength" :counter="counter" :placeholder="text('placeholder')" :autocomplete="text('autocomplete')" :variant="choice('variant', ['standard', 'underline'], 'standard')" :underline-origin="choice('underlineOrigin', ['left', 'center', 'right'], 'center')" @update:visible="emit('update', 'visible', $event)" />
    <EmailInput v-else-if="id === 'email-input'" v-model="modelText" v-bind="{ ...common, ...emailExampleLabels(t) }" :placeholder="text('placeholder')" :variant="choice('variant', ['plain', 'combined'], 'plain')" :domains="text('domains').split(',').map(value => value.trim()).filter(Boolean)" :show-icon="flag('showIcon')" :suggest-domains="flag('suggestDomains')" :local-part-align="choice('localPartAlign', ['start', 'end'], 'start')" />
    <PhoneInput v-else-if="id === 'phone-input'" v-model="modelText" v-model:country="country" :country-label="t('Страна телефона')" :country-list-label="t('Список опций')" v-bind="common" :placeholder="text('placeholder')" :locale="language" :variant="choice('variant', ['plain', 'split', 'combined'], 'combined')" :country-display="choice('countryDisplay', ['code', 'flag'], 'flag')" :validate="flag('validate')">
      <template v-if="text('prefix') !== 'none'" #prefix="slot"><IconPhone v-if="text('prefix') === 'phone'" :size="16" aria-hidden="true" /><img v-else-if="text('prefix') === 'flag'" :src="slot.flag" :alt="slot.country.name" width="20" height="15" /><strong v-else>+{{ slot.country.callingCode }}</strong></template>
    </PhoneInput>
    <OtpInput v-else-if="id === 'otp-input'" v-model="modelText" v-bind="{ ...common, ...otpExampleLabels(t) }" :length="number('length') ?? 6" :type="choice('type', ['numbers', 'letters', 'both'], 'numbers')" :status="choice('status', ['idle', 'success', 'error'], 'idle')" :mask="flag('mask')" @complete="value => emit('update', 'status', value === '123456' ? 'success' : 'error')" />
    <Field v-else v-slot="field" :value="modelText" :maxlength="maxlength" :counter="counter" :limit-message="t('Достигнут лимит: {limit} символов.')" :label="text('label')" :hint="text('hint')" :error="text('error')" :required="flag('required')" :appearance="appearance" :size="size" :variant="fieldVariant" :underline-origin="choice('underlineOrigin', ['left', 'center', 'right'], 'center')">
      <NumberInput v-if="id === 'numbers'" :model-value="number('value') ?? null" :id="field.id" :aria-describedby="field.describedBy" :aria-invalid="field.invalid" v-bind="{ ...nativeProps, ...stepper }" :stepper-appearance="choice('stepperAppearance', ['auto', 'hover', 'none'], 'auto')" :wheel="text('wheel') === 'off' ? false : choice('wheel', ['focus', 'hover'], 'focus')" :wheel-loop="flag('wheelLoop')" @update:model-value="setModel" />
      <textarea v-else-if="text('control') === 'textarea'" :id="field.id" v-model="modelText" class="palm-ui-textarea" rows="4" v-bind="nativeProps" :maxlength="field.maxlength" :aria-describedby="field.describedBy" :aria-invalid="field.invalid" />
      <div v-else-if="text('control') === 'group'" class="palm-ui-input-group"><span class="palm-ui-input-group__addon">palm /</span><Input :id="field.id" v-model="modelText" v-bind="nativeProps" :maxlength="field.maxlength" :aria-describedby="field.describedBy" :aria-invalid="field.invalid" /></div>
      <Input v-else :id="field.id" v-model="modelText" v-bind="nativeProps" :maxlength="field.maxlength" :type="flag('masked') ? 'text' : choice('type', ['text', 'email', 'password', 'search', 'url', 'tel'], 'text')" :mask="flag('masked') ? text('mask') : undefined" :unmask="flag('masked') && flag('unmask')" :aria-describedby="field.describedBy" :aria-invalid="field.invalid">
        <template v-if="text('leading') && text('leading') !== 'none'" #leading><IconUser v-if="text('leading') === 'user'" :size="16" aria-hidden="true" /><IconSearch v-else-if="text('leading') === 'search'" :size="16" aria-hidden="true" /><IconMail v-else-if="text('leading') === 'mail'" :size="16" aria-hidden="true" /><span v-else>https://</span></template>
        <template v-if="text('trailing') && text('trailing') !== 'none'" #trailing="scope"><IconInfoCircle v-if="text('trailing') === 'info'" :size="16" aria-hidden="true" /><button v-else type="button" class="palm-ui-input-action" :aria-label="t('Очистить поле')" :disabled="scope.disabled || scope.readonly" @click="modelText = ''; scope.focus()"><IconX :size="16" aria-hidden="true" /></button></template>
      </Input>
    </Field>
  </div>
</template>
