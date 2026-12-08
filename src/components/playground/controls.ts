import { supportsNative, nativeControlAvailable } from './nativeSupport'
import { DEFAULT_TONE_OPTIONS, type TonePickerOption } from '../ui/tone-picker/types'
import { textLimit } from '../ui/input/length'
import type { FieldCounterMode } from '../ui'
import type { PlaygroundDefinition, PlaygroundValues, PropControl } from './types'
import { carouselCanFade } from './carouselExample'
import { isUnderlineButtonEffect } from '../ui/button.types'

export function tonePickerOptions(values: PlaygroundValues): TonePickerOption[] {
  const palette = values.palette === 'brand' ? ['white', 'accent', 'blue'] : values.palette === 'status' ? ['green', 'yellow', 'red'] : ['white', 'blue', 'accent', 'green', 'yellow', 'red']
  return DEFAULT_TONE_OPTIONS.filter(option => option.value !== null && palette.includes(option.value))
    .map(option => ({ ...option, disabled: option.value === 'red' && values.disableRed === true }))
}

function counterAvailable(values: PlaygroundValues) {
  const rawMask = values.control === 'input' && values.masked === true && Boolean(values.mask) && values.unmask === true
  return inputLengthLimit(values) !== undefined && !rawMask
}

export function inputLengthLimit(values: PlaygroundValues) {
  return values.limitLength === true && typeof values.maxlength === 'number' ? textLimit(values.maxlength) : undefined
}

export function inputCounterMode(values: PlaygroundValues): FieldCounterMode {
  const { counter } = values
  return counterAvailable(values) && (counter === 'progress' || counter === 'text') ? counter : false
}

