import { mountNumberField, type NativeNumberFieldOptions } from '@palmui/forms'
import { example, json, type NativeExample } from './nativeExampleFactory'
import type { PlaygroundValues, PropValue } from './types'

const text = (values: PlaygroundValues, key: string) => typeof values[key] === 'string' ? String(values[key]) : ''
const flag = (values: PlaygroundValues, key: string) => values[key] === true
const number = (values: PlaygroundValues, key: string) => typeof values[key] === 'number' && Number.isFinite(values[key]) ? Number(values[key]) : undefined
function choice<const T extends string>(values: PlaygroundValues, key: string, choices: readonly T[], fallback: T): T {
  return choices.find(value => value === values[key]) ?? fallback
}
export function nativeNumberExample(values: PlaygroundValues, t: (s: string) => string, onUpdate: (key:string,value:PropValue)=>void): NativeExample {
  const options = (v: PlaygroundValues): NativeNumberFieldOptions => ({
    value: number(v, 'value') ?? null, label: text(v, 'label'), hint: text(v, 'hint'), error: text(v, 'error'),
    placeholder: text(v, 'placeholder'), required: flag(v, 'required'), readonly: flag(v, 'readonly'), disabled: flag(v, 'disabled'),
    appearance: choice(v,'appearance',['subtle','filled','transparent','transparent-strong','borderless','borderless-raised'],'filled'),
    size: choice(v,'size',['sm','md','lg'],'md'),
    steppers: choice(v,'steppers',['end','split','stacked','none'],'end'),
    stepperAppearance: choice(v,'stepperAppearance',['auto','hover','none'],'auto'),
    step: number(v,'step'), largeStep: number(v,'largeStep'), min: number(v,'min'), max: number(v,'max'),
    holdToRepeat: flag(v,'holdToRepeat'), wheel: v.wheel === 'off' ? false : choice(v,'wheel',['focus','hover'],'focus'),
    wheelLoop: flag(v,'wheelLoop'), decrementLabel: t('Уменьшить значение'), incrementLabel: t('Увеличить значение'),
    onChange: value => onUpdate('value',value),
  })
  let binding: ReturnType<typeof mountNumberField> | undefined
  const initial = options(values)
  const result = example('forms',['mountNumberField'],'<div class="input-preview" data-demo="field"></div>',
    'const binding = mountNumberField(el("field"), { ...'+json(initial)+', onChange: value => console.log(value) })\n// binding.destroy() when unmounting',
    (_,el) => { binding=mountNumberField(el('field'),initial); return ()=>{binding?.destroy();binding=undefined} })
  return {...result,update(v){binding?.update(options(v))}}
}
