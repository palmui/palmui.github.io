import { mountProfileCard, type NativeProfileCardOptions } from '@palmui/cards'
import { mountColorPicker, type NativeColorPickerOptions } from '@palmui/color-picker'
import { mountTimeSlotPicker, type NativeTimeSlotPickerOptions } from '@palmui/booking'
import { example, json, type NativeExample } from './nativeExampleFactory'
import { profileCardPhoto, profileCardStats } from './profileCardExample'
import { exampleSlots } from './bookingExample'
import type { PlaygroundValues, PropValue } from './types'

type Translate = (s: string) => string
const str = (v: PlaygroundValues, key: string, fallback = '') => typeof v[key] === 'string' ? String(v[key]) : fallback
const flag = (v: PlaygroundValues, key: string) => v[key] === true
function choice<const T extends string>(v: PlaygroundValues, key: string, items: readonly T[], fallback: T): T {
  return items.find(item => item === v[key]) ?? fallback
}
export function nativeCardColorSlotsExample(id: string, values: PlaygroundValues, t: Translate, locale: string,
  onUpdate: (key:string,value:PropValue)=>void, notify:(message:string)=>void): NativeExample | undefined {
  if (id === 'profile-card') {
    const options = (v:PlaygroundValues, tr:Translate):NativeProfileCardOptions => ({
      name:str(v,'name'),description:str(v,'description'),imageSrc:profileCardPhoto(str(v,'imageSrc')),verified:flag(v,'verified'),
      saved:flag(v,'saved'),stats:profileCardStats(key=>str(v,key),tr),contactLabel:tr('Связаться'),saveLabel:tr('Сохранить профиль'),verifiedLabel:tr('Подтверждённый профиль'),
      onSavedChange:value=>onUpdate('saved',value),onContact:()=>notify('Действие «Связаться» выполнено'),
    })
    let binding:ReturnType<typeof mountProfileCard>|undefined
    const initial=options(values,t)
    const result=example('cards',['mountProfileCard'],'', 'const binding = mountProfileCard(root, '+json(initial)+')\n// binding.destroy() when the preview is disposed', root=>{binding=mountProfileCard(root,initial);return ()=>{binding?.destroy();binding=undefined}})
    return {...result,update(v,tr){binding?.update(options(v,tr))}}
  }
  if (id === 'color-picker') {
    const options=(v:PlaygroundValues,_tr:Translate,lang:string):NativeColorPickerOptions=>({
      value:str(v,'value')||null,label:str(v,'label'),locale:lang==='ru'?'ru':'en',
      appearance:choice(v,'appearance',['subtle','filled','transparent','transparent-strong','borderless','borderless-raised'],'filled'),
      size:choice(v,'size',['sm','md','lg'],'md'),clearable:flag(v,'clearable'),disabled:flag(v,'disabled'),readonly:flag(v,'readonly'),
      onChange:value=>onUpdate('value',value),
    })
    let binding:ReturnType<typeof mountColorPicker>|undefined
    const initial=options(values,t,locale)
    const result=example('color-picker',['mountColorPicker'],'<div class="input-preview" data-demo="field"></div>', 'const binding = mountColorPicker(el("field"), '+json(initial)+')\n// binding.destroy() when the preview is disposed',(_root,el)=>{binding=mountColorPicker(el('field'),initial);return ()=>{binding?.destroy();binding=undefined}},['@palmui/popover/dropdown-menu.css'])
    return {...result,update(v,tr,lang){binding?.update(options(v,tr,lang))}}
  }
  if (id === 'time-slot-picker') {
    const options=(v:PlaygroundValues,tr:Translate):NativeTimeSlotPickerOptions=>({
      slots:exampleSlots,value:str(v,'value')||null,label:str(v,'label'),variant:choice(v,'variant',['soft','solid'],'soft'),
      layout:choice(v,'layout',['grid','list'],'grid'),columns:typeof v.columns==='number'?v.columns:3,
      disabled:flag(v,'disabled'),required:flag(v,'required'),emptyLabel:tr('Нет доступных слотов'),unavailableLabel:tr('Недоступно'),
      onChange:value=>onUpdate('value',value),
    })
    let binding:ReturnType<typeof mountTimeSlotPicker>|undefined
    const initial=options(values,t)
    const result=example('booking',['mountTimeSlotPicker'],'<div class="input-preview" data-demo="field"></div>', 'const binding = mountTimeSlotPicker(el("field"), '+json(initial)+')\n// binding.destroy() when the preview is disposed',(_root,el)=>{binding=mountTimeSlotPicker(el('field'),initial);return ()=>{binding?.destroy();binding=undefined}})
    return {...result,update(v,tr){binding?.update(options(v,tr))}}
  }
}
