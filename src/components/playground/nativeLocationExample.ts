import { mountCountrySelect, mountTimeZoneSelect, type NativeCountrySelectOptions, type NativeTimeZoneSelectOptions } from '@palmui/select'
import { phoneCountries } from '@palmui/forms/phone'
import { example, json } from './nativeExampleFactory'
import { countrySelectValue, suggestedTimeZones, timeZoneExampleDate } from './locationSelectExample'
import type { PlaygroundValues, PropValue } from './types'
import 'flag-icons/css/flag-icons.min.css'

const flagNode = (code:string, document:Document) => {
  const node=document.createElement('span')
  node.className='fi fi-'+code.toLowerCase()
  node.setAttribute('aria-hidden','true')
  return node
}
export function nativeLocationExample(id:string, values:PlaygroundValues, locale:string, onUpdate:(key:string,value:PropValue)=>void) {
  const text=(key:string)=>typeof values[key]==='string'?String(values[key]):''
  const flag=(key:string)=>values[key]===true
  const common={
    locale,label:text('label'),placeholder:text('placeholder'),clearable:flag('clearable'),required:flag('required'),disabled:flag('disabled'),error:flag('error'),
    appearance:(['subtle','filled','transparent','transparent-strong','borderless','borderless-raised'] as const).find(v=>v===values.appearance)??'filled',
    size:(['sm','md','lg'] as const).find(v=>v===values.size)??'md',
  }
  const markup='<div data-demo="location" class="input-preview"></div>'
  if(id==='country-select'){
    const opts:Omit<NativeCountrySelectOptions,'countries'|'renderFlag'>={
      ...common,name:'country',modelValue:countrySelectValue(text('value')),
      prefix:(['flag','icon','code','calling-code','none'] as const).find(v=>v===values.prefix)??'flag',
      showFlag:flag('showFlag'),showCountryCode:flag('showCountryCode'),showCallingCode:flag('showCallingCode'),
    }
    const source=[
      "import { phoneCountries } from '@palmui/forms/phone'",
      "const opts = "+json(opts),
      "const renderFlag = (code, document) => { const node = document.createElement('span'); node.className = 'fi fi-' + code.toLowerCase(); node.setAttribute('aria-hidden', 'true'); return node }",
      "const binding = mountCountrySelect(el('location'), { ...opts, countries: phoneCountries(opts.locale), renderFlag })",
      "// binding.destroy() when unmounting",
    ].join('\n')
    return example('select',['mountCountrySelect'],markup,source,(_,el)=>
      mountCountrySelect(el('location'),{...opts,countries:phoneCountries(locale),renderFlag:flagNode,onChange:value=>onUpdate('value',value)}).destroy,
      ['flag-icons/css/flag-icons.min.css'])
  }
  const date=timeZoneExampleDate(text('date'))
  const opts:NativeTimeZoneSelectOptions={
    ...common,name:'timezone',modelValue:text('value').trim()||null,
    prefix:values.prefix==='offset'||values.prefix==='none'?values.prefix:'icon',
    groupBy:values.groupBy==='offset'||values.groupBy==='none'?values.groupBy:'region',
    showOffset:flag('showOffset'),showTime:flag('showTime'),searchable:flag('searchable'),detect:flag('detect'),
    suggestedZones:flag('showSuggested')?suggestedTimeZones:undefined,
  }
  const source="const binding = mountTimeZoneSelect(el('location'), { ..."+json(opts)+(date?", date: new Date("+json(date.toISOString())+")":"")+" })\n// binding.destroy() when unmounting"
  return example('select',['mountTimeZoneSelect'],markup,source,(_,el)=>
    mountTimeZoneSelect(el('location'),{...opts,date,onChange:value=>onUpdate('value',value)}).destroy)
}
