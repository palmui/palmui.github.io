import { mountPhoneInput as bindPhone, phoneCountries } from '@palmui/forms'
import { mountSelect } from '@palmui/select'

/**
 * @param {HTMLElement} host
 * @param {HTMLInputElement} input
 * @param {HTMLInputElement} hidden
 * @param {Omit<import('@palmui/forms').PhoneBindingOptions,'input'|'hidden'|'countrySelect'>} options
 * @param {Pick<import('@palmui/select').NativeSelectOptions,'appearance'|'size'|'disabled'|'error'|'placeholder'> & {display:'flag'|'code'}} pickerOptions
 * @param {(code:string, document:Document)=>HTMLElement|undefined} renderFlag
 */
export function mountPhonePicker(host,input,hidden,options,pickerOptions,renderFlag) {
  const {display,...selectOptions}=pickerOptions
  const entries=phoneCountries(options.locale??'ru',options.countries)
  const byCode=new Map(entries.map(country=>[country.code,country]))
  const rows=entries.map(country=>({value:country.code,label:country.name+' '+country.callingCode}))
  const binding=bindPhone({...options,input,hidden})
  const selection=()=>{
    const modelValue=binding.getSnapshot().country
    const country=byCode.get(modelValue)
    const purpose=selectOptions.placeholder
    const placeholder=country ? purpose+': '+country.name+' '+country.callingCode : purpose
    return {modelValue,placeholder}
  }
  const element=(document,tag,cls,text)=>{const node=document.createElement(tag);node.className=cls;if(text!==undefined)node.textContent=text;return node}
  let picker,unsubscribe
  try {
    picker=mountSelect(host,{
      ...selectOptions,variant:'typeahead',virtual:rows.length>80,nullable:false,clearable:false,toggleSelect:false,
      options:rows,...selection(),
      renderSelection(selected,{document}){
        const country=selected[0]&&byCode.get(selected[0].value)
        if(!country)return ''
        const frame=element(document,'span','palm-ui-phone-input__country-value')
        const marker=element(document,'span','palm-ui-phone-input__country-display')
        marker.setAttribute('aria-hidden','true')
        const flag=display==='flag'?renderFlag(country.code,document):undefined
        if(flag)marker.append(flag);else marker.textContent=country.code
        frame.append(marker,element(document,'strong','palm-ui-phone-input__calling-code',country.callingCode))
        return frame
      },
      renderOption(option,{document}){
        const country=byCode.get(option.value)
        if(!country)return option.label
        const row=element(document,'span','palm-ui-phone-input__country-option')
        row.append(element(document,'span','',country.name),element(document,'span','palm-ui-phone-input__option-code',country.callingCode))
        return row
      },
      onChange(value){if(typeof value==='string'&&byCode.has(value)){const previous=binding.getSnapshot();binding.setCountry(value);const next=binding.getSnapshot();if(next.value!==previous.value||next.country!==previous.country)options.onChange?.(next)}}
    })
    let current=binding.getSnapshot().country
    unsubscribe=binding.subscribe(()=>{
      const country=binding.getSnapshot().country
      if(country===current)return
      current=country
      picker.update(selection())
    })
  } catch(error) {
    try{picker?.destroy()}finally{binding.destroy()}
    throw error
  }
  return ()=>{unsubscribe?.();try{picker.destroy()}finally{binding.destroy()}}
}
