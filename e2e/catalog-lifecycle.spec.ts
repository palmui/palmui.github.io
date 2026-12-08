import { test, expect, type CDPSession, type Page } from '@playwright/test'
import { catalog } from '../src/data/catalog'

const foundations = new Set(['colors', 'typography'])
const targets = ['window', 'document', 'window.visualViewport'] as const
const watchedEvents = new Set(['pointerdown','pointerup','pointermove','pointercancel','keydown','keyup','focusin','focusout','resize','scroll','visibilitychange','popstate','hashchange','click','touchstart','touchend','wheel'])
async function listenerCounts(session: CDPSession) {
  const counts: Record<string, number> = {}
  for (const expression of targets) {
    const { result } = await session.send('Runtime.evaluate', { expression, objectGroup:'palmui-lifecycle' })
    if (!result.objectId) continue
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

async function route(page:Page,id:string,renderer:string) {
  await page.evaluate(({ id, renderer }) => {
    const url = new URL(location.href)
    url.search = id==='home' ? '' : new URLSearchParams({renderer}).toString()
    if (id==='notifications') url.searchParams.set('duration','0')
    if (id==='mention-input') url.searchParams.set('debounceDelay','0')
    if (id==='tooltip') url.searchParams.set('api','component')
    if (id==='search-input') url.searchParams.set('simulateRequest','false')
    url.hash=id
    history.pushState(null,'',url)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }, {id,renderer})
}
async function settle(page:Page) {
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
}
async function visit(page:Page,id:string,renderer:string) {
  await route(page,id,renderer)
  await expect(page.locator('.sidebar-link[aria-current="location"]'),id).toHaveAttribute('href','#'+id)
  const host=page.locator('.preview-example')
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
        const rows=[]
        for(const item of batch){
          await visit(page,item.id,renderer)
          const before=await listenerCounts(session)
          await visit(page,item.id,renderer)
          const after=await listenerCounts(session)
          rows.push({id:item.id,before,after})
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
 * Chromium counters. Warm up each route first, then track the same resource
 * set over repeated activation; do not treat a one-time cache as a leak. */
for(const renderer of ['vue','vanilla']){
 test('country and time-zone selector retained document diagnostics: '+renderer,async({page,context},info)=>{
   test.setTimeout(180000)
   await page.emulateMedia({reducedMotion:'reduce'})
   await page.goto('/')
   await expect(page.locator('.home-page')).toBeVisible()
   const session=await context.newCDPSession(page)
   async function sample(){
     await session.send('HeapProfiler.collectGarbage')
     const resources=await page.evaluate(()=>[...new Set(performance.getEntriesByType('resource').map(entry=>entry.name).filter(name=>/\.svg(?:\?|$)/i.test(name)))].sort())
     return {dom:await session.send('Memory.getDOMCounters'),heap:await session.send('Runtime.getHeapUsage'),listeners:await listenerCounts(session),svgResources:resources.length}
   }
   try{
     for(const id of ['country-select','time-zone-select']){
       await visit(page,id,renderer)
       await visit(page,id,renderer)
       const initial=await sample()
       const rounds=[]
       for(let i=0;i<6;i++){
         await visit(page,id,renderer)
         const current=await sample()
         expect.soft(current.listeners,id+' repeated teardown '+i).toEqual(initial.listeners)
         rounds.push(current)
       }
       console.log('SELECT_DOCUMENT_LIFETIME '+JSON.stringify({id,renderer,project:info.project.name,initial,rounds}))
     }
   }finally{await session.detach()}
 })
}
