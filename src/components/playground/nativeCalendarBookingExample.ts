import { mountDatePickerField, mountTimePickerField, mountPeriodPickerField, type NativeDatePickerFieldOptions, type NativeTimePickerFieldOptions, type NativePeriodPickerFieldOptions } from '@palmui/date-picker'
import { mountAppointmentBooking, type NativeAppointmentBookingOptions, type AppointmentRequest } from '@palmui/booking'
import { datePickerFormat, datePickerOptions, datePickerValue, dateSelectionCode, formatCalendarValue, formatLocalDate, periodPickerOptions, periodPickerValue, timePickerOptions, timePickerValue } from './datePickerExample'
import { exampleDays, exampleDate } from './bookingExample'
import { example, json, type NativeExample } from './nativeExampleFactory'
import type { PlaygroundValues, PropValue } from './types'

type Translate = (message:string)=>string
const text=(v:PlaygroundValues,key:string)=>typeof v[key]==='string'?String(v[key]):''
const flag=(v:PlaygroundValues,key:string)=>v[key]===true
const language=(locale:string)=>locale==='ru'?'ru' as const:'en' as const
const choice=<const T extends string>(v:PlaygroundValues,key:string,options:readonly T[],fallback:T):T=>options.find(item=>item===v[key])??fallback
const field=(v:PlaygroundValues)=>({label:text(v,'label'),appearance:choice(v,'appearance',['subtle','filled','transparent','transparent-strong','borderless','borderless-raised'],'filled'),size:choice(v,'size',['sm','md','lg'],'md')})
// Unlike JSON Date serialization, generated examples preserve civil date and time values.
function literal(value:unknown):string{
 if(value instanceof Date)return dateSelectionCode(value)
 if(Array.isArray(value))return '['+value.map(literal).join(', ')+']'
 if(value&&typeof value==='object')return '{ '+Object.entries(value).filter(([,v])=>v!==undefined&&typeof v!=='function').map(([key,v])=>json(key)+': '+literal(v)).join(', ')+' }'
 return json(value)??'undefined'
}
const pickerCss=['@palmui/popover/dropdown-menu.css']
function source(name:string,options:object){
 return 'const binding = '+name+'(el("field"), { ...'+literal(options)+', onChange: (value, reason) => console.log(value, reason) })\n// binding.destroy() when unmounting'
}
export function nativeCalendarBookingExample(id:string,values:PlaygroundValues,t:Translate,locale:string,onUpdate:(key:string,value:PropValue)=>void):NativeExample|undefined{
 if(id==='date-picker'){
   const settings=(v:PlaygroundValues,locale:string):NativeDatePickerFieldOptions=>{
     const options=datePickerOptions(v,language(locale))
     return {...field(v),format:datePickerFormat(v.format),options,value:datePickerValue(text(v,'value'),options),onChange:value=>onUpdate('value',value instanceof Date?formatLocalDate(value,options.enableTime):formatCalendarValue(value))}
   }
   let binding:ReturnType<typeof mountDatePickerField>|undefined,wrapper:HTMLElement|undefined
   const initial=settings(values,locale)
   const result=example('date-picker',['mountDatePickerField'],'<div class="date-picker-preview" data-demo="field"></div>',source('mountDatePickerField',initial),(_,el)=>{
     wrapper=el('field');wrapper.classList.toggle('date-picker-preview--range',Boolean(initial.options?.inline&&initial.options.months===2))
     binding=mountDatePickerField(wrapper,initial);return ()=>{binding?.destroy();binding=undefined;wrapper=undefined}
   },pickerCss)
   return {...result,update(v,_tr,lang){const options=settings(v,lang);wrapper?.classList.toggle('date-picker-preview--range',Boolean(options.options?.inline&&options.options.months===2));binding?.update(options)}}
 }
 if(id==='time-picker'){
   const settings=(v:PlaygroundValues,locale:string):NativeTimePickerFieldOptions=>{
     const options=timePickerOptions(v,language(locale))
     return {...field(v),options,value:timePickerValue(text(v,'value'),options),onChange:value=>onUpdate('value',value??'')}
   }
   let binding:ReturnType<typeof mountTimePickerField>|undefined
   const initial=settings(values,locale)
   const result=example('date-picker',['mountTimePickerField'],'<div class="date-picker-preview date-picker-preview--time" data-demo="field"></div>',source('mountTimePickerField',initial),(_,el)=>{binding=mountTimePickerField(el('field'),initial);return ()=>{binding?.destroy();binding=undefined}},pickerCss)
   return {...result,update(v,_tr,lang){binding?.update(settings(v,lang))}}
 }
 if(id==='period-picker'){
   const settings=(v:PlaygroundValues,locale:string):NativePeriodPickerFieldOptions=>{
     const options=periodPickerOptions(v,language(locale))
     return {...field(v),options,value:periodPickerValue(text(v,'value'),options),onChange:value=>onUpdate('value',value??'')}
   }
   let binding:ReturnType<typeof mountPeriodPickerField>|undefined
   const initial=settings(values,locale)
   const result=example('date-picker',['mountPeriodPickerField'],'<div class="date-picker-preview" data-demo="field"></div>',source('mountPeriodPickerField',initial),(_,el)=>{binding=mountPeriodPickerField(el('field'),initial);return ()=>{binding?.destroy();binding=undefined}},pickerCss)
   return {...result,update(v,_tr,lang){binding?.update(settings(v,lang))}}
 }
 if(id==='appointment-booking'){
   let binding:ReturnType<typeof mountAppointmentBooking>|undefined,wrapper:HTMLElement|undefined,result:HTMLElement|undefined,last:AppointmentRequest|undefined,translate=t
   function clearResult(){last=undefined;result?.remove()}
   function renderResult(){if(!wrapper||!last)return;result??=wrapper.ownerDocument.createElement('p');result.className='booking-preview__result';result.setAttribute('role','status');result.textContent=translate('Выбрано')+' '+last.date+' · '+last.slot.label;if(!result.isConnected)wrapper.append(result)}
   const settings=(v:PlaygroundValues,locale:string):Omit<NativeAppointmentBookingOptions,'days'|'value'>=>({
     view:choice(v,'view',['week','month'],'week'),locale:language(locale),weekStartsOn:text(v,'weekStartsOn')==='0'?0:1,showConfirm:flag(v,'showConfirm'),disabled:flag(v,'disabled'),pending:flag(v,'pending'),error:text(v,'error'),
     onChange:clearResult,onConfirm:request=>{last=request;renderResult()}
   })
   const initial:NativeAppointmentBookingOptions={...settings(values,locale),days:exampleDays,value:{date:exampleDate,slotId:null}}
   const resultExample=example('booking',['mountAppointmentBooking'],'<div class="input-preview booking-preview" data-demo="field"></div>',
     'const binding = mountAppointmentBooking(el("field"), { ...'+literal(initial)+', onConfirm: request => console.log(request) })\n// binding.destroy() when unmounting',
     (_,el)=>{wrapper=el('field');binding=mountAppointmentBooking(wrapper,initial);return ()=>{binding?.destroy();binding=undefined;clearResult();wrapper=undefined;result=undefined}},['@palmui/date-picker/styles.css',...pickerCss])
   return {...resultExample,update(v,tr,lang){translate=tr;binding?.update(settings(v,lang));renderResult()}}
 }
}
