import { test, expect, type CDPSession, type Page } from '@playwright/test'
import { catalog } from '../src/data/catalog'

const foundations = new Set(['colors', 'typography'])
const targets = ['window', 'document', 'window.visualViewport'] as const
const watchedEvents = new Set(['pointerdown','pointerup','pointermove','pointercancel','keydown','keyup','focusin','focusout','resize','scroll','visibilitychange','popstate','hashchange','click','touchstart','touchend','wheel'])
async function listenerCounts(session: CDPSession) {
  const counts: Record<string, number> = {}
  for (const expression of targets) {
    const { result } = await session.send('Runtime.evaluate', { expression, objectGroup:'palmui-lifecycle' })
    if (!result.objectId) {
      if (expression==='window.visualViewport' && result.subtype==='null') continue
      throw new Error('CDP failed to resolve listener target: '+expression)
    }
    try {
      const { listeners } = await session.send('DOMDebugger.getEventListeners', { objectId:result.objectId })
      for (const listener of listeners) {
        if (!watchedEvents.has(listener.type)) continue
        const key = expression + ':' + listener.type + ':' + listener.useCapture
        counts[key] = (counts[key] ?? 0) + 1
      }
    } finally { await session.send('Runtime.releaseObjectGroup', { objectGroup:'palmui-lifecycle' }) }
  }
  return counts
}

// Prove the census can detect and release a known listener on each target.
async function assertListenerCensus(page:Page,session:CDPSession) {
  const baseline=await listenerCounts(session)
  const controls=await page.evaluate(()=>{
    const entries:[string,EventTarget,string,boolean][]=[
      ['window',window,'resize',false],
      ['document',document,'keydown',true],
    ]
    if(window.visualViewport)entries.push(['window.visualViewport',window.visualViewport,'scroll',false])
    const handler=()=>{}
    for(const [,target,type,capture] of entries)target.addEventListener(type,handler,capture)
    const audit=window as Window & {__palmListenerCensusCleanup?:()=>void}
    audit.__palmListenerCensusCleanup=()=>{
      for(const [,target,type,capture] of entries)target.removeEventListener(type,handler,capture)
      delete audit.__palmListenerCensusCleanup
    }
    return entries.map(([name,,type,capture])=>name+':'+type+':'+capture)
  })
  try{
    const expected={...baseline}
    for(const key of controls)expected[key]=(expected[key]??0)+1
    expect(await listenerCounts(session),'listener census positive control').toEqual(expected)
  }finally{
    await page.evaluate(()=>{
      const audit=window as Window & {__palmListenerCensusCleanup?:()=>void}
      audit.__palmListenerCensusCleanup?.()
    })
  }
  expect(await listenerCounts(session),'listener census cleanup control').toEqual(baseline)
}

async function route(page:Page,id:string,renderer:string,settings:Record<string,string>={}) {
  await page.evaluate(({ id, renderer, settings }) => {
    const url = new URL(location.href)
    url.search = id==='home' ? '' : new URLSearchParams({renderer}).toString()
    if (id==='notifications') url.searchParams.set('duration','0')
    if (id==='mention-input') url.searchParams.set('debounceDelay','0')
    if (id==='tooltip') url.searchParams.set('api','component')
    if (id==='search-input') url.searchParams.set('simulateRequest','false')
    if(id!=='home') for(const [key,value] of Object.entries(settings)) url.searchParams.set(key,value)
    url.hash=id
    history.pushState(null,'',url)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }, {id,renderer,settings})
}
async function settle(page:Page) {
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
}
async function visit(page:Page,id:string,renderer:string,settings:Record<string,string>={},beforeTeardown?:()=>Promise<void>) {
  await route(page,id,renderer,settings)
  await expect(page.locator('.sidebar-link[aria-current="location"]'),id).toHaveAttribute('href','#'+id)
  const host=page.locator('.preview-example')
  await expect(host.locator('[data-renderer="vanilla"]'),id+' '+renderer+' renderer').toHaveCount(renderer==='vanilla'&&!foundations.has(id)?1:0)
  const preview=renderer==='vanilla'&&!foundations.has(id) ? host.locator('[data-renderer="vanilla"] > *').first() : host.locator(':scope > *').first()
  await expect(preview,id+' mounted').toBeVisible()
  // Exercise active surfaces as well as default mounts. Leave them open;
  // route teardown, not Escape or an explicit close action, owns cleanup.
  if(id==='overlays'||id==='drawer'||id==='dropdown-menu'||id==='popover'){
    await host.getByRole('button').first().click()
    await expect(page.locator(id==='overlays'||id==='drawer'?'dialog[open]':id==='dropdown-menu'?'[role="menu"]:visible':'.palm-ui-popover__panel:visible').first()).toBeVisible()
  } else if(id==='select'||id==='country-select'||id==='time-zone-select'){
    await host.getByRole('combobox').first().click()
    await expect(page.locator('.palm-ui-selectbox-dropdown:visible').first()).toBeVisible()
  } else if(id==='tooltip'){
    await host.getByRole('button').first().focus()
    await expect(page.getByRole('tooltip').first()).toBeVisible()
  } else if(id==='mention-input'){
    await host.locator('.palm-engine-editor').fill('@Al')
    await expect(page.locator('.palm-ui-mention-dropdown.active')).toBeVisible()
  } else if(id==='notifications'){
    await host.getByTestId('show-notification').click()
    await expect(page.locator('.notify.palm-ui-notification')).toBeVisible()
  }
  await settle(page)
  await beforeTeardown?.()
  await route(page,'home',renderer)
  await expect(page.locator('.home-page')).toBeVisible()
  await expect(page.locator('.component-playground')).toHaveCount(0)
  await expect(page.locator('dialog[open], :popover-open, .palm-ui-mention-dropdown, .notify.palm-ui-notification, .audio-player, .palm-ui-video-embed__player')).toHaveCount(0)
  await settle(page)
}

