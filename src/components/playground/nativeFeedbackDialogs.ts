import { mountCookieConsent, mountTour, type NativeCookieConsentOptions, type NativeTourOptions } from '@palmui/feedback/dialogs'
import { example, escape, json, type NativeExample } from './nativeExampleFactory'
import { glyph } from './nativeGlyphs'
import { consentExample, consentLabels, tourExample, tourLabels } from './feedbackExample'
import type { PlaygroundValues } from './types'

type Translate = (message: string) => string
const text = (values: PlaygroundValues, key: string) => typeof values[key] === 'string' ? String(values[key]) : ''
const number = (values: PlaygroundValues, key: string, fallback: number) => typeof values[key] === 'number' && Number.isFinite(values[key]) ? Number(values[key]) : fallback
function button(key:string,label:string,variant='primary',icon='',id=''){
  return '<button data-demo="'+key+'"'+(id?' id="'+id+'"':'')+' type="button" class="palm-ui-button palm-ui-button--'+variant+' palm-ui-button--sm"><span class="palm-ui-button__content">'+icon+'<span data-demo="'+key+'-label">'+escape(label)+'</span></span></button>'
}
function consentOptions(values:PlaygroundValues,t:Translate):NativeCookieConsentOptions {
  return { categories:consentExample(t),labels:consentLabels(t),variant:values.variant==='card'?'card':'bar',
    position:values.position==='fixed'?'fixed':'inline',policyHref:text(values,'policyHref'),storageKey:text(values,'storageKey'),version:number(values,'version',1) }
}
function tourOptions(values:PlaygroundValues,t:Translate):NativeTourOptions {
  return {steps:tourExample(t),labels:tourLabels(t),progress:values.progress==='dots'||values.progress==='bar'||values.progress==='none'?values.progress:'fraction',
    spotlightPadding:number(values,'spotlightPadding',8)}
}
function dialogSource(example:NativeExample):NativeExample {
  return {...example,source:example.source.replace("from '@palmui/feedback'","from '@palmui/feedback/dialogs'")}
}
export function nativeConsentExample(values:PlaygroundValues,t:Translate):NativeExample {
  const options=consentOptions(values,t)
  const markup='<div data-demo="wrapper" class="input-preview'+(options.variant==='bar'?' input-preview--cookie-bar':'')+'"><div data-demo="host" class="feedback-demo"><div data-demo="controls" class="palm-ui-feedback-actions" style="display:none">'+button('settings',t('Настройки cookie'),'secondary')+button('reset',t('Показать баннер снова'),'ghost')+'</div></div></div>'
  let binding:ReturnType<typeof mountCookieConsent>|undefined
  let refresh:((translate:Translate,variant:NativeCookieConsentOptions['variant'])=>void)|undefined
  const code=[
    'const host = el("host"), controls = el("controls")',
    'const consent = mountCookieConsent(host, '+json(options)+')',
    'host.append(controls)',
    'const sync = () => { controls.style.display = consent.getSnapshot().selection === null ? "none" : "" }',
    'const unsubscribe = consent.subscribe(sync); sync()',
    'el("settings").onclick = () => consent.openSettings()',
    'el("reset").onclick = () => { consent.setSelection(null); consent.focus() }',
    '// unsubscribe(); consent.destroy() when unmounting',
  ].join('\n')
  return dialogSource({
    ...example('feedback',['mountCookieConsent'],markup,code,(_,el)=>{
      const host=el('host'),controls=el('controls'),wrapper=el('wrapper')
      const mounted=mountCookieConsent(host,options);binding=mounted;host.append(controls)
      const sync=()=>{controls.style.display=mounted.getSnapshot().selection===null?'none':''}
      const unsubscribe=mounted.subscribe(sync);sync()
      const settings=el('settings'),reset=el('reset')
      const open=()=>mounted.openSettings(),resetValue=()=>{mounted.setSelection(null);mounted.focus()}
      settings.addEventListener('click',open);reset.addEventListener('click',resetValue)
      refresh=(translate,variant)=>{wrapper.classList.toggle('input-preview--cookie-bar',variant==='bar');el('settings-label').textContent=translate('Настройки cookie');el('reset-label').textContent=translate('Показать баннер снова')}
      return ()=>{unsubscribe();settings.removeEventListener('click',open);reset.removeEventListener('click',resetValue);mounted.destroy();binding=undefined;refresh=undefined}
    },['@palmui/modal/styles.css']),
    update(next,translate){const config=consentOptions(next,translate);binding?.update(config);refresh?.(translate,config.variant)},
  })
}
const folderPlus='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 19h-7a2 2 0 0 1 -2 -2v-11a2 2 0 0 1 2 -2h4l3 3h7a2 2 0 0 1 2 2v3.5"/><path d="M16 19h6"/><path d="M19 16v6"/></svg>'
export function nativeTourExample(values:PlaygroundValues,t:Translate):NativeExample {
  const options=tourOptions(values,t)
  const markup='<div class="input-preview"><div class="feedback-demo" data-demo="host"><div class="feedback-demo__route"><div class="palm-ui-feedback-actions">'+button('search',t('Поиск'),'secondary',glyph('search',17),'tour-example-search')+button('create',t('Новый проект'),'secondary',folderPlus,'tour-example-create')+'</div></div>'+button('start',t('Начать тур'))+'</div></div>'
  let binding:ReturnType<typeof mountTour>|undefined
  let refresh:((translate:Translate)=>void)|undefined
  const code=[
    'const tour = mountTour(el("host"), '+json(options)+')',
    'el("start").onclick = () => tour.start()',
    '// tour.destroy() when unmounting',
  ].join('\n')
  return dialogSource({
    ...example('feedback',['mountTour'],markup,code,(_,el)=>{
      const mounted=mountTour(el('host'),options);binding=mounted
      const start=el('start'),begin=()=>mounted.start();start.addEventListener('click',begin)
      refresh=translate=>{el('search-label').textContent=translate('Поиск');el('create-label').textContent=translate('Новый проект');el('start-label').textContent=translate('Начать тур')}
      return ()=>{start.removeEventListener('click',begin);mounted.destroy();binding=undefined;refresh=undefined}
    },['@palmui/modal/styles.css']),
    update(next,translate){binding?.update(tourOptions(next,translate));refresh?.(translate)},
  })
}
