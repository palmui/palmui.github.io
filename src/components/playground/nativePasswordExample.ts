import { mountPasswordField, type PasswordFieldOptions } from '@palmui/forms'
import { passwordInputLabels } from './passwordInputExample'
import { inputCounterMode, inputLengthLimit } from './controls'
import { example, json, type NativeExample } from './nativeExampleFactory'
import type { PlaygroundValues, PropValue } from './types'

type Translate = (message:string)=>string
const text=(v:PlaygroundValues,key:string)=>typeof v[key]==='string'?String(v[key]):''
const flag=(v:PlaygroundValues,key:string)=>v[key]===true
const choice=<const T extends string>(v:PlaygroundValues,key:string,items:readonly T[],fallback:T):T=>items.find(item=>item===v[key])??fallback
export function nativePasswordExample(values:PlaygroundValues,t:Translate,onUpdate:(key:string,value:PropValue)=>void):NativeExample {
  let binding:ReturnType<typeof mountPasswordField>|undefined
  // Password text never enters the inspector, generated source, or URL.
  const settings=(v:PlaygroundValues,tr:Translate):PasswordFieldOptions=>({
    label:text(v,'label'),hint:text(v,'hint'),error:text(v,'error'),placeholder:text(v,'placeholder'),name:'password',
    autocomplete:text(v,'autocomplete'),disabled:flag(v,'disabled'),readonly:flag(v,'readonly'),required:flag(v,'required'),
    maxlength:inputLengthLimit(v),counter:inputCounterMode(v),
    appearance:choice(v,'appearance',['subtle','filled','transparent','transparent-strong','borderless','borderless-raised'],'filled'),
    size:choice(v,'size',['sm','md','lg'],'md'),variant:choice(v,'variant',['standard','underline'],'standard'),underlineOrigin:choice(v,'underlineOrigin',['left','center','right'],'center'),
    visible:flag(v,'visible'),showIcon:flag(v,'showIcon'),showToggle:flag(v,'showToggle'),showStrength:flag(v,'showStrength'),
    strengthVariant:choice(v,'strengthVariant',['segments','progress'],'segments'),strengthDebounce:typeof v.strengthDebounce==='number'?v.strengthDebounce:undefined,
    ...passwordInputLabels(tr),onVisibleChange:visible=>onUpdate('visible',visible),
  })
  const initial=settings(values,t)
  const result=example('forms',['mountPasswordField'],'<div class="input-preview" data-demo="field"></div>',
    'const binding = mountPasswordField(el("field"), '+json(initial)+')\n// binding.destroy() when unmounting',
    (_,el)=>{binding=mountPasswordField(el('field'),initial);return ()=>{binding?.destroy();binding=undefined}})
  return {...result,update(v,tr){binding?.update(settings(v,tr))}}
}
