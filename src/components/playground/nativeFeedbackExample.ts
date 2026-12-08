import { mountProgress, mountSpinner, type NativeProgressOptions, type NativeSpinnerOptions, mountRouteProgress, mountNotificationBell, mountCommentSubscriptionButton, type NativeFeedbackTone, type NativeFeedbackSize } from '@palmui/feedback'
import { example, escape, json, attr, type NativeExample } from './nativeExampleFactory'
import type { PlaygroundValues, PropValue } from './types'

type Translate = (message: string) => string
const text = (v: PlaygroundValues, key: string) => typeof v[key] === 'string' ? String(v[key]) : ''
const number = (v: PlaygroundValues, key: string) => typeof v[key] === 'number' && Number.isFinite(v[key]) ? Number(v[key]) : undefined
const flag = (v: PlaygroundValues, key: string) => v[key] === true
const tone = (v: PlaygroundValues): NativeFeedbackTone => (['white','accent','blue','green','yellow','red'] as const).find(t => t === v.tone) ?? 'accent'
const size = (v: PlaygroundValues): NativeFeedbackSize => v.size === 'sm' || v.size === 'lg' ? v.size : 'md'
const button = (key: string, label: string, variant: 'primary' | 'secondary' = 'primary', disabled = false) =>
  '<button data-demo="' + key + '" type="button" class="palm-ui-button palm-ui-button--' + variant + ' palm-ui-button--sm"' + attr('disabled', disabled) + '><span class="palm-ui-button__content">' + escape(label) + '</span></button>'
function label(button: HTMLButtonElement, value: string) {
  const content = button.querySelector('.palm-ui-button__content')
  if (content) content.textContent = value
}
const routeOptions = (v: PlaygroundValues) => ({position:'inline' as const, label:text(v,'label'), tone:tone(v), value:number(v,'value'), delay:number(v,'delay'), finishDelay:number(v,'finishDelay')})
const bellOptions = (v: PlaygroundValues, t: Translate) => ({count:Math.max(0,Math.floor(number(v,'count')??0)),max:number(v,'max'),size:size(v),tone:tone(v),disabled:flag(v,'disabled'),animate:flag(v,'animate'),label:text(v,'label'),unreadLabel:t('непрочитанных')})
const subscriptionOptions = (v: PlaygroundValues) => ({subscribed:flag(v,'value'),pending:flag(v,'pending'),disabled:flag(v,'disabled'),animate:flag(v,'animate'),label:text(v,'label')})

