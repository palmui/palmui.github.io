import { nativePasswordExample } from './nativePasswordExample'
import { nativeOtpExample } from './nativeOtpExample'
import { nativeSearchExample } from './nativeSearchExample'
import { nativeCardExample } from './nativeCardExample'
import { nativeVideoExample } from './nativeVideoExample'
import { nativeBasicFormsExample } from './nativeBasicFormsExample'
import { nativeSurfaceExample } from './nativeSurfaceExample'
import { nativeAvatarExample } from './nativeAvatarExample'
import { nativeBreadcrumbExample } from './nativeBreadcrumbExample'
import { nativeButtonExample } from './nativeButtonExample'
import { nativeNumberExample } from './nativeNumberExample'
import { nativeSelectionExample } from './nativeSelectionExample'
import { nativeCalendarBookingExample } from './nativeCalendarBookingExample'
import { nativeCarouselExample } from './nativeCarouselExample'
import { nativeCardColorSlotsExample } from './nativeCardColorSlotsExample'
import { nativeImageColorRevealExample, nativeExpandingGalleryExample } from './nativeImageExamples'
import { nativeConsentExample, nativeTourExample } from './nativeFeedbackDialogs'
import { nativeTimelineExample, nativeChecklistExample } from './nativeFeedbackStructures'
import { nativeLinkExample } from './nativeLinkExample'
import { nativePollExample, nativeSwapExample } from './nativePollSwapExample'
import { nativeFeedbackExample } from './nativeFeedbackExample'
import { nativeFiltersExample } from './nativeFiltersExample'
import { nativeTableExample } from './nativeTableExample'
import { nativeUploadExample } from './nativeUploadExample'
import { nativeFormsExample } from './nativeFormsExample'
import { nativeTagExample } from './nativeTagExample'
import { nativeLocationExample } from './nativeLocationExample'
import { example, escape, json, attr } from './nativeExampleFactory'
import { mountSelect, type NativeSelectOptions, type NativeSelectOption, type AsyncOptionsFn } from '@palmui/select'
import { mountDropdownMenu, mountPopover, mountTooltip, type MenuOptions, type Alignment, type Placement, type TooltipOptions } from '@palmui/popover'
import { selectExample } from './selectExample'
import { dropdownExampleGroups } from './dropdownExample'
import { mountTabs, mountPagination, mountTreeView, mountResponsiveNavMenu, type TreeSelectionMode } from '@palmui/navigation'
import { mountCollapsible, mountAccordion } from '@palmui/disclosure'
import { mountChoiceChips, mountRadioChoices, mountRatingPicker, mountCategoryScroller, ratingOptions } from '@palmui/choice'
import { mountElasticSlider, mountTrackSlider, sliderBounds, trackBounds, trackIndex, trackValue } from '@palmui/slider'
import { localizedAccordionExample } from './disclosureExample'
import { choiceChipsExample } from './choiceChipsExample'
import { categoryScrollerOptions, categoryScrollerLabels } from './categoryScrollerExample'
import { tonePickerOptions } from './controls'
import { treeDemoNodes, treeDemoNodesSource, createTreeDemoLoader, treeDemoLoaderSource, treeExampleLabels } from './structureExample'
import { navMenuExample } from './navMenuExample'
import type { PlaygroundValues, PropValue } from './types'

import { glyph, choiceMark, type DemoGlyph } from './nativeGlyphs'

