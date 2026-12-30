import { test, expect, type Page } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
import { comparePixels, type PixelParity } from './pixel-parity'

// Previous successful Chromium and Firefox/WebKit runs (48171499991,
// 48182784123) contain 476 comparisons per engine. All captured images
// have equal dimensions. Only these cases had nonzero pixel differences.
// These measured regression ceilings are characterization, not independent
// design approval. Do not increase them to make a failing test green.
const characterizedPixelDifferences: Record<string, Partial<Record<'chromium' | 'firefox' | 'webkit', number>>> = {
  'cookie-consent/settings-draft': { chromium: 0.011961421268666114, firefox: 0.013220518244315176, webkit: 0.011961421268666114 },
  'notification-bell/unread': { chromium: 0.029819995662546082, firefox: 0.03253090435914119, webkit: 0.029819995662546082 },
  'notification-bell/overflow-sm': { chromium: 0.036284470246734396, firefox: 0.039308176100628936, webkit: 0.036284470246734396 },
  'table/staff-table': { chromium: 0.00035450935904707883 },
  'tone-picker/all': { chromium: 0.7813988946064417 },
  'top-menu/desktop': { webkit: 0.004111842105263158 },
}

type Scenario = { id: string; name: string; selector: string; params?: Record<string, string>; width?: boolean; position?: boolean; tolerance?: number; opened?: 'consent' | 'tour-intro' | 'tour-anchor'; capture?: string }
const cases: Scenario[] = [
  { id:'password-input',name:'standard',selector:'.palm-ui-password-input .palm-ui-input, .palm-ui-password-input__toggle, .palm-ui-password-strength__bars',position:true },
  { id:'password-input',name:'underline-progress',selector:'.palm-ui-password-input .palm-ui-input, .palm-ui-password-strength__progress, .palm-ui-field-counter',params:{variant:'underline',showIcon:'false',strengthVariant:'progress',limitLength:'true',maxlength:'16',counter:'progress'},position:true },
  { id:'otp-input',name:'filled-idle',selector:'.palm-ui-otp-input__slot',params:{value:'1234',length:'6',status:'idle'},position:true },
  { id:'otp-input',name:'masked-success',selector:'.palm-ui-otp-input__slot',params:{value:'123456',mask:'true',status:'success'},position:true },
  { id:'otp-input',name:'error',selector:'.palm-ui-otp-input__slot',params:{value:'9876',length:'4',status:'error'},position:true },
  { id:'search-input',name:'empty',selector:'.palm-ui-search-input .palm-ui-input',position:true },
  { id:'search-input',name:'clear-text',selector:'.palm-ui-search-input .palm-ui-input, .palm-ui-search-input__clear',params:{value:'select',clearContent:'text'},position:true },
  { id:'cards',name:'avatar-primary',selector:'.playground-card, .palm-ui-avatar, .palm-ui-button, .palm-ui-badge',position:true },
  { id:'cards',name:'no-avatar-following',selector:'.playground-card, .palm-ui-button, .palm-ui-badge',params:{showAvatar:'false',following:'true'},position:true },
  { id:'video-embed',name:'youtube-cover',selector:'.palm-ui-video-embed, .palm-ui-video-embed__play',position:true },
  { id:'video-embed',name:'vimeo-square',selector:'.palm-ui-video-embed, .palm-ui-video-embed__play',params:{example:'vimeo',ratio:'1:1'},position:true },
  { id:'video-card',name:'default',selector:'.palm-ui-video-card, .palm-ui-video-card__title',position:true },
  { id:'video-card',name:'feature-horizontal',selector:'.palm-ui-video-card, .palm-ui-video-card__watch',params:{variant:'feature',layout:'horizontal'},position:true },
  { id:'video-playlist',name:'side',selector:'.palm-ui-video-playlist__row',position:true },
  { id:'video-playlist',name:'bottom',selector:'.palm-ui-video-playlist__row',params:{layout:'bottom'},position:true },
  { id:'fields',name:'text',selector:'.palm-ui-input',params:{leading:'none',trailing:'none'},position:true },
  { id:'fields',name:'underline',selector:'.palm-ui-input',params:{variant:'underline',leading:'none',trailing:'none'},position:true },
  { id:'input-group',name:'text-addon',selector:'.palm-ui-input-group--composed, .palm-ui-input',params:{start:'text',end:'text'},position:true },
  { id:'feedback',name:'badge-green',selector:'.palm-ui-badge',params:{control:'badge',tone:'green'},position:true },
  { id:'feedback',name:'alert-yellow',selector:'.palm-ui-alert',params:{control:'alert',tone:'yellow'},position:true },
  { id:'feedback',name:'alert-no-icon',selector:'.palm-ui-alert',params:{control:'alert',icon:'false'},position:true },
  { id:'avatar',name:'photo-circle',selector:'.palm-ui-avatar',position:true },
  { id:'avatar',name:'initials-rounded',selector:'.palm-ui-avatar',params:{src:'',shape:'rounded',tone:'green',size:'lg'},position:true },
  { id:'avatar-group',name:'stack-overflow',selector:'.palm-ui-avatar-group, .palm-ui-avatar',position:true },
  { id:'avatar-group',name:'row-sm',selector:'.palm-ui-avatar-group, .palm-ui-avatar',params:{layout:'row',size:'sm',max:'3'},position:true },
  { id:'breadcrumb',name:'basic-chevron',selector:'.palm-ui-breadcrumb-link, .palm-ui-breadcrumb-separator, .palm-ui-breadcrumb-page',position:true },
  { id:'breadcrumb',name:'collapsed-slash',selector:'.palm-ui-breadcrumb-link, .palm-ui-breadcrumb-separator, .palm-ui-breadcrumb-ellipsis',params:{variant:'collapsed',separator:'slash'},position:true },
  { id:'breadcrumb',name:'dropdown-dot',selector:'.palm-ui-breadcrumb-link, .palm-ui-breadcrumb-separator, .palm-ui-breadcrumb-disclosure',params:{variant:'dropdown',separator:'dot'},position:true },
  { id:'buttons',name:'primary-leading-trailing',selector:'.palm-ui-button, .palm-ui-button__content',params:{icon:'both',tone:'green'},position:true },
  { id:'buttons',name:'text-underline',selector:'.palm-ui-button, .palm-ui-button__label',params:{variant:'text',effect:'underline-from-center'},position:true },
  { id:'buttons',name:'full-width-loading',selector:'.palm-ui-button',params:{fullWidth:'true',loading:'true'},position:true },
  { id:'icon-buttons',name:'outline-sm',selector:'.palm-ui-button',params:{variant:'outline',size:'sm',icon:'search'},position:true },
  { id:'icon-buttons',name:'loading-lg',selector:'.palm-ui-button',params:{size:'lg',loading:'true'},position:true },
  { id:'numbers',name:'end',selector:'.palm-ui-number-field, .palm-ui-stepper-button',params:{steppers:'end',value:'2'},position:true },
  { id:'numbers',name:'split',selector:'.palm-ui-number-field, .palm-ui-stepper-button',params:{steppers:'split',value:'2'},position:true },
  { id:'numbers',name:'stacked',selector:'.palm-ui-number-field, .palm-ui-stepper-button',params:{steppers:'stacked',value:'2'},position:true },
  { id:'checkbox',name:'outline-checked',selector:'.palm-ui-checkbox, .palm-ui-checkbox__input',params:{variant:'outline'},position:true },
  { id:'checkbox',name:'bounce-unchecked',selector:'.palm-ui-checkbox, .palm-ui-checkbox__input',params:{variant:'bounce',value:'false'},position:true },
  { id:'switcher',name:'checked',selector:'.palm-ui-switch, .palm-ui-switch__input',position:true },
  { id:'radio',name:'group',selector:'.palm-ui-radio, .palm-ui-radio__indicator',position:true },
  { id:'date-picker',name:'editable-date',selector:'.palm-ui-date-picker__field .palm-ui-input',params:{format:'iso'},position:true },
  { id:'time-picker',name:'editable-time',selector:'.palm-ui-date-picker__field .palm-ui-input',position:true },
  { id:'period-picker',name:'editable-period',selector:'.palm-ui-date-picker__field .palm-ui-input',position:true },
  { id:'appointment-booking',name:'week',selector:'.palm-ui-appointment-booking__days button, .palm-ui-time-slot-picker__card, .palm-ui-appointment-booking__footer .palm-ui-button',position:true },
  { id:'date-picker',name:'inline-calendar',selector:'.sdp-calendar__day',params:{view:'calendar',inline:'true',value:'2026-11-12'},position:true },
  { id:'image-color-reveal',name:'posters',selector:'.palm-ui-image-color-reveal',params:{animate:'false'},position:true },
  { id:'expanding-gallery',name:'horizontal',selector:'.palm-ui-expanding-gallery__panel',params:{animate:'false'},position:true },
  { id:'expanding-gallery',name:'vertical',selector:'.palm-ui-expanding-gallery__panel',params:{animate:'false',orientation:'vertical',value:'regatta'},position:true },
  {"id":"progress","name":"buffered","selector":".palm-ui-progress, .palm-ui-progress__track","params":{"value":"42","buffer":"78"},"position":true},
  {"id":"progress","name":"segmented","selector":".palm-ui-progress, .palm-ui-progress__segment","params":{"variant":"segmented","segments":"8","value":"42"},"position":true},
  {"id":"progress","name":"ring","selector":".palm-ui-progress, .palm-ui-progress__value","params":{"variant":"ring","value":"75"},"position":true},
  {"id":"progress","name":"indeterminate","selector":".palm-ui-progress, .palm-ui-progress__track","params":{"indeterminate":"true"},"position":true},
  {"id":"spinner","name":"ring","selector":".palm-ui-spinner, .feedback-demo__spinner","params":{"variant":"ring","delay":"0","active":"true"},"position":true},
  {"id":"spinner","name":"sweeping-arc","selector":".palm-ui-spinner, .feedback-demo__spinner","params":{"variant":"sweeping-arc","delay":"0","active":"true"},"position":true},
  {"id":"spinner","name":"dots","selector":".palm-ui-spinner, .feedback-demo__spinner","params":{"variant":"dots","delay":"0","active":"true"},"position":true},
  {"id":"spinner","name":"bars","selector":".palm-ui-spinner, .feedback-demo__spinner","params":{"variant":"bars","delay":"0","active":"true"},"position":true},
  {"id":"spinner","name":"pulse","selector":".palm-ui-spinner, .feedback-demo__spinner","params":{"variant":"pulse","delay":"0","active":"true"},"position":true},
  {"id":"spinner","name":"orbit","selector":".palm-ui-spinner, .feedback-demo__spinner","params":{"variant":"orbit","delay":"0","active":"true"},"position":true},
  {"id":"spinner","name":"spokes","selector":".palm-ui-spinner, .feedback-demo__spinner","params":{"variant":"spokes","delay":"0","active":"true"},"position":true},
  { id:'profile-card',name:'verified',selector:'.palm-ui-profile-card, .palm-ui-profile-card .palm-ui-button' },
  { id:'color-picker',name:'filled',selector:'.palm-ui-color-picker__trigger' },
  { id:'time-slot-picker',name:'grid',selector:'.palm-ui-time-slot-picker__card' },
  { id:'cookie-consent',name:'settings-draft',selector:'.palm-ui-cookie-consent__settings[open] .palm-ui-dialog__panel, .palm-ui-cookie-consent__settings[open] .palm-ui-switch, .palm-ui-cookie-consent__settings[open] .palm-ui-dialog__footer .palm-ui-button',opened:'consent',capture:'.palm-ui-cookie-consent__settings[open] .palm-ui-dialog__panel',position:true },
  { id:'tour',name:'intro-bar',selector:'.palm-ui-tour[open] .palm-ui-tour__card, .palm-ui-tour[open] .palm-ui-tour__card .palm-ui-button, .palm-ui-tour[open] .palm-ui-progress',opened:'tour-intro',capture:'.palm-ui-tour[open] .palm-ui-tour__card',params:{progress:'bar'},position:true },
  { id:'tour',name:'anchored-dots',selector:'.palm-ui-tour[open] .palm-ui-tour__card, .palm-ui-tour[open] .palm-ui-tour__card .palm-ui-button, .palm-ui-tour[open] .palm-ui-tour__spotlight, .palm-ui-tour[open] .palm-ui-tour__dots',opened:'tour-anchor',capture:'.palm-ui-tour[open] .palm-ui-tour__card',params:{progress:'dots'},position:true },
  { id:'cookie-consent',name:'bar',selector:'.palm-ui-cookie-consent, .palm-ui-cookie-consent .palm-ui-button',position:true },
  { id:'cookie-consent',name:'card',selector:'.palm-ui-cookie-consent, .palm-ui-cookie-consent .palm-ui-button',params:{variant:'card'},position:true },
  { id:'tour',name:'launcher',selector:'.feedback-demo__route, .feedback-demo__route .palm-ui-button',position:true },
  { id:'link',name:'accent',selector:'.palm-ui-link',params:{preview:'false'},position:true },
  { id:'link',name:'neutral-external',selector:'.palm-ui-link',params:{variant:'neutral',external:'true',underline:'hover',underlineStyle:'dashed',preview:'true'},position:true },
  { id:'poll',name:'voting',selector:'.palm-ui-poll__row',params:{animate:'false'} },
  { id:'poll',name:'results',selector:'.palm-ui-poll__row',params:{showResults:'true',animate:'false'} },
  { id:'swap-panel',name:'initial',selector:'.palm-ui-swap-panel__action button, .palm-ui-currency-input__control',params:{animate:'false'},position:true },
  { id:'swap-panel',name:'swapped',selector:'.palm-ui-swap-panel__action button, .palm-ui-currency-input__control',params:{swapped:'true',animate:'false'},position:true },
  { id:'timeline',name:'tracking',selector:'.palm-ui-timeline__event, .palm-ui-timeline__marker' },
  { id:'timeline',name:'feed',selector:'.palm-ui-timeline__event, .palm-ui-timeline__marker',params:{variant:'feed'} },
  { id:'setup-checklist',name:'card',selector:'.palm-ui-setup-checklist__panel, .palm-ui-setup-checklist__trigger' },
  { id:'route-progress',name:'idle',selector:'.feedback-demo__route, .palm-ui-feedback-actions button',position:true },
  { id:'notification-bell',name:'unread',selector:'.palm-ui-notification-bell',params:{count:'3',animate:'false'},position:true },
  { id:'notification-bell',name:'overflow-sm',selector:'.palm-ui-notification-bell',params:{count:'120',size:'sm',animate:'false'},position:true },
  { id:'comment-subscription-button',name:'unsubscribed',selector:'.palm-ui-comment-subscription',params:{animate:'false'},position:true },
  { id:'comment-subscription-button',name:'subscribed',selector:'.palm-ui-comment-subscription',params:{value:'true',animate:'false'},position:true },
  { id:'data-filters',name:'conditions',selector:'.palm-ui-data-filters__chip-edit, .palm-ui-data-filters__remove, .palm-ui-data-filters__add',position:true,tolerance:1 },
  { id:'data-filters',name:'facets',selector:'.palm-ui-data-filters__chip-edit, .palm-ui-data-filters__remove, .palm-ui-data-filters__trigger',params:{variant:'fields'},position:true,tolerance:1 },
  { id:'table',name:'staff-table',selector:'.palm-ui-table',width:false },
  { id:'file-upload',name:'field',selector:'.palm-ui-file-upload__field' },
  { id:'file-dropzone',name:'dropzone',selector:'.palm-ui-file-upload__drop-button' },
  { id:'image-upload',name:'image-grid',selector:'.palm-ui-image-upload__add' },
  { id:'country-select',name:'country-flag',selector:'.palm-ui-selectbox-trigger',params:{prefix:'flag'} },
  { id:'time-zone-select',name:'offset',selector:'.palm-ui-selectbox-trigger',params:{prefix:'offset',date:'2026-07-15',detect:'false'} },
  { id:'tabs', name:'underline-sm', selector:'.palm-ui-tab',params:{variant:'underline',size:'sm'} },
  { id:'tabs', name:'pill-md', selector:'.palm-ui-tab',params:{variant:'pill',size:'md'} },
  { id:'tabs', name:'segmented-lg', selector:'.palm-ui-tab',params:{variant:'segmented',size:'lg'} },
  { id:'tabs', name:'segmented-flush', selector:'.palm-ui-tab',params:{variant:'segmented-flush',fullWidth:'true'} },
  { id:'tabs', name:'settings-content', selector:'.palm-ui-tab',params:{value:'settings'} },
  { id:'tabs', name:'history-content', selector:'.palm-ui-tab',params:{value:'history'} },
  { id:'pagination', name:'numbered', selector:'.palm-ui-pagination__arrow' },
  { id:'pagination', name:'compact', selector:'.palm-ui-pagination__arrow',params:{variant:'compact'} },
  { id:'tree-view', name:'search-field', selector:'.palm-ui-tree input[type="search"]' },
  { id:'tree-view', name:'static-check', selector:'.palm-ui-tree__row',width:false },
  { id:'tree-view', name:'virtual-single', selector:'.palm-ui-tree__row',params:{virtualized:'true',selectionMode:'single'},width:false },
  { id:'collapsible', name:'open', selector:'.palm-ui-disclosure__trigger',params:{open:'true'},width:false },
  { id:'accordion', name:'default', selector:'.palm-ui-disclosure__trigger',width:false },
  { id:'accordion', name:'divided', selector:'.palm-ui-disclosure__trigger',params:{variant:'divided'},width:false },
  { id:'accordion', name:'plus', selector:'.palm-ui-disclosure__trigger',params:{variant:'plus'},width:false },
  { id:'accordion', name:'circular', selector:'.palm-ui-disclosure__trigger',params:{variant:'circular'},width:false },
  { id:'choice-chips', name:'solid', selector:'.palm-ui-choice-chip' },
  { id:'choice-chips', name:'soft', selector:'.palm-ui-choice-chip',params:{variant:'soft'} },
  { id:'choice-chips', name:'outline', selector:'.palm-ui-choice-chip',params:{variant:'outline',mode:'single'} },
  { id:'category-picker',name:'long',selector:'.palm-ui-choice-chip' },
  { id:'rating-picker',name:'compact',selector:'.palm-ui-rating-picker__options .palm-ui-choice-chip',width:false },
  { id:'rating-picker',name:'nps',selector:'.palm-ui-rating-picker__options .palm-ui-choice-chip',params:{variant:'nps'},width:false },
  { id:'tone-picker',name:'all',selector:'.palm-ui-tone-picker__option' },
  { id:'slider',name:'elastic',selector:'.palm-ui-slider__surface',params:{variant:'elastic'},width:false },
  { id:'slider',name:'track-sm',selector:'.palm-ui-slider-track__knob',params:{variant:'track',size:'sm',range:'false'} },
  { id:'slider',name:'track-lg',selector:'.palm-ui-slider-track__knob',params:{variant:'track',size:'lg',range:'true'} },
  { id:'slider',name:'vertical-inverted',selector:'.palm-ui-slider-track__knob',params:{variant:'track',orientation:'vertical',inverted:'true'} },
  { id:'top-menu',name:'desktop',selector:'.palm-ui-nav-menu__trigger',params:{mobileBreakpoint:'0'},width:false },
  { id:'top-menu',name:'mobile',selector:'.palm-ui-nav-menu__toggle',params:{mobileBreakpoint:'10000'},width:false },
]
const profiles = [
  {theme:'midnight',density:'comfortable',radius:'soft',viewport:'desktop',surface:'page'},
  {theme:'graphite',density:'compact',radius:'sharp',viewport:'tablet',surface:'card'},
  {theme:'ember',density:'comfortable',radius:'smooth',viewport:'mobile',surface:'page'},
  {theme:'slate',density:'compact',radius:'rounded',viewport:'desktop',surface:'card'},
  {theme:'carbon',density:'compact',radius:'soft',viewport:'mobile',surface:'page'},
  {theme:'smoke',density:'comfortable',radius:'sharp',viewport:'tablet',surface:'card'},
  {theme:'porcelain',density:'compact',radius:'smooth',viewport:'desktop',surface:'page'},
  {theme:'paper',density:'comfortable',radius:'rounded',viewport:'mobile',surface:'card'},
] as const
const cssProperties=['font-family','font-size','font-weight','line-height','border-top-left-radius','border-top-right-radius','border-bottom-left-radius','border-bottom-right-radius','border-top-width','color','background-color'] as const
const preview='.preview-example'
async function settle(page:Page){
  await page.evaluate(async()=>{
    // A lazy image outside the viewport never starts decoding on its own.
    // Eager loading is a test-only preparation, not a component behavior change.
    const images=[...document.querySelectorAll<HTMLImageElement>('.preview-example img')]
    for(const image of images)image.loading='eager'
    const ready=Promise.all([document.fonts.ready,...images.map(image=>image.decode().catch(()=>{}))])
    let timer:number|undefined
    try{
      await Promise.race([ready,new Promise<never>((_,reject)=>{timer=window.setTimeout(()=>reject(new Error('Preview images or fonts did not settle: '+images.filter(image=>!image.complete).map(image=>image.currentSrc||image.src).join(', '))),10000)})])
    }finally{if(timer!==undefined)clearTimeout(timer)}
    await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
  })
}
async function setProfile(page:Page,profile:typeof profiles[number]){
  await page.evaluate(p=>{
    const gallery=document.querySelector<HTMLElement>('.gallery-root')!
    const viewport=document.querySelector<HTMLElement>('.playground-viewport')!
    gallery.dataset.palmTheme=p.theme
    viewport.dataset.palmDensity=p.density
    viewport.dataset.palmRadius=p.radius
    viewport.dataset.viewport=p.viewport
    document.querySelector('.preview-example')!.classList.toggle('preview-example--card',p.surface==='card')
    if(p.theme==='paper'||p.theme==='porcelain') gallery.style.colorScheme='light';else gallery.style.colorScheme='dark'
  },profile)
  // Compare equivalent resting states. The tour card can move after a
  // pointer click; a stationary pointer may hover a different footer action.
  await page.mouse.move(0,0)
  await settle(page)
}
async function measure(page:Page,selector:string){
  return page.locator(preview).evaluate((host,{selector,properties})=>{
    const controls=[...host.querySelectorAll<HTMLElement>(selector)].filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden')
    const rect=(el:Element)=>{const r=el.getBoundingClientRect();return {width:r.width,height:r.height,x:r.x,y:r.y}}
    const rootRect=rect(host)
    return {
      controls:controls.map(el=>{const style=getComputedStyle(el);return {rect:rect(el),style:Object.fromEntries(properties.map(p=>[p,style.getPropertyValue(p)])),text:el.textContent?.trim()??'',selected:el.getAttribute('aria-selected')??el.getAttribute('aria-checked')??el.getAttribute('aria-current')??null}}),
      preview:rootRect,
      tabScroll:host.querySelector<HTMLElement>('.palm-ui-tabs-scroll')?.scrollLeft??null,
      documentOverflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),
    }
  },{selector,properties:cssProperties})
}
async function openScenario(page:Page,scenario:Scenario){
  if(scenario.opened==='consent'){
    await page.locator(preview).getByRole('button',{name:'Настроить',exact:true}).click()
    const dialog=page.getByRole('dialog',{name:'Использование cookie'})
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('switch',{name:'Обязательные'})).toBeDisabled()
    await dialog.getByRole('switch',{name:'Аналитика'}).check()
    await expect(dialog.getByRole('switch',{name:'Аналитика'})).toBeChecked()
  }else if(scenario.opened){
    await page.locator(preview).getByRole('button',{name:'Начать тур',exact:true}).click()
    await expect(page.getByRole('dialog',{name:'Добро пожаловать'})).toBeVisible()
    if(scenario.opened==='tour-anchor'){
      await page.getByRole('dialog',{name:'Добро пожаловать'}).getByRole('button',{name:'Далее',exact:true}).click()
      await expect(page.getByRole('dialog',{name:'Поиск по проектам'}).locator('.palm-ui-tour__spotlight')).toBeVisible()
    }
  }
  await settle(page)
}
function params(s:Scenario,renderer:string){return new URLSearchParams({renderer,...s.params}).toString()}
for(const scenario of cases){
  test(`visual parity ${scenario.id} / ${scenario.name}`,async({page,context,browserName},testInfo)=>{
    test.setTimeout(120000)
    if(scenario.id.startsWith('video-')) await context.route('https://i.ytimg.com/**', route => route.fulfill({ contentType:'image/svg+xml', body:'<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270"><rect width="480" height="270" fill="#334155"/></svg>' }))
    const vanilla=await context.newPage()
    const rows:unknown[]=[]
    try{
      await Promise.all([page.goto('/?'+params(scenario,'vue')+'#'+scenario.id),vanilla.goto('/?'+params(scenario,'vanilla')+'#'+scenario.id)])
      await expect(page.locator(preview+' [data-renderer="vanilla"]'),scenario.id+' Vue renderer').toHaveCount(0)
      await expect(vanilla.locator(preview+' [data-renderer="vanilla"]'),scenario.id+' Vanilla renderer').toHaveCount(1)
      await Promise.all([page.emulateMedia({reducedMotion:'reduce'}),vanilla.emulateMedia({reducedMotion:'reduce'})])
      if(scenario.opened)await Promise.all([openScenario(page,scenario),openScenario(vanilla,scenario)])
      // All selectors are evaluated inside the preview; open dialogs are real top-layer surfaces.
      await expect(page.locator(preview).locator(scenario.selector).first()).toBeVisible()
      await expect(vanilla.locator(preview).locator(scenario.selector).first()).toBeVisible()
      // Include a small, deterministic paint sample in every profile, even when geometry matches.
      const allProfiles = scenario.id === 'icon-buttons' && scenario.name === 'outline-sm'
      for(const [index,profile] of profiles.entries()){
        await Promise.all([setProfile(page,profile),setProfile(vanilla,profile)])
        const [vue,native]=await Promise.all([measure(page,scenario.selector),measure(vanilla,scenario.selector)])
        const differences:string[]=[]
        if(!vue.controls.length||!native.controls.length) differences.push('missing visible control')
        if(vue.controls.length!==native.controls.length)differences.push(`control count: ${vue.controls.length} vs ${native.controls.length}`)
        for(let i=0;i<Math.min(vue.controls.length,native.controls.length);i++){
          const a=vue.controls[i]!,b=native.controls[i]!
          for(const property of cssProperties)if(a.style[property]!==b.style[property])differences.push(`control ${i} ${property}: ${a.style[property]} vs ${b.style[property]}`)
          if(Math.abs(a.rect.height-b.rect.height)>(scenario.tolerance??2))differences.push(`control ${i} height: ${a.rect.height} vs ${b.rect.height}`)
          if(scenario.width!==false&&Math.abs(a.rect.width-b.rect.width)>(scenario.tolerance??2))differences.push(`control ${i} width: ${a.rect.width} vs ${b.rect.width}`)
          if(scenario.position){
            const ax=a.rect.x-(scenario.opened?0:vue.preview.x), bx=b.rect.x-(scenario.opened?0:native.preview.x)
            const ay=a.rect.y-(scenario.opened?0:vue.preview.y), by=b.rect.y-(scenario.opened?0:native.preview.y)
            if(Math.abs(ax-bx)>(scenario.tolerance??2))differences.push(`control ${i} relative x: ${ax} vs ${bx}`)
            if(Math.abs(ay-by)>(scenario.tolerance??2))differences.push(`control ${i} relative y: ${ay} vs ${by}`)
          }
          if(a.selected!==b.selected)differences.push(`control ${i} selection: ${a.selected} vs ${b.selected}`)
        }
        if(scenario.id==='tabs'&&vue.tabScroll!==null&&native.tabScroll!==null&&Math.abs(vue.tabScroll-native.tabScroll)>1)differences.push(`tab viewport scrollLeft: ${vue.tabScroll} vs ${native.tabScroll}`)
        const result = {profile,vue,native,differences,pixels:null as PixelParity|null}
        rows.push(result)
        // A geometry/style difference is recorded rather than hidden behind a screenshot threshold.
        // Geometry/style parity is a separate gate; compare captured pixels below.
        expect.soft(vue.controls.length,`${scenario.id} ${profile.theme} Vue controls`).toBeGreaterThan(0)
        expect.soft(native.controls.length,`${scenario.id} ${profile.theme} Vanilla controls`).toBeGreaterThan(0)
        expect.soft(vue.documentOverflow,`${scenario.id} ${profile.theme} Vue document overflow`).toBeLessThanOrEqual(1)
        expect.soft(native.documentOverflow,`${scenario.id} ${profile.theme} native document overflow`).toBeLessThanOrEqual(1)
        expect.soft(differences,`${scenario.id}/${scenario.name} ${profile.theme} measured visual parity`).toEqual([])
        if(differences.length)console.log('PARITY_DIFF '+JSON.stringify({id:scenario.id,variant:scenario.name,project:testInfo.project.name,profile,differences}))
        if(allProfiles||index===0||index===profiles.length-1||differences.length&&index===1){
          const name=profile.theme+'-'+profile.viewport
          const [vuePng,nativePng] = await Promise.all([
            page.locator(scenario.capture??preview).screenshot({path:testInfo.outputPath(name+'-vue.png'),animations:'disabled',caret:'hide'}),
            vanilla.locator(scenario.capture??preview).screenshot({path:testInfo.outputPath(name+'-vanilla.png'),animations:'disabled',caret:'hide'}),
          ])
          result.pixels=await comparePixels(page,vuePng,nativePng)
          const limit=characterizedPixelDifferences[scenario.id+'/'+scenario.name]?.[browserName]??0
          const label=scenario.id+'/'+scenario.name+' '+profile.theme+' '+browserName
          expect.soft(result.pixels.comparable,label+' equal screenshot dimensions').toBe(true)
          expect.soft(result.pixels.mismatchPercent??Infinity,label+' pixel regression (%)').toBeLessThanOrEqual(limit)
          if (allProfiles && profile.theme === 'graphite') {
            // A paint-only regression on one renderer must fail the same pixel gate.
            const button = vanilla.locator(preview).locator(scenario.selector).first()
            const before = await button.boundingBox()
            const paint = await vanilla.addStyleTag({ content: preview + ' .palm-ui-button { box-shadow: inset 0 0 0 4px #f09 !important; }' })
            try {
              const changed = await vanilla.locator(preview).screenshot({ animations: 'disabled', caret: 'hide' })
              expect(await button.boundingBox()).toEqual(before)
              const control = await comparePixels(page, vuePng, changed)
              expect(control.comparable).toBe(true)
              expect(control.mismatchPercent).toBeGreaterThan(limit)
            } finally { await paint.evaluate(node => node.parentNode?.removeChild(node)) }
          }
          console.log('PARITY_PIXELS '+JSON.stringify({id:scenario.id,variant:scenario.name,project:testInfo.project.name,profile,...result.pixels}))
        }
      }
    }finally{
      await writeFile(testInfo.outputPath('parity.json'),JSON.stringify({scenario,project:testInfo.project.name,profiles:rows},null,2))
      await vanilla.close()
    }
  })
}