/** One applicability policy for controls, docs, change counts and copied props. */
export function visibleControls(definition: PlaygroundDefinition, values: PlaygroundValues): PropControl[] {
  const { id } = definition
  return definition.controls.filter(field => {
    const key = field.key
    if (values.renderer === 'vanilla' && supportsNative(id) && !nativeControlAvailable(id, key)) return false
    if (id === 'slider') {
      if (values.variant === 'elastic' && ['range', 'endValue', 'minStepsBetweenThumbs', 'orientation', 'inverted', 'size',
        'tone', 'showValue', 'showValueLabel', 'marks', 'showMarkLabels'].includes(key)) return false
      if (['endValue', 'minStepsBetweenThumbs'].includes(key)) return values.range === true
      if (key === 'showMarkLabels') return values.marks === true
    }
    if (field.visibleWhen && values[field.visibleWhen.key] !== field.visibleWhen.value) return false
    if (definition.family === 'date-picker') {
      if (values.inline === true && ['format', 'size'].includes(key)) return false
      if (id === 'date-picker') {
        const calendar = values.view === 'calendar'
        const range = calendar && values.mode === 'range'
        const single = !calendar || (values.mode !== 'range' && values.mode !== 'multiple')
        if (['months', 'presets', 'confirm'].includes(key)) return range
        if (['mode', 'showOutsideDays', 'showWeekNumbers', 'fixedWeeks', 'monthYearNavigation', 'showToday'].includes(key)) return calendar
        if (key === 'closeOnSelect') return calendar && (single ? values.enableTime !== true : !(range && values.confirm === true))
        if (key === 'enableTime' || key === 'minuteStep') return single
        if (['monthDisplay', 'showNow'].includes(key)) return !calendar
        if (['loop', 'visibleRows'].includes(key)) return !calendar || (single && values.enableTime === true)
      }
      if (id === 'period-picker' && values.view !== 'wheel' && ['loop', 'visibleRows'].includes(key)) return false
    }
    if (id === 'timeline' && key === 'stickyDays') return values.groupByDay === true
    if (key === 'counter') return id === 'carousel' ? values.indicator !== 'counter' : counterAvailable(values)
    if (id === 'fields') {
      const input = values.control === 'input'
      if (key === 'type') return input && values.masked !== true
      if (key === 'mask' || key === 'unmask') return input && values.masked === true
      if (key === 'underlineOrigin') return input && values.variant === 'underline'
      if (['leading', 'trailing', 'masked', 'variant'].includes(key)) return input
    }
    if (id === 'otp-input' && key === 'placeholder') return false
    if (id === 'password-input' && ['strengthDebounce', 'strengthVariant'].includes(key)) return values.showStrength === true
    if (id === 'password-input' && key === 'underlineOrigin') return values.variant === 'underline'
    if (id === 'otp-input' && key === 'status' && values.error) return false
    if (id === 'phone-input') {
      if (key === 'prefix') return values.variant === 'plain'
      if (key === 'countryDisplay') return values.variant !== 'plain'
    }
    if (id === 'email-input') {
      if (key === 'domains') return values.variant === 'combined' || values.suggestDomains === true
      if (key === 'localPartAlign') return values.variant === 'combined'
      if (['showIcon', 'suggestDomains'].includes(key)) return values.variant !== 'combined'
    }
    if (id === 'numbers') {
      if (key === 'wheelLoop') return values.wheel !== 'off' && typeof values.min === 'number' && typeof values.max === 'number' && Number.isFinite(values.min) && Number.isFinite(values.max)
      if (key === 'holdToRepeat' || key === 'stepperAppearance') return values.steppers !== 'none'
    }
    if (id === 'currency' && ['step', 'largeStep', 'holdToRepeat'].includes(key)) return values.steppers !== 'none'
    if (id === 'carousel' && key === 'peek') return values.layout === 'standard' && Number.isInteger(values.slidesPerView ?? 1)
    if (id === 'carousel' && key === 'arrowPosition') return values.arrows !== 'never'
    if (id === 'carousel' && ['interval', 'progress'].includes(key)) return values.autoplayMode !== 'continuous'
    if (id === 'carousel' && ['scrollSpeed', 'scrollDirection'].includes(key)) return values.autoplayMode === 'continuous'
    if (id === 'video-card' && ['playback', 'provider', 'mode'].includes(key)) return typeof values.src === 'string' && Boolean(values.src.trim())
    if (id === 'video-card' && key === 'layout') return values.variant !== 'overlay' && values.variant !== 'publication'
    if (definition.family === 'select') {
      const cascade = values.scenario === 'cascade', multiple = values.scenario === 'multiple', alternative = values.variant === 'alternative'
      if (key === 'searchable') return !alternative && !cascade
      if (key === 'showSelectAll') return multiple
      if (key === 'toggleSelect' || key === 'nullable') return !multiple && !cascade
      if (key === 'maxTagRows' || key === 'tagIcon') return multiple && !alternative
      if (key === 'alignItemWithTrigger') return alternative && !cascade
      if (key === 'optionIcon') return !cascade
      if (key === 'virtual' || key === 'failNext') return values.scenario === 'async'
    }
    if (id === 'feedback' && key === 'title') return values.control === 'alert'
    if (id === 'top-menu' && key === 'action') return values.showActions === true
    if (definition.family === 'overlay' && values.renderer === 'vanilla' && ['api', 'keepMounted'].includes(key)) return false
    if (definition.family === 'overlay' && ['closeOnEsc', 'closeOnBackdrop'].includes(key)) return values.persistent !== true
    if (id === 'tone-picker' && key === 'disableRed') return values.palette !== 'brand'
    if (id === 'data-filters' && (key === 'allowOr' || key === 'allowGroups')) return values.variant !== 'fields'
    return true
  }).map(field => {
    if ((id === 'buttons' || id === 'icon-buttons') && field.key === 'effect') {
      const recommendations: Readonly<Record<string, string>> = {
        "primary": "Для primary и цветовых тонов: bloom, направленные заливки, glow и мягкий подъём.",
        "secondary": "Для secondary: bloom, направленные заливки, border-draw и volt.",
        "outline": "Для outline: border-draw, volt, glow или направленная заливка.",
        "ghost": "Для ghost: bloom, мягкие заливки и volt; массивные тени — только для акцентных действий.",
        "danger": "Для danger: спокойное наведение, bloom, заливка или border-draw; избегайте навязчивой пульсации.",
        "text": "Для text: обычное или направленное подчёркивание; объёмные эффекты меняют визуальную роль кнопки."
      }
      return {
        ...field,
        options: field.options?.filter(option => values.variant === 'text' || !isUnderlineButtonEffect(option.value)),
        help: recommendations[String(values.variant)] ?? recommendations.primary,
      }
    }
    if (id === 'carousel' && field.key === 'transition' && !carouselCanFade(values)) {
      return { ...field, options: field.options?.filter(option => option.value !== 'fade') }
    }
    if (field.key !== 'value') return field
    if (id === 'tone-picker') return { ...field, options: tonePickerOptions(values).map(option => ({ value: option.value!, label: option.value! })) }
    return field
  })
}

export function previewAxes(definition: PlaygroundDefinition, values: PlaygroundValues) {
  const { id } = definition
  const underline = values.variant === 'underline' && (['tabs', 'password-input'].includes(id) || id === 'fields' && values.control === 'input')
  return {
    radius: !['colors', 'typography', 'switcher', 'checkbox', 'radio', 'choice-chips', 'feedback', 'breadcrumb', 'tone-picker', 'video-embed', 'progress', 'route-progress', 'spinner', 'notification-bell', 'comment-subscription-button', 'data-filters'].includes(id) && !underline && (definition.family !== 'avatar' || values.shape === 'rounded'),
    density: (['buttons', 'icon-buttons', 'tabs'].includes(id) && values.size === 'md') || ['cards', 'table', 'tree-view', 'overlays', 'drawer', 'top-menu'].includes(id),
  }
}
