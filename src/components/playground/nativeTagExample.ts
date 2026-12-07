import { mountTagInput, type TagBindingOptions } from '@palmui/forms'
import { example, json } from './nativeExampleFactory'
import { tagInputItems, localizedTagInputLabels } from './tagInputExample'
import type { PlaygroundValues, PropValue } from './types'

export function nativeTagExample(values: PlaygroundValues, t: (message: string) => string, onUpdate: (key:string,value:PropValue)=>void) {
  const text = (key: string) => typeof values[key] === 'string' ? String(values[key]) : ''
  const flag = (key: string) => values[key] === true
  const max = typeof values.max === 'number' && Number.isFinite(values.max) ? values.max : undefined
  const opts: TagBindingOptions = {
    value:tagInputItems(values.value), suggestions:tagInputItems(values.suggestions),
    label:text('label'), hint:text('hint'), placeholder:text('placeholder'), error:text('error'), name:'tags',
    ...(max !== undefined ? {max} : {}),
    appearance:(['subtle','filled','transparent','transparent-strong','borderless','borderless-raised'] as const).find(v=>v===values.appearance)??'filled',
    size:(['sm','md','lg'] as const).find(v=>v===values.size)??'md',
    chipVariant:values.chipVariant==='outline'?'outline':'solid',
    backspace:values.backspace==='select'||values.backspace==='remove'?values.backspace:'edit',
    editable:flag('editable'), clearable:flag('clearable'), addOnBlur:flag('addOnBlur'), addOnPaste:flag('addOnPaste'),
    allowDuplicates:flag('allowDuplicates'), restrictToSuggestions:flag('restrictToSuggestions'), openOnFocus:flag('openOnFocus'),
    required:flag('required'), readonly:flag('readonly'), disabled:flag('disabled'), labels:localizedTagInputLabels(t),
  }
  const markup='<div data-demo="tags" class="input-preview tag-input-preview"></div>'
  return example('forms',['mountTagInput'],markup,"const binding = mountTagInput(el('tags'), "+json(opts)+")\n// binding.destroy() when unmounting",(_,el)=>
    mountTagInput(el('tags'),{...opts,onChange:next=>onUpdate('value',next)}).destroy,
    ['@palmui/popover/dropdown-menu.css'])
}
