import { mountPoll, type NativePollOptions } from '@palmui/feedback'
import { mountSwapPanel } from '@palmui/disclosure'
import { createCurrencyFormat, mountCurrencyInput } from '@palmui/forms'
import { example, escape, json, type NativeExample } from './nativeExampleFactory'
import { pollOptions, pollQuestion, pollExampleLabels } from './pollExample'
import { glyph } from './nativeGlyphs'
import type { PlaygroundValues, PropValue } from './types'

type Translate = (message: string) => string
export function nativePollExample(values: PlaygroundValues, t: Translate, locale: string): NativeExample {
  let counts = pollOptions, translate = t, language = locale, current = values
  let binding: ReturnType<typeof mountPoll> | undefined
  function settings(): NativePollOptions {
    const question = typeof current.question === 'string' && current.question ? current.question : pollQuestion
    return { question: translate(question), options: counts.map(option=>({...option,label:translate(option.label)})),
      locale:language, labels:pollExampleLabels(translate), disabled:current.disabled===true,
      showResults:current.showResults===true, size:current.size==='sm'||current.size==='lg'?current.size:'md',
      tone:current.tone==='neutral'?'neutral':'accent', animate:current.animate===true }
  }
  const initial = settings()
  const code = [
    'let options = '+json(initial.options),
    'const poll = mountPoll(root, {...'+json(initial)+', options, onVote: id => {',
    '  options = options.map(option => option.id === id ? {...option, votes: (option.votes ?? 0) + 1} : option)',
    '  poll.update({options})',
    '}})',
    'poll.element.classList.add("poll-preview")',
    '// poll.destroy() when unmounting',
  ].join('\n')
  return {
    ...example('feedback',['mountPoll'],'',code,root=>{
      const mounted = mountPoll(root,{...settings(),onVote:id=>{
        counts=counts.map(option=>option.id===id?{...option,votes:(option.votes??0)+1}:option)
        binding?.update(settings())
      }})
      binding=mounted;mounted.element.classList.add('poll-preview')
      return ()=>{mounted.destroy();binding=undefined}
    }),
    update(next,t,locale){current=next;translate=t;language=locale;binding?.update(settings())},
  }
}

const swapSettings = (v: PlaygroundValues) => ({swapped:v.swapped===true,disabled:v.disabled===true,animate:v.animate===true})
const moneyOptions = (currency: string, value: number) => ({currency,value,locale:'ru-RU',currencyDisplay:'narrowSymbol' as const,useGrouping:true,allowNegative:true})
function moneyMarkup(key: string, label: string, currency: string) {
  const format=createCurrencyFormat(moneyOptions(currency,0)),id='palm-swap-'+key
  return '<div class="palm-ui-swap-panel__row" data-demo="'+key+'"><div class="palm-ui-currency-input palm-ui-field-appearance--filled">'+
    '<label data-demo="'+key+'-label" for="'+id+'" class="palm-ui-field__label">'+escape(label)+'</label>'+
    '<div class="palm-ui-input-group palm-ui-currency-input__control" data-currency-position="'+format.position+'" data-steppers="none">'+
    '<span class="palm-ui-currency-input__symbol" aria-hidden="true">'+escape(format.symbol)+'</span>'+
    '<input data-demo="'+key+'-input" id="'+id+'" class="palm-ui-input palm-ui-currency-input__text" type="text" dir="ltr" inputmode="decimal" maxlength="128" spellcheck="false" autocapitalize="off" aria-describedby="'+id+'-currency"></div>'+
    '<span id="'+id+'-currency" class="palm-ui-currency-input__sr-only">Валюта: '+currency+'.</span>'+
    '<input data-demo="'+key+'-hidden" type="hidden"></div></div>'
}
export function nativeSwapExample(values: PlaygroundValues,t: Translate,onUpdate: (key:string,value:PropValue)=>void): NativeExample {
  const firstOptions=moneyOptions('EUR',100),secondOptions=moneyOptions('USD',125)
  const markup='<div class="palm-ui-swap-panel" data-demo="swap" style="inline-size:min(100%, 20rem)">'+moneyMarkup('first',t('Евро'),'EUR')+
    '<div class="palm-ui-swap-panel__action" data-demo="action"><button data-demo="trigger" class="palm-ui-button palm-ui-button--secondary palm-ui-button--icon" type="button" aria-label="Поменять поля местами"><span class="palm-ui-button__content"><span class="palm-ui-button__icon" aria-hidden="true">'+
    glyph('arrows-up-down',18,'palm-ui-swap-panel__icon')+'</span></span></button></div>'+moneyMarkup('second',t('Доллар США'),'USD')+'</div>'
  let binding:ReturnType<typeof mountSwapPanel>|undefined
  let refresh:((translate:Translate)=>void)|undefined
  const code=[
    "import { mountCurrencyInput } from '@palmui/forms'",
    'const first = mountCurrencyInput({input:el("first-input"),hidden:el("first-hidden"),...'+json(firstOptions)+'})',
    'const second = mountCurrencyInput({input:el("second-input"),hidden:el("second-hidden"),...'+json(secondOptions)+'})',
    'const panel = mountSwapPanel({root:el("swap"),first:el("first"),action:el("action"),second:el("second"),trigger:el("trigger")},'+json(swapSettings(values))+')',
    '// panel.destroy(); first.destroy(); second.destroy() when unmounting',
  ].join('\n')
  return {
    ...example('disclosure',['mountSwapPanel'],markup,code,(_,el)=>{
      const first=mountCurrencyInput({input:el<HTMLInputElement>('first-input'),hidden:el<HTMLInputElement>('first-hidden'),...firstOptions})
      const second=mountCurrencyInput({input:el<HTMLInputElement>('second-input'),hidden:el<HTMLInputElement>('second-hidden'),...secondOptions})
      const mounted=mountSwapPanel({root:el('swap'),first:el('first'),action:el('action'),second:el('second'),trigger:el<HTMLButtonElement>('trigger')},{...swapSettings(values),onChange:value=>onUpdate('swapped',value)})
      binding=mounted
      refresh=translate=>{el('first-label').textContent=translate('Евро');el('second-label').textContent=translate('Доллар США')}
      return ()=>{mounted.destroy();first.destroy();second.destroy();binding=undefined;refresh=undefined}
    },['@palmui/forms/currency-input.css']),
    update(next,t){binding?.update(swapSettings(next));refresh?.(t)},
  }
}
