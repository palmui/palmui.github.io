import { mountEmailInput as bindEmail, emailDomains } from '@palmui/forms'
import { mountSelect } from '@palmui/select'

/**
 * @param {HTMLElement} host
 * @param {HTMLInputElement} input
 * @param {HTMLInputElement} hidden
 * @param {Omit<import('@palmui/forms').EmailBindingOptions,'input'|'hidden'|'domain'|'composed'>} options
 * @param {Pick<import('@palmui/select').NativeSelectOptions,'appearance'|'size'|'disabled'|'error'|'placeholder'>} pickerOptions
 */
export function mountEmailPicker(host,input,hidden,options,pickerOptions) {
  const presets=emailDomains(options.domains??[])
  const binding=bindEmail({...options,input,hidden,composed:true})
  const choices=domain=>[...new Set([...presets,domain].filter(Boolean))].map(value=>({value,label:'@'+value}))
  let picker,unsubscribe
  try {
    let domain=binding.getSnapshot().domain
    let rows=choices(domain)
    picker=mountSelect(host,{
      ...pickerOptions,variant:'alternative',nullable:false,clearable:false,toggleSelect:false,
      options:rows,modelValue:domain||null,disabled:!!pickerOptions.disabled||!rows.length,
      onChange(value){if(typeof value==='string'){const previous=binding.getSnapshot().value;binding.setDomain(value);const next=binding.getSnapshot();if(next.value!==previous)options.onChange?.(next)}}
    })
    unsubscribe=binding.subscribe(()=>{
      const next=binding.getSnapshot().domain
      if(next===domain)return
      domain=next
      const nextRows=choices(domain)
      if(nextRows.length!==rows.length||nextRows.some((row,index)=>row.value!==rows[index]?.value)){
        rows=nextRows
        picker.update({options:rows,modelValue:domain||null,disabled:!!pickerOptions.disabled||!rows.length})
      }else picker.setValue(domain||null)
    })
  }catch(error){try{picker?.destroy()}finally{binding.destroy()}throw error}
  return ()=>{unsubscribe?.();try{picker.destroy()}finally{binding.destroy()}}
}
