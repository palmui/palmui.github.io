import { mountEmailInput, mountPhoneInput, mountCurrencyInput, createCurrencyFormat, phoneCountry, type PhoneCountry, type CurrencyBindingOptions, type EmailState, type PhoneInputState } from '@palmui/forms'
import { glyph } from './nativeGlyphs'
import { syncCurrencySteppers } from './nativeCurrencySteppers.mjs'
import currencySteppersSource from './nativeCurrencySteppers.mjs?raw'
import { mountEmailPicker } from './nativeEmailPicker.mjs'
import emailPickerSource from './nativeEmailPicker.mjs?raw'
import { mountPhonePicker } from './nativePhonePicker.mjs'
import phonePickerSource from './nativePhonePicker.mjs?raw'
import { flagNode } from './nativeFlagAssets.mjs'
import { phoneFlagSource } from './phoneFlagSource'
import { example, escape, json, attr } from './nativeExampleFactory'
import type { PlaygroundValues, PropValue } from './types'

const supported=new Set(['email-input','phone-input','currency'])

export function nativeFormsExample(id:string,values:PlaygroundValues,t:(message:string)=>string,locale:string,onUpdate:(key:string,value:PropValue)=>void=()=>{}){
  if(!supported.has(id))return
  const str=(key:string,fallback='')=>typeof values[key]==='string'?String(values[key]):fallback
  const flag=(key:string)=>values[key]===true
  const finite=(key:string)=>typeof values[key]==='number'&&Number.isFinite(values[key])?Number(values[key]):undefined
  const appearance=(['subtle','filled','transparent','transparent-strong','borderless','borderless-raised'] as const).find(v=>v===str('appearance'))??'filled'
  const size=(['sm','md','lg'] as const).find(v=>v===str('size'))??'md'
  const label=str('label')||t('Поле'),error=str('error'),hint=str('hint')
  const describedBy = [id === 'currency' && 'native-field-currency', (error || hint) && 'native-field-description'].filter(Boolean).join(' ')
  const description = describedBy ? ' aria-describedby="' + describedBy + '"' : ''
  const attrs=attr('disabled',flag('disabled'))+attr('readonly',flag('readonly'))+(error?' aria-invalid="true"':'')+description
  const required=attr('required',flag('required'))
  const placeholder=' placeholder="'+escape(str('placeholder'))+'"'
  const editor=' id="native-field" data-demo="input"'
  const classes=' palm-ui-field-appearance--'+appearance+' palm-ui-field-size--'+size
  const labelMarkup='<label for="native-field" class="palm-ui-field__label">'+escape(label)+(flag('required')?'<span class="palm-ui-field__required" aria-hidden="true"> *</span>':'')+'</label>'
  const help=error||hint?'<span id="native-field-description" class="palm-ui-field__'+(error?'error':'hint')+'">'+escape(error||hint)+'</span>':''
  const root=(cls:string,contents:string)=>'<div class="input-preview"><div class="'+cls+classes+'"'+attr('data-disabled',flag('disabled'))+attr('data-readonly',flag('readonly'))+(error?' data-invalid="true"':'')+(id==='email-input'&&values.variant==='combined'?' data-local-part-align="'+(values.localPartAlign==='end'?'end':'start')+'"':'')+'>'+labelMarkup+contents+help+'</div></div>'
  const hidden=(name:string)=>'<input data-demo="hidden" name="'+name+'" type="hidden">'
  const button=(key:string,name:string,body:string,cls='palm-ui-button palm-ui-button--secondary palm-ui-button--icon')=>'<button type="button" class="'+cls+'" data-demo="'+key+'" aria-label="'+escape(name)+'"'+attr('disabled',flag('disabled'))+'>'+body+'</button>'
  const setup=(api:string,opts:unknown,refs:string)=>'const binding = '+api+'({ ...'+json(opts)+', '+refs+' })\n// binding.destroy() when unmounting'

  if(id==='email-input'){
    const combined=values.variant==='combined',opts={value:str('value'),domains:str('domains').split(',').map(word=>word.trim()).filter(Boolean),suggestDomains:flag('suggestDomains')}
    const onChange=(state:EmailState)=>onUpdate('value',state.value)
    const icon=flag('showIcon')?'<span class="palm-ui-email-input__prefix">'+glyph('mail',16)+'</span>':''
    const input='<input'+editor+' class="palm-ui-input palm-ui-email-input__text" type="'+(combined?'text':'email')+'"'+(combined?'':' name="email"')+placeholder+attrs+required+' inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false">'
    const domain=combined?'<div data-demo="domain" class="palm-ui-email-input__domain"></div>':''
    const markup=root('palm-ui-email-input','<div class="palm-ui-email-input__controls'+(combined?' palm-ui-email-input__controls--combined':' palm-ui-email-input__controls--plain')+'"><div class="palm-ui-email-input__entry" data-demo="email-entry">'+icon+input+'</div>'+domain+'</div>'+(combined?hidden('email'):''))
    if(!combined){
      const popupOptions={appearance,label:t('Домен')}
      const refs="input:el('input'), suggestionPopup:{..."+json(popupOptions)+", anchor:el('email-entry')}"
      return example('forms',['mountEmailInput'],markup,setup('mountEmailInput',opts,refs),(_,el)=>mountEmailInput({input:el<HTMLInputElement>('input'),...opts,suggestionPopup:{...popupOptions,anchor:el('email-entry')},onChange}).destroy,['@palmui/select/styles.css'])
    }
    const pickerOptions={appearance,size,disabled:flag('disabled')||flag('readonly'),error:!!error,placeholder:t('Домен')}
    const source=[emailPickerSource.replaceAll('export function ','function '),"const destroy = mountEmailPicker(el('domain'), el('input'), el('hidden'), "+json(opts)+", "+json(pickerOptions)+")","// destroy() when unmounting"].join('\n')
    return example('forms',['mountEmailInput'],markup,source,(_,el)=>mountEmailPicker(el('domain'),el<HTMLInputElement>('input'),el<HTMLInputElement>('hidden'),{...opts,onChange},pickerOptions),['@palmui/select/styles.css'])
  }
  if(id==='phone-input'){
    const variant=values.variant==='plain'||values.variant==='split'?values.variant:'combined',country=phoneCountry(str('country','ES') as PhoneCountry)
    const opts={value:str('value'),country,locale,international:variant==='plain',validate:flag('validate')}
    const onChange=(state:Readonly<PhoneInputState>)=>{onUpdate('value',state.value);onUpdate('country',state.country)}
    const selector=variant==='plain'?'':'<div data-demo="country" class="palm-ui-phone-input__country"></div>'
    const markup=root('palm-ui-phone-input','<div class="palm-ui-phone-input__controls palm-ui-phone-input__controls--'+variant+(variant==='combined'?' palm-ui-phone-input__controls--framed':'')+'">'+selector+
      '<input'+editor+' class="palm-ui-input palm-ui-phone-input__number" type="tel"'+(str('placeholder')?placeholder:'')+attrs+required+' autocomplete="'+(opts.international?'tel':'tel-national')+'"></div>'+hidden('phone'))
    if(variant==='plain')return example('forms',['mountPhoneInput'],markup,setup('mountPhoneInput',opts,"input:el('input'), hidden:el('hidden')"),(_,el)=>mountPhoneInput({input:el<HTMLInputElement>('input'),hidden:el<HTMLInputElement>('hidden'),...opts,onChange}).destroy)
    const display:'flag'|'code'=values.countryDisplay==='code'?'code':'flag'
    const pickerOptions={appearance,size,disabled:flag('disabled')||flag('readonly'),error:!!error,placeholder:t('Страна телефона'),display}
    const source=[phonePickerSource.replaceAll('export function ','function '),display==='flag'?phoneFlagSource():'const flagNode = () => undefined',"const destroy = mountPhonePicker(el('country'), el('input'), el('hidden'), "+json(opts)+", "+json(pickerOptions)+", flagNode)","// destroy() when unmounting"].join('\n')
    return example('forms',['mountPhoneInput'],markup,source,(_,el)=>mountPhonePicker(el('country'),el<HTMLInputElement>('input'),el<HTMLInputElement>('hidden'),{...opts,onChange},pickerOptions,flagNode),['@palmui/select/styles.css'])
  }
  if(id==='currency'){
    const layout=str('steppers','none'),steppers=layout!=='none'
    const opts:Omit<CurrencyBindingOptions,'input'|'hidden'|'increment'|'decrement'>={
      value:finite('value')??null,currency:str('currency','RUB'),locale:str('locale','ru-RU'),currencyDisplay:values.currencyDisplay==='symbol'||values.currencyDisplay==='code'?values.currencyDisplay:'narrowSymbol',
      precision:finite('precision'),useGrouping:flag('useGrouping'),min:finite('min'),max:finite('max'),step:finite('step'),largeStep:finite('largeStep'),allowNegative:flag('allowNegative'),keyboardStepping:steppers,holdToRepeat:flag('holdToRepeat')
    }
    const format=createCurrencyFormat(opts),position=values.currencyPosition==='start'||values.currencyPosition==='end'?values.currencyPosition:format.position
    const stacked=layout==='stacked',split=layout==='split'
    const icons={minus:glyph('minus'),plus:glyph('plus'),down:glyph('chevron-down',14),up:glyph('chevron-up',14)}
    const stepperClass=(edge:string)=>'palm-ui-stepper-button'+(split?' palm-ui-stepper-button--split palm-ui-stepper-button--'+edge:'')
    const minus=button('decrement',t('Уменьшить значение'),icons.minus,stepperClass('start'))
    const plus=button('increment',t('Увеличить значение'),icons.plus,stepperClass('end'))
    const controls='<span class="palm-ui-currency-input__symbol" aria-hidden="true">'+escape(format.symbol)+'</span>'+
      '<input'+editor+' class="palm-ui-input palm-ui-currency-input__text" type="text" dir="ltr"'+placeholder+attrs+required+'>'
    const buttons=steppers?'<div class="palm-ui-input-steppers" data-demo="steppers">'+minus+plus+'</div>':''
    const markup=root('palm-ui-currency-input','<div class="palm-ui-input-group palm-ui-currency-input__control" data-currency-position="'+position+'" data-steppers="'+escape(layout)+'">'+
      (split?minus+controls+plus:controls+buttons)+'</div>'+hidden('amount')+
      '<span class="palm-ui-currency-input__sr-only" id="native-field-currency">'+escape(t('Валюта')+': '+format.currency+'.')+'</span>')
    const refs="input:el('input'), hidden:el('hidden')"+(steppers?", increment:el('increment'), decrement:el('decrement')":"")
    const source=setup('mountCurrencyInput',opts,refs)+(stacked?'\n'+currencySteppersSource.replace('export function ','function ')+
      "const stop = syncCurrencySteppers(el('steppers'), el('increment'), el('decrement'), "+json(icons)+")\n// stop() when unmounting":'')
    return example('forms',['mountCurrencyInput'],markup,source,(_,el)=>{
      const binding=mountCurrencyInput({input:el<HTMLInputElement>('input'),hidden:el<HTMLInputElement>('hidden'),...opts,onChange:value=>onUpdate('value',value),
        ...(steppers?{increment:el<HTMLButtonElement>('increment'),decrement:el<HTMLButtonElement>('decrement')}:{})})
      const stop=stacked?syncCurrencySteppers(el('steppers'),el('increment'),el('decrement'),icons):undefined
      return ()=>{stop?.();binding.destroy()}
    })
  }

  throw new Error('Unsupported compound field: '+id)
}