for(const renderer of ['vue','vanilla']){
  const entries=catalog.filter(item=>renderer==='vue'||!foundations.has(item.id))
  for(let offset=0;offset<entries.length;offset+=12){
    const batch=entries.slice(offset,offset+12)
    test('catalog lifecycle '+renderer+': '+batch.map(item=>item.id).join(', '),async({page,context},info)=>{
      test.setTimeout(240000)
      const errors:string[]=[]
      page.on('pageerror',error=>errors.push(error.message))
      await page.emulateMedia({reducedMotion:'reduce'})
      await context.route('https://i.ytimg.com/**',r=>r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270"><rect width="480" height="270" fill="#334155"/></svg>'}))
      await page.goto('/')
      await expect(page.locator('.home-page')).toBeVisible()
      const session=await context.newCDPSession(page)
      try{
        await settle(page)
        await assertListenerCensus(page,session)
        const rows=[]
        for(const item of batch){
          // A baseline taken only after the first mount misses one-time leaks.
          // Compare both completed lifecycles against the untouched home state.
          const before=await listenerCounts(session)
          await visit(page,item.id,renderer)
          const first=await listenerCounts(session)
          await visit(page,item.id,renderer)
          const after=await listenerCounts(session)
          rows.push({id:item.id,before,first,after})
          expect.soft(first,item.id+' global listeners after first teardown').toEqual(before)
          expect.soft(after,item.id+' global listeners after repeated teardown').toEqual(before)
        }
        await session.send('HeapProfiler.collectGarbage')
        console.log('CATALOG_LIFECYCLE '+JSON.stringify({renderer,project:info.project.name,rows,dom:await session.send('Memory.getDOMCounters'),heap:await session.send('Runtime.getHeapUsage')}))
        expect(errors).toEqual([])
      }finally{await session.detach()}
    })
  }
}

/** Image resources (including SVG flags) may have their own Document in
 * Chromium counters. Run each control in a fresh page/context, warm its exact
 * resource set, then distinguish a persistent increase from a one-time cache. */
const locationCases: {id:string;name:string;settings:Record<string,string>;flags:boolean}[] = [
  {id:'country-select',name:'country with flags',settings:{showFlag:'true',prefix:'flag'},flags:true},
  {id:'country-select',name:'country without flags',settings:{showFlag:'false',prefix:'none'},flags:false},
  {id:'time-zone-select',name:'time zones',settings:{showTime:'true',date:''},flags:false},
]
for(const renderer of ['vue','vanilla']){
 for(const scenario of locationCases){
  test('location selector memory: '+scenario.name+' '+renderer,async({page,context},info)=>{
   test.setTimeout(180000)
   await page.emulateMedia({reducedMotion:'reduce'})
   await page.goto('/')
   await expect(page.locator('.home-page')).toBeVisible()
   await page.evaluate(()=>performance.setResourceTimingBufferSize(2048))
   const session=await context.newCDPSession(page)
   const imageUrls=new Set<string>()
   async function cycle(){
     await visit(page,scenario.id,renderer,scenario.settings,async()=>{
       const assets=await page.evaluate(async()=>{
         const popup=document.querySelector('.palm-ui-selectbox-dropdown:not([hidden])')
         const roots=[document.querySelector('.preview-example > *'),popup].filter((node):node is Element=>node!==null)
         const audit=window as Window & {__palmLocationRefs?:WeakRef<Element>[]}
         const refs=audit.__palmLocationRefs??=[]
         for(const root of roots) refs.push(new WeakRef(root))
         const images=[...new Set(roots.flatMap(root=>Array.from(root.querySelectorAll('img'))))]
         await Promise.all(images.map(async image=>{
           await image.decode()
           if(!image.complete||image.naturalWidth===0)throw new Error('Broken flag image: '+image.src.slice(0,120))
         }))
         return images.map(image=>image.currentSrc||image.src).filter(Boolean).sort()
       })
       if(scenario.flags){
         expect(assets.length,'positive SVG flag control').toBeGreaterThan(0)
         expect(assets.every(url=>/^https?:/.test(url)),'country flags remain separate image resources').toBe(true)
       }else expect(assets,'image-free control').toEqual([])
       assets.forEach(url=>imageUrls.add(url))
     })
   }
   async function sample(){
     await session.send('HeapProfiler.collectGarbage')
     await settle(page)
     await session.send('HeapProfiler.collectGarbage')
     const dom=await session.send('Memory.getDOMCounters')
     const heap=await session.send('Runtime.getHeapUsage')
     const resources=await page.evaluate(()=>[...new Set(performance.getEntriesByType('resource').map(entry=>entry.name).filter(name=>/\.svg(?:\?|$)/i.test(name)))].sort())
     const retained=await page.evaluate(()=>{
       const refs=(window as Window & {__palmLocationRefs?:WeakRef<Element>[]}).__palmLocationRefs??[]
       return refs.reduce((count,ref)=>count+(ref.deref()?.isConnected===false?1:0),0)
     })
     return {dom,heap,listeners:await listenerCounts(session),svgResources:resources,previewImages:[...imageUrls].sort(),detachedWrappers:retained}
   }
   try{
     await assertListenerCensus(page,session)
     const cold=await sample()
     await cycle()
     await cycle()
     const initial=await sample()
     const rounds=[]
     for(let i=0;i<6;i++){
       await cycle()
       const current=await sample()
       expect.soft(current.listeners,scenario.name+' repeated teardown '+i).toEqual(initial.listeners)
       expect.soft(current.previewImages,scenario.name+' warmed image set '+i).toEqual(initial.previewImages)
       rounds.push(current)
     }
     const evidence={id:scenario.id,control:scenario.name,renderer,project:info.project.name,cold,initial,rounds}
     console.log('SELECT_DOCUMENT_LIFETIME '+JSON.stringify(evidence))
     await info.attach('location-memory.json',{body:JSON.stringify(evidence,null,2),contentType:'application/json'})
     // A single late allocation is not sufficient: compare the full early
     // and late windows, rather than a single noisy heap or DOM reading.
     const early=[initial,...rounds.slice(0,2)]
     const late=rounds.slice(-3)
     const sameResources=rounds.every(row=>JSON.stringify(row.svgResources)===JSON.stringify(initial.svgResources))
     if(sameResources){
       expect.soft(Math.min(...late.map(row=>row.detachedWrappers)),scenario.name+' retained DOM wrappers after teardown').toBeLessThanOrEqual(Math.max(...early.map(row=>row.detachedWrappers)))
       expect.soft(Math.min(...late.map(row=>row.dom.nodes)),scenario.name+' persistent DOM node growth').toBeLessThanOrEqual(Math.max(...early.map(row=>row.dom.nodes)))
       expect.soft(Math.min(...late.map(row=>row.dom.jsEventListeners)),scenario.name+' persistent listener growth').toBeLessThanOrEqual(Math.max(...early.map(row=>row.dom.jsEventListeners)))
       expect.soft(Math.min(...late.map(row=>row.dom.documents)),
         scenario.name+' persistent Document growth after the SVG set stabilised')
         .toBeLessThanOrEqual(Math.max(...early.map(row=>row.dom.documents)))
     }else{
       console.log('SELECT_DOCUMENT_LIFETIME_INCONCLUSIVE '+scenario.name+': SVG resource set changed after warm-up')
       expect.soft(sameResources,scenario.name+' must reach a stable resource set before evaluating Document retention').toBe(true)
     }
   }finally{await session.detach()}
  })
 }
}