const progressOptions = (v: PlaygroundValues): NativeProgressOptions => ({
  value:flag(v,'indeterminate')?null:number(v,'value')??null,
  max:number(v,'max'),buffer:number(v,'buffer'),segments:number(v,'segments'),
  variant:v.variant==='ring'||v.variant==='segmented'?v.variant:'bar',
  size:size(v),tone:tone(v),label:text(v,'label'),showValue:flag(v,'showValue'),
})
const spinnerOptions = (v: PlaygroundValues): NativeSpinnerOptions => ({
  active:flag(v,'active'),variant:(['ring','sweeping-arc','dots','bars','pulse','orbit','spokes'] as const).find(item=>item===v.variant)??'sweeping-arc',
  size:size(v),tone:tone(v),label:text(v,'label'),delay:number(v,'delay'),speed:number(v,'speed'),
})
function nativeProgressExample(values:PlaygroundValues):NativeExample {
  const options=progressOptions(values),markup='<div data-demo="progress" class="input-preview'+(options.variant==='ring'?' feedback-demo--center':'')+'"></div>'
  let binding:ReturnType<typeof mountProgress>|undefined
  let host:HTMLElement|undefined
  return {
    ...example('feedback',['mountProgress'],markup,'const progress = mountProgress(el("progress"), '+json(options)+')\n// progress.destroy() when unmounting',(_,el)=>{
      host=el('progress');const mounted=mountProgress(host,options);binding=mounted
      return ()=>{mounted.destroy();binding=undefined;host=undefined}
    }),
    update(next){const config=progressOptions(next);host?.classList.toggle('feedback-demo--center',config.variant==='ring');binding?.update(config)},
  }
}
function nativeSpinnerExample(values:PlaygroundValues,t:Translate):NativeExample {
  const options=spinnerOptions(values)
  const markup='<div class="input-preview"><div class="feedback-demo feedback-demo--center"><div data-demo="spinner" class="feedback-demo__spinner"></div>'+button('restart',t('Повторить'),'secondary')+'</div></div>'
  let binding:ReturnType<typeof mountSpinner>|undefined
  let control:HTMLButtonElement|undefined
  return {
    ...example('feedback',['mountSpinner'],markup,[
      'const spinner = mountSpinner(el("spinner"), '+json(options)+')',
      'el("restart").onclick = () => spinner.restart()',
      '// spinner.destroy() when unmounting',
    ].join('\n'),(_,el)=>{
      const mounted=mountSpinner(el('spinner'),options),restart=el<HTMLButtonElement>('restart');binding=mounted;control=restart
      const replay=()=>mounted.restart();restart.addEventListener('click',replay)
      return ()=>{restart.removeEventListener('click',replay);mounted.destroy();binding=undefined;control=undefined}
    }),
    update(next,translate){binding?.update(spinnerOptions(next));if(control)label(control,translate('Повторить'))},
  }
}
export function nativeFeedbackExample(id: string, values: PlaygroundValues, t: Translate, onUpdate: (key:string,value:PropValue)=>void): NativeExample {
  if (id === 'progress') return nativeProgressExample(values)
  if (id === 'spinner') return nativeSpinnerExample(values,t)
  if (id === 'route-progress') {
    const options = routeOptions(values)
    const markup = '<div class="input-preview"><div class="feedback-demo"><div class="feedback-demo__route" data-demo="route"><p data-demo="description">' + escape(t('Загрузка страницы')) + '</p></div><div class="palm-ui-feedback-actions">' + button('start',t('Начать загрузку')) + button('finish',t('Завершить загрузку'),'secondary',true) + '</div></div></div>'
    let binding: ReturnType<typeof mountRouteProgress> | undefined
    let refresh: ((t: Translate)=>void) | undefined
    const code = [
      'const progress = mountRouteProgress(el("route"), ' + json(options) + ')',
      'el("route").prepend(progress.element)',
      'const start = el("start"), finish = el("finish")',
      'start.addEventListener("click", () => { progress.start(); start.disabled = true; finish.disabled = false })',
      'finish.addEventListener("click", () => { progress.finish(); start.disabled = false; finish.disabled = true })',
      '// progress.destroy() when unmounting',
    ].join('\n')
    return {
      ...example('feedback',['mountRouteProgress'],markup,code,(_,el)=>{
        const route = el('route'), start = el<HTMLButtonElement>('start'), finish = el<HTMLButtonElement>('finish')
        const mounted = mountRouteProgress(route,options); binding = mounted
        route.prepend(mounted.element)
        const sync = () => { const active = mounted.getSnapshot().active; start.disabled = active; finish.disabled = !active }
        const begin = () => { mounted.start(); sync() }
        const end = () => { mounted.finish(); sync() }
        start.addEventListener('click',begin); finish.addEventListener('click',end)
        refresh = translate => {
          el('description').textContent = translate('Загрузка страницы')
          label(start,translate('Начать загрузку')); label(finish,translate('Завершить загрузку'))
        }
        return () => { start.removeEventListener('click',begin); finish.removeEventListener('click',end); mounted.destroy(); binding=undefined; refresh=undefined }
      }),
      update(next,translate) { binding?.update(routeOptions(next)); refresh?.(translate) },
    }
  }
  if (id === 'notification-bell') {
    const options = bellOptions(values,t)
    const markup = '<div class="input-preview feedback-demo--bell"><div class="feedback-demo feedback-demo--center" data-demo="bell">' + button('increment',t('Новое уведомление'),'secondary') + '</div></div>'
    let binding: ReturnType<typeof mountNotificationBell> | undefined
    let control: HTMLButtonElement | undefined
    let count = options.count
    const code = [
      'let count = ' + json(count),
      'const bell = mountNotificationBell(el("bell"), {...' + json(options) + ', onClick: increment})',
      'el("bell").prepend(bell.element)',
      'function increment() { bell.update({ count: ++count }) }',
      'el("increment").addEventListener("click", increment)',
      '// bell.destroy() when unmounting',
    ].join('\n')
    return {
      ...example('feedback',['mountNotificationBell'],markup,code,(_,el)=>{
        const host = el('bell'), incrementButton = el<HTMLButtonElement>('increment')
        const increment = () => { count++; binding?.update({count}); onUpdate('count',count) }
        const mounted = mountNotificationBell(host,{...options,onClick:increment}); binding=mounted; control=incrementButton
        host.prepend(mounted.element)
        incrementButton.addEventListener('click',increment)
        return () => { incrementButton.removeEventListener('click',increment); mounted.destroy(); binding=undefined; control=undefined }
      }),
      update(next,translate) { const settings=bellOptions(next,translate); count=settings.count; binding?.update(settings); if(control)label(control,translate('Новое уведомление')) },
    }
  }
  const options = subscriptionOptions(values)
  const markup = '<div class="input-preview"><div class="feedback-demo feedback-demo--center" data-demo="subscription"></div></div>'
  let binding: ReturnType<typeof mountCommentSubscriptionButton> | undefined
  return {
    ...example('feedback',['mountCommentSubscriptionButton'],markup,
      'const subscription = mountCommentSubscriptionButton(el("subscription"), {...' + json(options) + ', onChange: value => console.log(value)})\n// subscription.destroy() when unmounting',(_,el)=>{
        const mounted = mountCommentSubscriptionButton(el('subscription'),{...options,onChange:value=>onUpdate('value',value)})
        binding=mounted
        return () => { mounted.destroy(); binding=undefined }
      }),
    update(next) { binding?.update(subscriptionOptions(next)) },
  }
}
