import { mountOtpField, type OtpFieldOptions } from '@palmui/forms'
import { example, json, type NativeExample } from './nativeExampleFactory'
import type { PlaygroundValues, PropValue } from './types'

type Translate = (message:string)=>string
const text=(v:PlaygroundValues,key:string)=>typeof v[key]==='string'?String(v[key]):''
const flag=(v:PlaygroundValues,key:string)=>v[key]===true
const choice=<const T extends string>(v:PlaygroundValues,key:string,items:readonly T[],fallback:T):T=>items.find(item=>item===v[key])??fallback
export function nativeOtpExample(values:PlaygroundValues,t:Translate,onUpdate:(key:string,value:PropValue)=>void):NativeExample {
  let binding:ReturnType<typeof mountOtpField>|undefined
  function complete(value:string){
    const status=value==='123456'?'success':'error'
    binding?.update({status})
    onUpdate('status',status)
  }
  const settings=(v:PlaygroundValues,tr:Translate):OtpFieldOptions=>({
    label:text(v,'label'),hint:text(v,'hint'),error:text(v,'error'),name:'otp',value:text(v,'value'),
    length:typeof v.length==='number'?v.length:6,type:choice(v,'type',['numbers','letters','both'],'numbers'),
    status:choice(v,'status',['idle','success','error'],'idle'),mask:flag(v,'mask'),
    appearance:choice(v,'appearance',['subtle','filled','transparent','transparent-strong','borderless','borderless-raised'],'filled'),
    size:choice(v,'size',['sm','md','lg'],'md'),required:flag(v,'required'),disabled:flag(v,'disabled'),readonly:flag(v,'readonly'),
    slotLabel:tr('Символ {index} из {length}'),successLabel:tr('Код принят.'),errorLabel:tr('Проверьте код подтверждения.'),
    onChange:value=>onUpdate('value',value),onComplete:complete,
  })
  const initial=settings(values,t)
  const result=example('forms',['mountOtpField'],'<div class="input-preview input-preview--otp" data-demo="field"></div>',
    'const binding = mountOtpField(el("field"), {...'+json(initial)+',onChange: value => console.log(value),onComplete: value => binding.update({status:value==="123456"?"success":"error"})})\n// binding.destroy() when unmounting',
    (_,el)=>{binding=mountOtpField(el('field'),initial);return ()=>{binding?.destroy();binding=undefined}})
  return {...result,update(v,tr){binding?.update(settings(v,tr))}}
}
