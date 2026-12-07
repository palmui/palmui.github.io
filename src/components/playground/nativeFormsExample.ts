import { mountOtpInput, mountEmailInput, mountPhoneInput, mountCurrencyInput, mountPasswordInput, createCurrencyFormat, otpLength, phoneCountry, type PhoneCountry, type OtpBindingOptions, type CurrencyBindingOptions, type PasswordStrengthState } from '@palmui/forms'
import { example, escape, json, attr, type Lookup } from './nativeExampleFactory'
import type { PlaygroundValues } from './types'

const supported=new Set(['otp-input','email-input','phone-input','currency','password-input'])

export function nativeFormsExample(id:string,values:PlaygroundValues,t:(message:string)=>string,locale:string){
  if(!supported.has(id))return
  const str=(key:string,fallback='')=>typeof values[key]==='string'?String(values[key]):fallback
  const flag=(key:string)=>values[key]===true
  const finite=(key:string)=>typeof values[key]==='number'&&Number.isFinite(values[key])?Number(values[key]):undefined
  const appearance=['subtle','filled','transparent','transparent-strong','borderless','borderless-raised'].includes(str('appearance'))?str('appearance'):'filled'
  const size=['sm','md','lg'].includes(str('size'))?str('size'):'md'
  const label=str('label')||t('Поле'),error=str('error'),hint=str('hint')
  const description=error||hint?' aria-describedby="native-field-description"':''
  const attrs=attr('disabled',flag('disabled'))+attr('readonly',flag('readonly'))+(error?' aria-invalid="true"':'')+description
  const required=attr('required',flag('required'))
  const placeholder=' placeholder="'+escape(str('placeholder'))+'"'
  const editor=' id="native-field" data-demo="input"'
  const classes=' palm-ui-field-appearance--'+appearance+' palm-ui-field-size--'+size
  const labelMarkup='<label for="native-field" class="palm-ui-field__label">'+escape(label)+(flag('required')?'<span class="palm-ui-field__required" aria-hidden="true"> *</span>':'')+'</label>'
  const help=error||hint?'<span id="native-field-description" class="palm-ui-field__'+(error?'error':'hint')+'">'+escape(error||hint)+'</span>':''
  const root=(cls:string,contents:string)=>'<div class="input-preview"><div class="'+cls+classes+'"'+attr('data-disabled',flag('disabled'))+attr('data-readonly',flag('readonly'))+(error?' data-invalid="true"':'')+'>'+labelMarkup+contents+help+'</div></div>'
  const hidden=(name:string)=>'<input data-demo="hidden" name="'+name+'" type="hidden">'
  const button=(key:string,name:string,body:string,cls='palm-ui-button palm-ui-button--secondary palm-ui-button--icon')=>'<button type="button" class="'+cls+'" data-demo="'+key+'" aria-label="'+escape(name)+'"'+attr('disabled',flag('disabled'))+'>'+body+'</button>'
  const setup=(api:string,opts:unknown,refs:string)=>'const binding = '+api+'({ ...'+json(opts)+', '+refs+' })\n// binding.destroy() when unmounting'

  if(id==='otp-input'){
    const length=otpLength(finite('length')),type=values.type==='letters'||values.type==='both'?values.type:'numbers'
    const opts:Omit<OtpBindingOptions,'inputs'|'hidden'>={value:str('value'),type,required:flag('required')}
    const markup=root('palm-ui-otp-input palm-ui-otp-input--'+size,'<div class="palm-ui-otp-input__row" style="--palm-otp-length:'+length+'" dir="ltr">'+Array.from({length},(_,index)=>
      '<input class="palm-ui-input palm-ui-native-otp-slot" data-demo="slot-'+index+'"'+(index===0?' id="native-field"':'')+' type="'+(flag('mask')?'password':'text')+'" autocomplete="'+(index===0?'one-time-code':'off')+'" aria-label="'+escape(label+' '+(index+1))+'"'+attrs+(index===0?required:'')+'>').join('')+'</div>'+hidden('otp')+'<output data-demo="status" role="status" class="palm-ui-field__hint"></output>')
    const complete=t('Код введён.')
    return example('forms',['mountOtpInput'],markup,setup('mountOtpInput',opts,"inputs:Array.from({length:"+length+"},(_,i)=>el('slot-'+i)), hidden:el('hidden'), onChange:()=>{el('status').textContent=''}, onComplete:()=>{el('status').textContent="+json(complete)+"}"),(_,el)=>mountOtpInput({inputs:Array.from({length},(_,i)=>el<HTMLInputElement>('slot-'+i)),hidden:el<HTMLInputElement>('hidden'),...opts,onChange(){el('status').textContent=''},onComplete(){el('status').textContent=complete}}).destroy)
  }
  if(id==='email-input'){
    const combined=values.variant==='combined',opts={value:str('value'),domains:str('domains').split(',').map(word=>word.trim()).filter(Boolean),suggestDomains:flag('suggestDomains')}
    const input='<input'+editor+' class="palm-ui-input palm-ui-email-input__text" type="'+(combined?'text':'email')+'"'+(combined?'':' name="email"')+placeholder+attrs+required+' autocomplete="email">'
    const domain=combined?'<select data-demo="domain" class="palm-ui-select palm-ui-native-email-domain" aria-label="'+escape(t('Домен'))+'"></select>':''
    const markup=root('palm-ui-email-input','<div class="palm-ui-email-input__controls'+(combined?' palm-ui-email-input__controls--combined':'')+'"><div class="palm-ui-email-input__entry">'+input+'</div>'+domain+'</div>'+(combined?hidden('email'):''))
    return example('forms',['mountEmailInput'],markup,setup('mountEmailInput',opts,"input:el('input')"+(combined?", domain:el('domain'), hidden:el('hidden')":"")),(_,el)=>mountEmailInput({input:el<HTMLInputElement>('input'),...opts,...(combined?{domain:el<HTMLSelectElement>('domain'),hidden:el<HTMLInputElement>('hidden')}:{})}).destroy)
  }
  if(id==='phone-input'){
    const variant=values.variant==='plain'||values.variant==='split'?values.variant:'combined',country=phoneCountry(str('country','ES') as PhoneCountry)
    const opts={value:str('value'),country,locale,international:variant==='plain',validate:flag('validate')}
    const selector=variant==='plain'?'':'<select data-demo="country" class="palm-ui-select palm-ui-native-phone-country" aria-label="'+escape(t('Страна'))+'"></select>'
    const markup=root('palm-ui-phone-input','<div class="palm-ui-phone-input__controls palm-ui-phone-input__controls--'+variant+(variant==='combined'?' palm-ui-phone-input__controls--framed':'')+'">'+selector+
      '<input'+editor+' class="palm-ui-input palm-ui-phone-input__number" type="tel"'+(str('placeholder')?placeholder:'')+attrs+required+' autocomplete="'+(opts.international?'tel':'tel-national')+'"></div>'+hidden('phone'))
    return example('forms',['mountPhoneInput'],markup,setup('mountPhoneInput',opts,"input:el('input'), hidden:el('hidden')"+(variant!=='plain'?", countrySelect:el('country')":"")),(_,el)=>mountPhoneInput({input:el<HTMLInputElement>('input'),hidden:el<HTMLInputElement>('hidden'),...opts,...(variant!=='plain'?{countrySelect:el<HTMLSelectElement>('country')}:{})}).destroy)
  }
  if(id==='currency'){
    const opts:Omit<CurrencyBindingOptions,'input'|'hidden'|'increment'|'decrement'>={
      value:finite('value')??null,currency:str('currency','RUB'),locale:str('locale','ru-RU'),currencyDisplay:values.currencyDisplay==='symbol'||values.currencyDisplay==='code'?values.currencyDisplay:'narrowSymbol',
      precision:finite('precision'),useGrouping:flag('useGrouping'),min:finite('min'),max:finite('max'),step:finite('step'),largeStep:finite('largeStep'),allowNegative:flag('allowNegative')
    }
    const format=createCurrencyFormat(opts),position=values.currencyPosition==='start'||values.currencyPosition==='end'?values.currencyPosition:format.position
    const layout=str('steppers','none'),steppers=layout!=='none'
    const minus=button('decrement',t('Уменьшить'),'−'),plus=button('increment',t('Увеличить'),'+')
    const controls='<span class="palm-ui-currency-input__symbol" aria-hidden="true">'+escape(format.symbol)+'</span><input'+editor+' class="palm-ui-input palm-ui-currency-input__text" type="text"'+placeholder+attrs+required+'>'
    const markup=root('palm-ui-currency-input','<div class="palm-ui-input-group palm-ui-currency-input__control" data-currency-position="'+position+'">'+
      (layout==='split'?minus+controls+plus:controls+(steppers?'<span class="palm-ui-native-stepper" data-layout="'+escape(layout)+'">'+minus+plus+'</span>':''))+'</div>'+hidden('amount'))
    return example('forms',['mountCurrencyInput'],markup,setup('mountCurrencyInput',opts,"input:el('input'), hidden:el('hidden')"+(steppers?", increment:el('increment'), decrement:el('decrement')":"")),(_,el)=>mountCurrencyInput({input:el<HTMLInputElement>('input'),hidden:el<HTMLInputElement>('hidden'),...opts,...(steppers?{increment:el<HTMLButtonElement>('increment'),decrement:el<HTMLButtonElement>('decrement')}:{})}).destroy)
  }

  const toggle=flag('showToggle'),strength=flag('showStrength'),progress=values.strengthVariant==='progress'
  const opts={strength,debounce:finite('strengthDebounce'),showLabel:t('Показать пароль'),hideLabel:t('Скрыть пароль')}
  const labels={0:t('Очень слабый'),1:t('Слабый'),2:t('Средний'),3:t('Хороший'),4:t('Сильный'),idle:t('Введите пароль'),pending:t('Оцениваем…'),error:t('Оценка недоступна')}
  const limit=flag('limitLength')?finite('maxlength'):undefined
  const markup=root('palm-ui-password-input','<div class="palm-ui-input-group"><input'+editor+' class="palm-ui-input" type="password" name="password"'+placeholder+attrs+required+
    (limit!==undefined&&limit>=0?' maxlength="'+Math.min(524288,Math.trunc(limit))+'"':'')+' autocomplete="'+escape(str('autocomplete','new-password'))+'">'+
    (toggle?button('toggle',opts.showLabel,'◉','palm-ui-input-action palm-ui-password-input__toggle'):'')+'</div>'+
    (strength?'<div data-demo="strength" class="palm-ui-password-strength"><div data-demo="meter" class="palm-ui-password-strength__'+(progress?'progress':'bars')+'">'+
      (progress?'<span data-demo="fill" class="palm-ui-password-strength__fill" aria-hidden="true" style="transform:scaleX(0)"></span>':'<span aria-hidden="true"></span>'.repeat(4))+
      '</div><span class="palm-ui-password-strength__description" aria-live="polite"><span>'+escape(t('Надёжность пароля'))+'</span><span data-demo="score" class="palm-ui-password-strength__value">'+escape(labels.idle)+'</span></span></div>':''))
  function updateStrength(el:Lookup,state:PasswordStrengthState){
    const value=state.score===null?labels[state.status==='ready'?'idle':state.status]:labels[state.score]
    const meter=el('meter'),root=el('strength'),level=state.score===null?0:Math.max(1,state.score)
    if(state.score===null){delete root.dataset.score;meter.removeAttribute('role');for(const name of ['aria-valuemin','aria-valuemax','aria-valuenow','aria-valuetext','aria-label'])meter.removeAttribute(name)}
    else{root.dataset.score=String(state.score);meter.setAttribute('role','meter');meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax','4');meter.setAttribute('aria-valuenow',String(state.score));meter.setAttribute('aria-valuetext',value);meter.setAttribute('aria-label',t('Надёжность пароля'))}
    root.dataset.status=state.status;meter.setAttribute('aria-busy',String(state.status==='pending'))
    if(progress)el('fill').style.transform='scaleX('+level/4+')'
    else [...meter.children].forEach((bar,i)=>bar.toggleAttribute('data-filled',i<level))
    el('score').textContent=value
  }
  const renderSource=strength?[
    'const labels = '+json(labels),
    'const updateStrength = state => {',
    "  const value = state.score === null ? labels[state.status === 'ready' ? 'idle' : state.status] : labels[state.score]",
    "  const meter = el('meter'), root = el('strength'), level = state.score === null ? 0 : Math.max(1, state.score)",
    "  if (state.score === null) { delete root.dataset.score; meter.removeAttribute('role'); for (const name of ['aria-valuemin','aria-valuemax','aria-valuenow','aria-valuetext','aria-label']) meter.removeAttribute(name) }",
    "  else { root.dataset.score = String(state.score); meter.setAttribute('role','meter'); meter.setAttribute('aria-valuemin','0'); meter.setAttribute('aria-valuemax','4'); meter.setAttribute('aria-valuenow',String(state.score)); meter.setAttribute('aria-valuetext',value); meter.setAttribute('aria-label',"+json(t('Надёжность пароля'))+") }",
    "  root.dataset.status = state.status; meter.setAttribute('aria-busy',String(state.status === 'pending'))",
    progress?"  el('fill').style.transform = 'scaleX(' + level/4 + ')'":"  [...meter.children].forEach((bar,i) => bar.toggleAttribute('data-filled', i < level))",
    "  el('score').textContent = value",
    '}',
  ].join('\n')+'\n':''
  const source=renderSource+setup('mountPasswordInput',opts,"input:el('input')"+(toggle?", toggle:el('toggle')":"")+(strength?", onStrengthChange:updateStrength":""))+(flag('visible')?'\nbinding.setVisible(true)':'')
  return example('forms',['mountPasswordInput'],markup,source,(_,el)=>{
    const binding=mountPasswordInput({input:el<HTMLInputElement>('input'),...opts,...(toggle?{toggle:el<HTMLButtonElement>('toggle')}:{}) ,...(strength?{onStrengthChange:state=>updateStrength(el,state)}:{})})
    binding.setVisible(flag('visible'))
    return binding.destroy
  })
}