const checkMark = glyph('check',18)
function section(key: string, label: string, content: string, disabled: boolean, animate: boolean, indicator: string) {
  return `<div data-demo="${key}" class="palm-ui-collapsible"${attr('data-animate',animate)}><h3 class="palm-ui-disclosure__heading"><button data-demo="${key}-trigger" type="button" class="palm-ui-disclosure__trigger"${attr('disabled',disabled)}><span>${escape(label)}</span><span class="palm-ui-disclosure__indicator-frame" aria-hidden="true">${glyph(indicator==='plus'?'plus':'chevron-down',16,'palm-ui-disclosure__indicator palm-ui-disclosure__'+indicator)}</span></button></h3><div data-demo="${key}-panel" id="native-demo-${key}-panel" class="palm-ui-disclosure__panel"><div class="palm-ui-disclosure__clip"><div class="palm-ui-disclosure__content">${content}</div></div></div></div>`
}
function chipButtons(options: readonly { label: string; disabled?: boolean | undefined }[], marked=false) {
  return options.map((o,i)=>`<button data-demo="choice-${i}" type="button" class="palm-ui-choice-chip"${attr('disabled',!!o.disabled)}><span class="palm-ui-choice-chip__label">${escape(o.label)}</span>${marked?choiceMark:''}</button>`).join('')
}
export function nativeExample(id: string, values: PlaygroundValues, t: (s:string)=>string, locale: string, onUpdate: (key:string,value:PropValue)=>void = () => {}, notify: (message:string)=>void = () => {}, navigate: (id:string)=>void = () => {}) {
  const video = nativeVideoExample(id, values, t, locale, onUpdate)
  if (video) return video
  if (id === 'search-input') return nativeSearchExample(values,t,onUpdate,navigate)
  if (id === 'password-input') return nativePasswordExample(values,t,onUpdate)
  if (id === 'otp-input') return nativeOtpExample(values,t,onUpdate)
  const basic = nativeBasicFormsExample(id, values, t, onUpdate)
  if (basic) return basic
  if (id === 'numbers') return nativeNumberExample(values,t,onUpdate)
  if (id === 'cards') return nativeCardExample(values, t, onUpdate)
  if (id === 'feedback') return nativeSurfaceExample(values)
  const avatar = nativeAvatarExample(id, values, t)
  if (avatar) return avatar
  if (id === 'breadcrumb') return nativeBreadcrumbExample(values, t)
  const button = nativeButtonExample(id, values, notify)
  if (button) return button
  const selection = nativeSelectionExample(id, values, t, onUpdate)
  if (selection) return selection
  const calendarBooking = nativeCalendarBookingExample(id, values, t, locale, onUpdate)
  if (calendarBooking) return calendarBooking
  const extracted = nativeCardColorSlotsExample(id, values, t, locale, onUpdate, notify)
  if (extracted) return extracted
  if (id === 'carousel') return nativeCarouselExample(values,t)
  if (id === 'link') return nativeLinkExample(values, t)
  if (id === 'poll') return nativePollExample(values, t, locale)
  if (id === 'swap-panel') return nativeSwapExample(values, t, onUpdate)
  if (id === 'image-color-reveal') return nativeImageColorRevealExample(values,t)
  if (id === 'expanding-gallery') return nativeExpandingGalleryExample(values,t,onUpdate)
  if (id === 'cookie-consent') return nativeConsentExample(values, t)
  if (id === 'tour') return nativeTourExample(values, t)
  if (id === 'timeline') return nativeTimelineExample(values, t, locale)
  if (id === 'setup-checklist') return nativeChecklistExample(values, t)
  if (id === 'progress' || id === 'spinner' || id === 'route-progress' || id === 'notification-bell' || id === 'comment-subscription-button') return nativeFeedbackExample(id, values, t, onUpdate)
  if (id === 'country-select' || id === 'time-zone-select') return nativeLocationExample(id, values, locale, onUpdate)
  if (id === 'tag-input') return nativeTagExample(values, t, onUpdate)
  if (id === 'table') return nativeTableExample(values, t, locale)
  if (id === 'data-filters') return nativeFiltersExample(values, t, locale)
  const uploadExample = nativeUploadExample(id, values, t, locale)
  if (uploadExample) return uploadExample
  const formExample = nativeFormsExample(id, values, t, locale)
  if (formExample) return formExample
  const str = (key: string, fallback='') => typeof values[key] === 'string' ? String(values[key]) : fallback
  const flag = (key: string) => values[key] === true
  const num = (key: string, fallback: number) => typeof values[key] === 'number' && Number.isFinite(values[key]) ? Number(values[key]) : fallback
  const label = escape(str('label'))
  const disabled = flag('disabled'), readonly = flag('readonly')
  if (id === 'select') {
    const data=selectExample(t),scenario=str('scenario','single')
    const options: NativeSelectOptions = {
      label:str('label'),placeholder:str('placeholder'),multiple:scenario==='multiple',variant:values.variant==='alternative'?'alternative':'default',
      appearance: (['subtle','filled','transparent','transparent-strong','borderless','borderless-raised'] as const).find(v=>v===values.appearance)??'filled',
      size: (['sm','md','lg'] as const).find(v=>v===values.size)??'md',
      disabled,error:flag('error'),required:flag('required'),searchable:flag('searchable'),clearable:flag('clearable'),
      showSelectAll:flag('showSelectAll'),toggleSelect:flag('toggleSelect'),nullable:flag('nullable'),virtual:flag('virtual'),alignItemWithTrigger:flag('alignItemWithTrigger'),
      modelValue: Array.isArray(values.value)?[...values.value]:typeof values.value==='number'||typeof values.value==='string'&&values.value!==''?values.value:null,
      labels:{search:t('Поиск...'),empty:t('Нет опций'),back:t('Назад'),selectCurrent:t('Выбрать'),clear:t('Очистить выбор'),
        selectAll:t('Выбрать все'),deselectAll:t('Снять выбор'),loading:t('Загрузка...'),error:t('Не удалось загрузить варианты.'),
        retry:t('Повторить загрузку'),more:t('Загрузить ещё'),required:t('Выберите значение.')},
      ...(scenario==='cascade'?{cascadeOptions:data.cascade,selectAnyLevel:true}:scenario==='async'?{}:{
        options:scenario==='groups'?data.groups.flatMap(group=>group.options.map(option=>({...option,group:group.label}))):data.options,
      }),
    }
    // Query parameters are textual; remote demo IDs are numeric in both renderers.
    if(scenario==='async'&&typeof options.modelValue==='string'&&/^\d+$/.test(options.modelValue))options.modelValue=Number(options.modelValue)
    const markup='<div data-demo="select" class="input-preview"></div>'
    let fail=flag('failNext')
    const page=(offset:number):AsyncOptionsFn<NativeSelectOption>=>async context=>{
      await new Promise<void>((resolve,reject)=>{
        if(context?.signal.aborted){reject(new DOMException('Aborted','AbortError'));return}
        const abort=()=>{clearTimeout(timer);reject(new DOMException('Aborted','AbortError'))}
        const timer=setTimeout(()=>{context?.signal.removeEventListener('abort',abort);resolve()},250)
        context?.signal.addEventListener('abort',abort,{once:true})
      })
      if(fail){fail=false;throw new Error(t('Пример ошибки загрузки'))}
      return {data:Array.from({length:20},(_,index)=>({label:t('Участник')+' '+(offset+index+1),value:offset+index+1})),next:offset<120?page(offset+20):null}
    }
    const loaderSource=scenario==='async'?[
      'let failNext = '+json(flag('failNext')),
      'const page = offset => async ({signal} = {}) => {',
      '  await new Promise((resolve, reject) => {',
      "    if (signal?.aborted) { reject(new DOMException('Aborted', 'AbortError')); return }",
      "    const abort = () => { clearTimeout(timer); reject(new DOMException('Aborted', 'AbortError')) }",
      "    const timer = setTimeout(() => { signal?.removeEventListener('abort', abort); resolve() }, 250)",
      "    signal?.addEventListener('abort', abort, { once: true })",
      '  })',
      "  if (failNext) { failNext = false; throw new Error("+json(t('Пример ошибки загрузки'))+") }",
      '  return { data: Array.from({length:20}, (_,i) => ({label: '+json(t('Участник'))+" + ' ' + (offset+i+1), value:offset+i+1})), next:offset<120?page(offset+20):null }",
      '}',
    ].join('\n')+'\n':''
    const custom=flag('optionIcon')&&scenario!=='cascade'
    const renderOption: NativeSelectOptions['renderOption'] = custom ? (option,{document})=>{
      const content=document.createElement('span'),icon=document.createElement('span')
      icon.textContent='◇ ';icon.setAttribute('aria-hidden','true');content.append(icon,document.createTextNode(option.label));return content
    }:undefined
    const renderSource=custom?", renderOption:(option,{document})=>{ const content=document.createElement('span'),icon=document.createElement('span'); icon.textContent='◇ '; icon.setAttribute('aria-hidden','true'); content.append(icon,document.createTextNode(option.label)); return content }":''
    const setup=loaderSource+"const binding = mountSelect(el('select'), { ..."+json(options)+(scenario==='async'?', load:page(0)':'')+renderSource+" })\n// binding.destroy() when unmounting"
    return example('select',['mountSelect'],markup,setup,(_,el)=>mountSelect(el('select'),{...options,...(scenario==='async'?{load:page(0)}:{}),renderOption}).destroy)
  }
  if(id==='dropdown-menu'){
    const groups=dropdownExampleGroups.map(group=>({id:group.id,label:'label' in group?t(group.label):undefined,items:group.items.map(item=>({...item,label:t(item.label)}))}))
    const config:MenuOptions={groups,label:str('label')||t('Действия'),disabled,align:values.align==='end'||values.align==='center'?values.align:'start',activation:values.activation==='context'?'context':'click'}
    const markup='<button data-demo="trigger" class="palm-ui-button palm-ui-button--secondary" type="button"'+attr('disabled',disabled)+'>'+escape(config.label)+' <span aria-hidden="true">⌄</span></button><div data-demo="menu"></div><output data-demo="selected" class="popover-preview__summary" aria-live="polite"></output>'
    return example('popover',['mountDropdownMenu'],markup,"const menu = mountDropdownMenu(el('menu'), { ..."+json(config)+", onSelect: item => { el('selected').textContent = item.label } })\nmenu.bindTrigger(el('trigger'))\n// menu.destroy() when unmounting",(_,el)=>{
      const menu=mountDropdownMenu(el('menu'),{...config,onSelect:item=>{el('selected').textContent=item.label}})
      try{menu.bindTrigger(el('trigger'))}catch(error){menu.destroy();throw error}
      return menu.destroy
    })
  }
  if(id==='popover'){
    const placement:Placement=values.side==='top'||values.side==='left'||values.side==='right'?values.side:'bottom'
    const align:Alignment=values.align==='start'||values.align==='end'?values.align:'center'
    const title=str('title'),description=str('description'),name=str('label')||t('Настроить вид')
    const switchMarkup=(key:string,name:string,checked=false)=>'<label class="palm-ui-switch"><input data-demo="'+key+'" class="palm-ui-switch__input" role="switch" type="checkbox"'+attr('checked',checked)+'><span class="palm-ui-switch__label">'+escape(name)+'</span></label>'
    const markup='<div class="popover-preview"><div data-demo="root" class="palm-ui-popover"><button data-demo="trigger" type="button" class="palm-ui-button palm-ui-button--secondary"'+attr('disabled',disabled)+'>'+escape(name)+' <span class="palm-ui-popover__chevron" aria-hidden="true">⌄</span></button><div data-demo="panel" class="palm-ui-popover__panel" aria-label="'+escape(title||name)+'" hidden><div data-demo="content" class="palm-ui-popover__content"><header class="palm-ui-popover__header"><div class="palm-ui-popover__heading"><strong class="palm-ui-popover__title">'+escape(title)+'</strong><span class="palm-ui-popover__description">'+escape(description)+'</span></div>'+(flag('showClose')?'<button class="palm-ui-button palm-ui-button--icon palm-ui-popover__close" type="button" data-popover-close aria-label="'+escape(t('Закрыть панель'))+'">×</button>':'')+'</header><div class="popover-preview__options">'+switchMarkup('compact',t('Компактные строки'))+switchMarkup('separators',t('Разделители строк'),true)+'</div><footer class="palm-ui-popover__footer"><button class="palm-ui-button palm-ui-button--primary palm-ui-button--sm" type="button" data-popover-close>'+escape(t('Готово'))+'</button></footer></div></div></div><output data-demo="summary" class="popover-preview__summary" aria-live="polite"></output></div>'
    const config={placement,align,disabled,closeOnOutside:flag('closeOnOutside')}
    const labels=[t('Компактная плотность'),t('Обычная плотность'),t('С разделителями'),t('Без разделителей')]
    return example('popover',['mountPopover'],markup,"const binding = mountPopover({root:el('root'), trigger:el('trigger'), panel:el('panel'), content:el('content'), ..."+json(config)+"})\nconst labels = "+json(labels)+"\nconst summarize = () => { el('summary').textContent = labels[el('compact').checked ? 0 : 1] + ' · ' + labels[el('separators').checked ? 2 : 3] }\nfor (const key of ['compact','separators']) el(key).addEventListener('change', summarize)\nsummarize()\n// Remove the change listeners and call binding.destroy() on unmount",(_,el)=>{
      const binding=mountPopover({root:el('root'),trigger:el('trigger'),panel:el('panel'),content:el('content'),...config})
      const compact=el<HTMLInputElement>('compact'),separators=el<HTMLInputElement>('separators')
      const summarize=()=>{el('summary').textContent=labels[compact.checked?0:1]+' · '+labels[separators.checked?2:3]}
      compact.addEventListener('change',summarize);separators.addEventListener('change',summarize);summarize()
      return ()=>{compact.removeEventListener('change',summarize);separators.removeEventListener('change',summarize);binding.destroy()}
    })
  }
  if(id==='tooltip'){
    const placement:Placement=values.placement==='left'||values.placement==='right'||values.placement==='bottom'?values.placement:'top'
    const options:TooltipOptions={text:str('text'),placement,openDelay:num('openDelay',0),closeDelay:num('closeDelay',0),disabled}
    const markup='<button data-demo="trigger" class="palm-ui-button palm-ui-button--secondary" type="button">'+escape(t('Показать подсказку'))+'</button>'
    return example('popover',['mountTooltip'],markup,"const binding = mountTooltip(el('trigger'), "+json(options)+")\n// binding.dispose() when unmounting",(_,el)=>mountTooltip(el('trigger'),options).dispose)
  }
  if (id === 'collapsible') {
    const field = `<div class="palm-ui-field palm-ui-field-appearance--filled palm-ui-field--standard"><label class="palm-ui-field__label" for="native-project-name">${escape(t('Название проекта'))}</label><span class="palm-ui-input-shell"><input id="native-project-name" class="palm-ui-input" type="text" value="Palm UI"></span></div>`
    const markup = '<div class="disclosure-preview">'+section('section',str('label'),field,disabled,flag('animate'),'chevron')+'</div>'
    const options={open:flag('open')}
    return example('disclosure',['mountCollapsible'],markup,
      `const binding = mountCollapsible(el('section'), el('section-trigger'), el('section-panel'), ${json(options)})\n// binding.destroy() when unmounting`,
      (_,el)=>mountCollapsible(el('section'),el<HTMLButtonElement>('section-trigger'),el('section-panel'),{...options,onChange:open=>onUpdate('open',open)}).destroy)
  }
  if (id === 'accordion') {
    const data=localizedAccordionExample(values.example==='faq'?'faq':'sections',t)
    const variant=str('variant','default'),indicator=str('indicator')==='plus'||str('indicator')==='auto'&&variant==='plus'?'plus':'chevron'
    const keys=data.items.map((item,i)=>({value:item.value,key:'section-'+i}))
    const wrapper='disclosure-preview'+(data.title?' disclosure-preview--faq':'')+(variant==='circular'?' disclosure-preview--circular':'')
    const markup='<div class="'+wrapper+'">'+(data.title?`<h2 class="disclosure-preview__title">${escape(data.title)}</h2>`:'')+`<div data-demo="accordion" class="palm-ui-accordion" data-variant="${escape(variant)}">${data.items.map((item,i)=>section(keys[i]!.key,item.label,escape(item.content),!!item.disabled,flag('animate'),indicator)).join('')}</div></div>`
    const options={open:data.open,multiple:flag('multiple')}
    return example('disclosure',['mountAccordion'],markup,
      `const sections = ${json(keys)}.map(({value,key}) => ({value,root:el(key),trigger:el(key+'-trigger'),panel:el(key+'-panel')}))\nconst binding = mountAccordion(el('accordion'), sections, ${json(options)})\n// binding.destroy() when unmounting`,
      (_,el)=>mountAccordion(el('accordion'),keys.map(({value,key})=>({value,root:el(key),trigger:el<HTMLButtonElement>(key+'-trigger'),panel:el(key+'-panel')})),options).destroy)
  }
  if (id === 'choice-chips' || id === 'category-scroller') {
    const category=id==='category-scroller',mode=category||values.mode==='single'?'single' as const:'multiple' as const
    const options=category?categoryScrollerOptions(values.example,t):choiceChipsExample(flag('disableBounce'))
    const keys=options.map((o,i)=>({value:o.value,key:'choice-'+i}))
    const group=`<div data-demo="choices" aria-label="${label}" class="palm-ui-choice-chips${category?'':' choice-chips-preview'}" data-variant="${escape(category?'solid':str('variant','solid'))}">${chipButtons(options,!category&&str('variant','solid')!=='solid')}</div>`
    const labels=categoryScrollerLabels(t)
    const edge=(side:'left'|'right')=>`<div class="palm-ui-category-scroller__edge palm-ui-category-scroller__edge--${side}"><button type="button" data-demo="${side}" class="palm-ui-button palm-ui-button--secondary palm-ui-button--icon palm-ui-button--sm palm-ui-category-scroller__arrow" aria-label="${escape(labels[side])}">${glyph(side==='left'?'chevron-left':'chevron-right',18)}</button></div>`
    const markup=category?`<div class="palm-ui-category-scroller category-scroller-preview">${edge('left')}<div data-demo="viewport" class="palm-ui-category-scroller__viewport" tabindex="-1"><div data-demo="track" class="palm-ui-category-scroller__track">${group}</div></div>${edge('right')}</div>`:group
    const config={mode,value:category?'all':mode==='single'?'glide':['glide'],disabled,animate:!category&&flag('animate')}
    const setup=`const buttons = ${json(keys)}.map(({value,key}) => ({value,button:el(key)}))\nconst binding = mountChoiceChips(el('choices'), buttons, ${json(config)})`+(category?"\nconst scroller = mountCategoryScroller(el('viewport'), el('track'), el('left'), el('right'))\n// scroller.destroy(); binding.destroy() when unmounting":"\n// binding.destroy() when unmounting")
    return example('choice',category?['mountChoiceChips','mountCategoryScroller']:['mountChoiceChips'],markup,setup,(_,el)=>{
      const binding=mountChoiceChips(el('choices'),keys.map(({value,key})=>({value,button:el<HTMLButtonElement>(key)})),config)
      const scroller=category?mountCategoryScroller(el('viewport'),el('track'),el<HTMLButtonElement>('left'),el<HTMLButtonElement>('right')):undefined
      return ()=>{scroller?.destroy();binding.destroy()}
    })
  }
  if (id === 'rating-picker') {
    const variant=values.variant==='nps'?'nps':'compact'
    const options=ratingOptions(variant),keys=options.map((o,i)=>({value:o.value,key:'choice-'+i}))
    const markup=`<div class="palm-ui-rating-picker" data-scale="${variant}"><span class="palm-ui-rating-picker__label">${label}</span><div data-demo="rating" class="palm-ui-choice-chips palm-ui-rating-picker__options" data-variant="solid" aria-label="${label}"${attr('data-bordered',flag('bordered'))}>${chipButtons(options)}</div>${variant==='nps'?`<div class="palm-ui-rating-picker__endpoints"><span>${escape(str('minLabel'))}</span><span>${escape(str('maxLabel'))}</span></div>`:''}</div>`
    const config={value:typeof values.value==='number'?values.value:null,disabled}
    return example('choice',['mountRatingPicker'],markup,`const buttons = ${json(keys)}.map(({value,key}) => ({value,button:el(key)}))\nconst binding = mountRatingPicker(el('rating'), buttons, ${json(config)})\n// binding.destroy() when unmounting`,(_,el)=>mountRatingPicker(el('rating'),keys.map(({value,key})=>({value,button:el<HTMLButtonElement>(key)})),{...config,onChange:value=>onUpdate('value',value)}).destroy)
  }
  if (id === 'tone-picker') {
    const options=tonePickerOptions(values),keys=options.map((o,i)=>({value:o.value,key:'choice-'+i}))
    const markup=`<div data-demo="tones" class="palm-ui-tone-picker" aria-label="${label}">${options.map((o,i)=>`<button data-demo="choice-${i}" type="button" class="palm-ui-tone-picker__option" title="${escape(o.label)}" aria-label="${escape(o.label)}"${attr('disabled',!!o.disabled)}><span class="palm-ui-tone-picker__swatch palm-ui-tone-picker__swatch--${escape(o.value??'default')}" aria-hidden="true"><span class="palm-ui-tone-picker__label">${escape(o.label)}</span></span></button>`).join('')}</div>`
    const config={value:str('value','accent'),disabled,readonly}
    return example('choice',['mountRadioChoices'],markup,`const buttons = ${json(keys)}.map(({value,key}) => ({value,button:el(key)}))\nconst binding = mountRadioChoices(el('tones'), buttons, ${json(config)})\n// binding.destroy() when unmounting`,(_,el)=>mountRadioChoices(el('tones'),keys.map(({value,key})=>({value,button:el<HTMLButtonElement>(key)})),{...config,onChange:value=>onUpdate('value',value??null)}).destroy)
  }
  if (id === 'tabs') {
    const features: readonly (readonly [string,string,DemoGlyph])[]=[
      ['Компоненты Vue','Поля, навигация и диалоги','components'],
      ['Единые токены','Тема, плотность и радиусы','palette'],
      ['Управление клавиатурой','Фокус и доступные состояния','keyboard'],
    ]
    const overview=`<section class="demo-tab-content"><header><h2>${escape(t('Обзор проекта'))}</h2><p>${escape(str('text'))}</p></header><ul class="demo-tab-list">${features.map(([title,detail,icon])=>`<li>${glyph(icon,18)}<div><strong>${escape(t(title!))}</strong><span>${escape(t(detail!))}</span></div></li>`).join('')}</ul></section>`
    const setting=(name:string,description:string)=>`<div class="demo-tab-setting"><label class="palm-ui-switch"><input class="palm-ui-switch__input" type="checkbox" role="switch" checked><span>${escape(t(name))}</span></label><p>${escape(t(description))}</p></div>`
    const settings=`<section class="demo-tab-content"><header class="demo-tab-heading">${glyph('settings',22)}<div><h2>${escape(t('Настройки проекта'))}</h2><p>${escape(t('Выберите, как работает ваше пространство.'))}</p></div></header>${setting('Уведомления','Обновления проекта')}${setting('Автосохранение','Во время работы')}</section>`
    const history=`<section class="demo-tab-content"><header class="demo-tab-heading">${glyph('history',22)}<div><h2>${escape(t('История изменений'))}</h2><p>${escape(t('Последние обновления компонентов кита.'))}</p></div></header><ul class="demo-tab-list">${['Добавлены компоненты ввода','Обновлены токены оформления','Настроена клавиатурная навигация'].map(change=>`<li>${checkMark}<span>${escape(t(change))}</span></li>`).join('')}</ul></section>`
    const data=[{value:'overview',label:str('first'),content:overview},{value:'settings',label:str('second'),content:settings},{value:'history',label:str('third'),content:history}]
    const markup=`<div data-demo="tabs" class="tabs-preview tabs-root palm-ui-tabs-size--${escape(str('size','md'))}"${attr('data-full-width',flag('fullWidth'))}><div class="palm-ui-tabs-scroll"><div data-demo="tablist" class="palm-ui-tabs" aria-label="${label}" data-variant="${escape(str('variant','underline'))}"><span class="palm-ui-tabs__indicator" aria-hidden="true" hidden></span>${data.map((o,i)=>`<button type="button" data-demo="tab-${i}" id="native-tab-${i}" class="palm-ui-tab"${attr('disabled',i===2&&flag('disableLast'))}>${escape(o.label)}</button>`).join('')}</div></div>${data.map((o,i)=>`<div data-demo="panel-${i}" id="native-panel-${i}" class="palm-ui-tabpanel" hidden><div class="palm-ui-tabs__content">${o.content}</div></div>`).join('')}</div>`
    const keys=data.map((o,i)=>({value:o.value,tab:'tab-'+i,panel:'panel-'+i}))
    const initial=str('value','overview'),config={value:keys.some(o=>o.value===initial)?initial:'overview',animateContent:flag('animateContent')}
    return example('navigation',['mountTabs'],markup,`const items = ${json(keys)}.map(({value,tab,panel}) => ({value,tab:el(tab),panel:el(panel)}))\nconst binding = mountTabs(el('tabs'),el('tablist'),items,${json(config)})\n// binding.destroy() when unmounting`,(_,el)=>mountTabs(el('tabs'),el('tablist'),keys.map(({value,tab,panel})=>({value,tab:el<HTMLButtonElement>(tab),panel:el(panel)})),{...config,onChange:value=>onUpdate('value',value)}).destroy)
  }
  if (id === 'pagination') {
    const config={total:num('total',12),page:num('page',3),disabled,variant:values.variant==='compact'?'compact' as const:'numbered' as const,showPrevious:flag('showPrevious'),showNext:flag('showNext'),animated:flag('animated')}
    const labels={navigation:t('Страницы'),previous:t('Назад'),next:t('Далее'),page:t('Страница'),of:t('из')}
    return example('navigation',['mountPagination'],'<nav data-demo="pagination" class="pagination-preview"></nav>',`const binding = mountPagination(el('pagination'), ${json({...config,labels})})\n// binding.destroy() when unmounting`,(_,el)=>mountPagination(el('pagination'),{...config,labels,onChange:page=>onUpdate('page',page)}).destroy)
  }
  if (id === 'tree-view') {
    const nodes=treeDemoNodes(values,t),labels=treeExampleLabels(t)
    const modes=['none','single','multiple','check'] as const
    const selectionMode:TreeSelectionMode=modes.find(v=>v===values.selectionMode)??'check'
    const config={label:str('label'),selectionMode,loadingLabel:labels.loading,loadErrorLabel:labels.loadError,retryLabel:labels.retry,emptyLabel:labels.empty,noResultsLabel:labels.noResults,...(flag('virtualized')?{virtual:{height:320}}:{})}
    const lazy=flag('lazyLoad'),searchable=flag('searchable')
    const searchMarkup=`<div class="palm-ui-search-input palm-ui-field-appearance--filled"><span class="palm-ui-input-shell" data-adorned="true"><span class="palm-ui-input-adornment palm-ui-input-adornment--leading" data-demo="search-icon">${glyph('search',16)}</span><input data-demo="search" class="palm-ui-input palm-ui-field-size--sm" type="search" autocomplete="off" enterkeyhint="search" aria-label="${escape(labels.search)}" placeholder="${escape(labels.search)}"><span data-demo="search-actions" class="palm-ui-input-adornment palm-ui-input-adornment--trailing" hidden><button type="button" data-demo="clear-search" class="palm-ui-input-action palm-ui-search-input__clear" aria-label="${escape(t('Очистить поиск'))}">${glyph('x',16)}</button></span></span></div>`
    const markup=`<div class="palm-ui-tree tree-view-preview">${searchable?searchMarkup:''}<div id="native-tree" data-demo="tree"></div><div data-demo="tree-status" class="palm-ui-tree__message" hidden></div></div>`
    const setup=`const nodes = ${treeDemoNodesSource(values,t)}\n`+(lazy?treeDemoLoaderSource(t)+'\n':'')+`const binding = mountTreeView(el('tree'), {...${json(config)},nodes,statusElement:el('tree-status')${searchable?",searchInput:el('search')":''}${lazy?',loadChildren':''}})`
      +(searchable?"\nconst search = el('search'), actions = el('search-actions'), clear = el('clear-search'), leading = el('search-icon')\nconst updateClear = () => { actions.hidden = !search.value; search.style.setProperty('--palm-input-trailing-width', search.value ? 'calc(var(--palm-space-3) + var(--palm-space-6) + var(--palm-space-2))' : 'var(--palm-space-3)') }\nconst clearSearch = () => { binding.setQuery(''); updateClear(); search.focus() }\nconst focusSearch = () => search.focus()\nsearch.addEventListener('input',updateClear)\nclear.addEventListener('click',clearSearch)\nleading.addEventListener('click',focusSearch)\nupdateClear()\n// Remove the three listeners and call binding.destroy() on unmount":"\n// binding.destroy() when unmounting")
    return example('navigation',['mountTreeView'],markup,setup,(_,el)=>{
      const search=searchable?el<HTMLInputElement>('search'):undefined
      const binding=mountTreeView(el('tree'),{...config,nodes,statusElement:el('tree-status'),...(search?{searchInput:search}:{}),...(lazy?{loadChildren:createTreeDemoLoader(t)}:{})})
      if(!search)return binding.destroy
      const actions=el('search-actions'),clear=el('clear-search'),leading=el('search-icon')
      const updateClear=()=>{actions.hidden=!search.value;search.style.setProperty('--palm-input-trailing-width',search.value?'calc(var(--palm-space-3) + var(--palm-space-6) + var(--palm-space-2))':'var(--palm-space-3)')}
      const clearSearch=()=>{binding.setQuery('');updateClear();search.focus()}
      const focusSearch=()=>search.focus()
      search.addEventListener('input',updateClear);clear.addEventListener('click',clearSearch);leading.addEventListener('click',focusSearch);updateClear()
      return ()=>{search.removeEventListener('input',updateClear);clear.removeEventListener('click',clearSearch);leading.removeEventListener('click',focusSearch);binding.destroy()}
    },['@palmui/forms/styles.css'])
  }
  if (id === 'slider') {
    const bounds=sliderBounds(num('min',16),num('max',120),num('step',1)),value=num('value',36)
    const config={...bounds,disabled,readonly}
    if (values.variant==='elastic') {
      const markup=`<div class="slider-preview"><div data-demo="grid" class="slider-preview__grid" aria-hidden="true"></div><div data-demo="elastic" class="palm-ui-slider"><input data-demo="input" type="range" class="palm-ui-slider__input" aria-label="${label}"><div class="palm-ui-slider__surface" aria-hidden="true"><span class="palm-ui-slider__fill"></span><span class="palm-ui-slider__marks">${'<i></i>'.repeat(9)}</span><span class="palm-ui-slider__handle"></span><span class="palm-ui-slider__label">${label}</span><span class="palm-ui-slider__value"></span></div></div></div>`
      const options={...config,value}
      const setup=`const drawGrid = value => { const size = Math.max(2,value)+'px'; el('grid').style.backgroundSize = size+' '+size }\nconst binding = mountElasticSlider(el('elastic'),el('input'),{...${json(options)},onInput:drawGrid})\ndrawGrid(binding.value)\n// binding.destroy() when unmounting`
      return example('slider',['mountElasticSlider'],markup,setup,(_,el)=>{
        const drawGrid=(value:number)=>{const size=Math.max(2,value)+'px';el('grid').style.backgroundSize=size+' '+size}
        const binding=mountElasticSlider(el('elastic'),el<HTMLInputElement>('input'),{...options,onInput:value=>{drawGrid(value);onUpdate('value',value)}})
        drawGrid(binding.value);return binding.destroy
      })
    }
    const grid=trackBounds(bounds.min,bounds.max,bounds.step),format=new Intl.NumberFormat(locale,{maximumFractionDigits:8})
    const initial=flag('range')?[value,num('endValue',92)]:[value]
    const options={...config,values:initial,orientation:values.orientation==='vertical'?'vertical' as const:'horizontal' as const,inverted:flag('inverted'),minStepsBetweenThumbs:num('minStepsBetweenThumbs',0)}
    const marks=flag('marks')?[...new Set((grid.last<=(flag('showMarkLabels')?4:20)?Array.from({length:grid.last+1},(_,i)=>trackValue(i,grid)):[0,.25,.5,.75,1].map(r=>trackValue(trackIndex(grid.min+(grid.max-grid.min)*r,grid),grid))))]:[]
    const markLabels=flag('showMarkLabels')&&marks.length>0,showValue=str('showValue','auto')
    const markup=`<div class="slider-preview slider-preview--track"><div data-demo="slider" class="palm-ui-slider-track" data-size="${escape(str('size','md'))}" data-tone="${escape(str('tone','accent'))}" data-value="${escape(showValue)}"${attr('data-mark-labels',markLabels)}><div class="palm-ui-slider-track__header"><span>${label}</span>${flag('showValueLabel')?'<span class="palm-ui-slider-track__summary"></span>':''}</div><div data-demo="axis" class="palm-ui-slider-track__axis"><div data-demo="rail" class="palm-ui-slider-track__rail"><span class="palm-ui-slider-track__fill"></span>${marks.map(v=>`<span data-slider-mark="${v}" class="palm-ui-slider-track__mark" aria-hidden="true"></span>${markLabels?`<button type="button" data-slider-mark="${v}" class="palm-ui-slider-track__mark-label">${escape(format.format(v))}</button>`:''}`).join('')}${initial.map((_,i)=>`<span data-demo="thumb-${i}" class="palm-ui-slider-track__thumb"><input data-demo="input-${i}" type="range" class="palm-ui-slider-track__native" aria-label="${label}${initial.length>1?' '+(i+1):''}"><span class="palm-ui-slider-track__knob" aria-hidden="true"></span>${showValue==='never'?'':'<span class="palm-ui-slider-track__bubble" aria-hidden="true"></span>'}</span>`).join('')}</div></div></div></div>`
    const keys=initial.map((_,i)=>i),formatCode=`value => new Intl.NumberFormat(${json(locale)}, {maximumFractionDigits:8}).format(value)`
    const rangeFormatter = format as Intl.NumberFormat & { formatRange?(start: number, end: number): string }
    const summary=(values:readonly number[])=>values.length===2&&typeof rangeFormatter.formatRange==='function'?rangeFormatter.formatRange(values[0]!,values[1]!):values.map(v=>format.format(v)).join(' – ')
    const summaryCode=`values => { const formatter = new Intl.NumberFormat(${json(locale)}, {maximumFractionDigits:8}); return values.length === 2 && typeof formatter.formatRange === 'function' ? formatter.formatRange(values[0],values[1]) : values.map(value => formatter.format(value)).join(' – ') }`
    return example('slider',['mountTrackSlider'],markup,`const thumbs = ${json(keys)}.map(i => ({element:el('thumb-'+i),input:el('input-'+i)}))\nconst binding = mountTrackSlider({root:el('slider'),axis:el('axis'),rail:el('rail'),thumbs},{...${json(options)},format:${formatCode},formatSummary:${summaryCode}})\n// binding.destroy() when unmounting`,(_,el)=>mountTrackSlider({root:el('slider'),axis:el('axis'),rail:el('rail'),thumbs:keys.map(i=>({element:el('thumb-'+i),input:el<HTMLInputElement>('input-'+i)}))},{...options,format:v=>format.format(v),formatSummary:summary,onInput:next=>{onUpdate('value',next[0]!);if(next.length>1)onUpdate('endValue',next.at(-1)!)}}).destroy)
  }
  if (id === 'top-menu') {
    const items=navMenuExample(str('layout'),str('listStyle'),{},t)
    const indicator=(['pill','underline','underline-reveal','none'] as const).find(v=>v===values.indicator)??'pill'
    const underlineOrigin=(['left','center','right'] as const).find(v=>v===values.underlineOrigin)??'center'
    const align=(['start','center','end'] as const).find(v=>v===values.align)??'start'
    const viewport=flag('viewport')
    // The demonstration uses action buttons to stay inside the current playground.
    const icons:Partial<Record<string,DemoGlyph>> = {
      inputs:'forms', buttons:'square', navigation:'layout-grid', colors:'palette',
      typography:'typography', github:'brand-github', docs:'book', 'dropdown-menu':'news',
    }
    const link=(item:{value:string;label:string;description?:string;disabled?:boolean;href?:string;closeOnSelect?:boolean;badge?:string;external?:boolean})=>`<button type="button" class="palm-ui-nav-entry" data-nav-value="${escape(item.value)}"${item.href?` data-nav-href="${escape(item.href)}"`:''}${item.closeOnSelect===false?' data-close-on-select="false"':''}${attr('disabled',!!item.disabled)}>${icons[item.value]?glyph(icons[item.value]!,18,'palm-ui-nav-entry__icon'):''}<span class="palm-ui-nav-entry__copy"><span class="palm-ui-nav-entry__title">${escape(item.label)}${item.badge?`<span class="palm-ui-nav-entry__badge">${escape(item.badge)}</span>`:''}</span>${item.description?`<span class="palm-ui-nav-entry__description">${escape(item.description)}</span>`:''}</span>${item.external?glyph('arrow-up-right',14,'palm-ui-nav-entry__external'):''}</button>`
    const markup=`<div class="nav-preview"><nav data-demo="nav" class="palm-ui-nav-menu palm-ui-nav-menu--${escape(str('size','md'))}" aria-label="${label}" data-align="${escape(str('align','start'))}" data-indicator="${indicator}" data-underline-origin="${underlineOrigin}"><div data-demo="bar" class="palm-ui-nav-menu__bar"><span class="palm-ui-nav-menu__brand"><a href="#home" data-demo="brand">${escape(str('brand'))}</a></span><div data-demo="desktop" data-native-nav-host><div data-demo="nav-content"><ul data-demo="track" class="palm-ui-nav-menu__list"><li data-demo="indicator" class="palm-ui-nav-menu__indicator" aria-hidden="true" hidden></li>${items.map((item,i)=>`<li><button data-demo="trigger-${i}" id="native-nav-trigger-${i}" type="button" class="palm-ui-nav-menu__trigger"${item.href?` data-nav-href="${escape(item.href)}"`:''}>${escape(item.label)}${item.panel?glyph('chevron-down',13):''}</button>${item.panel?`<div data-demo="panel-${i}" id="native-nav-panel-${i}" class="palm-ui-nav-popover"><div data-demo="content-${i}" class="palm-ui-nav-content"><div class="palm-ui-nav-panel" data-layout="${escape(item.panel.layout??'list')}"><div class="palm-ui-nav-panel__groups">${item.panel.groups.map(group=>`<section class="palm-ui-nav-group"><header><h3>${escape(group.label)}</h3></header><ul class="palm-ui-nav-list" data-style="${escape(group.listStyle??'plain')}">${group.items.flatMap(entry=>entry.kind==='heading'||entry.kind==='separator'?[]:[`<li>${link(entry)}</li>`]).join('')}</ul></section>`).join('')}</div>${item.panel.featured?`<aside class="palm-ui-nav-featured">${link(item.panel.featured)}</aside>`:''}</div></div></div>`:''}</li>`).join('')}</ul>${flag('showActions')?`<div class="palm-ui-nav-menu__actions"><button type="button" class="palm-ui-button palm-ui-button--secondary palm-ui-button--sm"><span class="palm-ui-button__content">${escape(str('action'))}</span></button></div>`:''}</div></div><button data-demo="toggle" type="button" class="palm-ui-nav-menu__toggle" aria-label="${escape(t('Открыть меню'))}" hidden>${glyph('menu-2',20,'native-nav-open-glyph')}${glyph('x',20,'native-nav-close-glyph')}</button></div><div data-demo="inline" id="native-nav-inline" class="palm-ui-nav-mobile-inline" hidden></div><dialog data-demo="drawer" id="native-nav-drawer" class="palm-ui-dialog palm-ui-dialog--drawer palm-ui-nav-mobile-drawer" data-side="right" aria-label="${escape(t('Меню навигации'))}"><section data-demo="drawer-panel" class="palm-ui-dialog__panel" tabindex="-1" style="--palm-drawer-size:100%"><header class="palm-ui-dialog__header"><h2 class="palm-ui-dialog__title">${escape(t('Меню навигации'))}</h2><button type="button" class="palm-ui-dialog__close" data-modal-close aria-label="${escape(t('Закрыть меню'))}">×</button></header><div data-demo="drawer-host" class="palm-ui-dialog__body"></div></section></dialog></nav><div class="nav-preview__body"><h2>${escape(t('Компоненты для Vue'))}</h2><p>${escape(t('Поля, навигация и диалоги с общими токенами Palm UI.'))}</p></div></div>`
    const keys=items.map((o,i)=>({value:o.value,index:i,panel:!!o.panel}))
    const options={indicator,underlineOrigin,align,value:str('value')||null,currentPath:str('currentPath'),scrollBehavior:'dismiss' as const,delayDuration:num('delayDuration',150),skipDelayDuration:num('skipDelayDuration',300),mobileBreakpoint:Math.max(0,num('mobileBreakpoint',600)),mobileMode:flag('modal')?'drawer' as const:'inline' as const,defaultMobileOpen:flag('defaultMobileOpen'),openLabel:t('Открыть меню'),closeLabel:t('Закрыть меню')}
    const setup=`const entries = ${json(keys)}.map(({value,index,panel}) => ({value,trigger:el('trigger-'+index),...(panel?{panel:el('panel-'+index),content:el('content-'+index)}:{})}))\nconst elements = {root:el('nav'),desktopHost:el('desktop'),content:el('nav-content'),toggle:el('toggle'),inlineHost:el('inline'),drawer:{dialog:el('drawer'),panel:el('drawer-panel'),host:el('drawer-host')}}\nconst binding = mountResponsiveNavMenu(elements,entries,{...${json(options)},track:el('track'),indicatorElement:el('indicator')${viewport?",anchor:el('bar')":''}})\n// binding.destroy() on unmount`
    return example('navigation',['mountResponsiveNavMenu'],markup,setup,(_,el)=>{
      const elements={root:el('nav'),desktopHost:el('desktop'),content:el('nav-content'),toggle:el<HTMLButtonElement>('toggle'),inlineHost:el('inline'),drawer:{dialog:el<HTMLDialogElement>('drawer'),panel:el('drawer-panel'),host:el('drawer-host')}}
      return mountResponsiveNavMenu(elements,keys.map(({value,index,panel})=>({value,trigger:el('trigger-'+index),...(panel?{panel:el('panel-'+index),content:el('content-'+index)}:{})})),{...options,track:el('track'),indicatorElement:el('indicator'),...(viewport?{anchor:el('bar')}:{}),onValueChange:value=>onUpdate('value',value)}).destroy
    },['@palmui/modal/styles.css'])
  }
  throw new Error('No native example: '+id)
}
