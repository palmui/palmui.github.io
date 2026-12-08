import { test, expect, type Locator, type Page } from '@playwright/test'
import { buttonEffects, iconButtonEffects } from '@palmui/vue-primitives'
import { writeFile } from 'node:fs/promises'
import { comparePixels } from './pixel-parity'

const cases = [
  ...buttonEffects.map(effect => ({ id: 'buttons', effect })),
  ...iconButtonEffects.map(effect => ({ id: 'icon-buttons', effect })),
] as const
const moving = new Set(['shadow-grow','hard-shadow','brutalist','shadow-slide'])
const sizes = ['sm','md','lg'] as const
const variants = ['primary','secondary','outline','ghost','danger'] as const

async function frame(button: Locator, fraction?: number) {
  return button.evaluate((element, fraction) => {
    const label = element.querySelector('.palm-ui-button__label')
    const flush = () => {
      getComputedStyle(element).backgroundColor
      getComputedStyle(element,'::before').clipPath
      getComputedStyle(element,'::after').opacity
      if (label) getComputedStyle(label,'::after').transform
    }
    flush()
    const animations = element.getAnimations({subtree:true}).filter(animation=>Number.isFinite(animation.effect?.getComputedTiming().endTime))
    const names = animations.map(animation=>animation instanceof CSSTransition?animation.transitionProperty:animation instanceof CSSAnimation?animation.animationName:'web-animation').sort()
    if (typeof fraction === 'number') {
      for (const animation of animations) {
        const duration = animation.effect?.getComputedTiming().endTime
        if (typeof duration !== 'number' || !Number.isFinite(duration)) continue
        animation.pause()
        animation.currentTime = duration * fraction
      }
      flush()
    }
    const pick = (target: Element, pseudo?: string) => {
      const css = getComputedStyle(target,pseudo)
      return [css.backgroundColor,css.color,css.borderTopColor,css.boxShadow,css.transform,css.clipPath,css.opacity,css.scale,css.content,css.display,css.animationName,css.transitionDuration]
    }
    const css = getComputedStyle(element), rect = element.getBoundingClientRect()
    return {
      visual: { body:pick(element),before:pick(element,'::before'),after:pick(element,'::after'),label:label?pick(label,'::after'):null },
      animations:names, progress:css.getPropertyValue('--palm-ui-effect-progress').trim(),
      focus:css.outlineStyle==='solid'&&parseFloat(css.outlineWidth)>=2,
      width:rect.width,height:rect.height,x:rect.x,y:rect.y,
      overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,
    }
  },fraction)
}

async function settle(button: Locator) {
  await button.evaluate(element=>{
    getComputedStyle(element).backgroundColor
    getComputedStyle(element,'::before').opacity
    getComputedStyle(element,'::after').opacity
    for(const animation of element.getAnimations({subtree:true})){
      if(Number.isFinite(animation.effect?.getComputedTiming().endTime))animation.finish()
    }
  })
}
async function theme(page:Page,name:string) {
  await page.evaluate(name=>{
    document.documentElement.dataset.palmTheme=name
    const root=document.querySelector<HTMLElement>('.gallery-root')
    if(root)root.dataset.palmTheme=name
  },name)
}

function comparable(state:Awaited<ReturnType<typeof frame>>) {
  return {visual:state.visual,progress:state.progress,focus:state.focus}
}

for(const [index,entry] of cases.entries()){
  test('button hover parity: '+entry.id+' '+entry.effect, async({page},info)=>{
    const themeName=index%2===0?'midnight':'paper'
    const mobile=info.project.name==='mobile'
    const variant=entry.effect.startsWith('underline-')?'text':entry.effect==='none'?'primary':variants[index%variants.length]!
    const params=new URLSearchParams({effect:entry.effect,variant,tone:'green',size:sizes[index%sizes.length]!,icon:entry.id==='buttons'?'both':'plus',text:'Continue',label:'Continue'})
    const results:Record<string,{rest:Awaited<ReturnType<typeof frame>>,middle?:Awaited<ReturnType<typeof frame>>,end?:Awaited<ReturnType<typeof frame>>,exit?:Awaited<ReturnType<typeof frame>>,focus:Awaited<ReturnType<typeof frame>>,reduced:Awaited<ReturnType<typeof frame>>}>={}
    const images:Record<string,Record<string,Buffer>>={}
    for(const renderer of ['vue','vanilla']){
      await page.emulateMedia({reducedMotion:'no-preference'})
      params.set('renderer',renderer)
      await page.goto('/?'+params+'#'+entry.id,{waitUntil:'domcontentloaded'})
      const button=page.locator('.preview-example button.palm-ui-button')
      await expect(button).toBeVisible()
      if(entry.effect==='none')await expect(button).not.toHaveAttribute('data-effect',/.+/)
      else await expect(button).toHaveAttribute('data-effect',entry.effect)
      await theme(page,themeName)
      await page.mouse.move(1,1)
      await button.scrollIntoViewIfNeeded()
      await button.evaluate(el=>(el as HTMLElement).blur())
      await page.evaluate(()=>document.fonts.ready)
      await settle(button)
      const rest=await frame(button)
      const imageSet:Record<string,Buffer>={}
      images[renderer]=imageSet
      // Fixed clip includes the shadow/ring and does not follow a translated button.
      const viewport=page.viewportSize()!
      const x=Math.max(0,Math.floor(rest.x-28)),y=Math.max(0,Math.floor(rest.y-28))
      const clip={x,y,width:Math.min(viewport.width-x,Math.ceil(rest.width+56)),height:Math.min(viewport.height-y,Math.ceil(rest.height+56))}
      const capture=async(name:string)=>{
        imageSet[name]=await page.screenshot({clip,animations:'allow',caret:'hide',path:info.outputPath('audit-hover-'+renderer+'-'+name+'.png')})
      }
      let middle:Awaited<ReturnType<typeof frame>>|undefined,end:typeof middle,exit:typeof middle
      if(!mobile){
        expect(await page.evaluate(()=>matchMedia('(hover: hover)').matches)).toBe(true)
        await capture('rest')
        // Pause only the real CSS transitions/animations started by a mouse event.
        await page.mouse.move(rest.x+rest.width/2,rest.y+rest.height/2)
        const start=await frame(button,.05)
        expect(start.animations.length,entry.effect+' actual motion').toBeGreaterThan(0)
        await capture('entry')
        middle=await frame(button,.35)
        await capture('middle')
        await settle(button)
        end=await frame(button)
        await capture('hover')
        if(entry.effect!=='none')expect(end.progress).toBe('1')
        if(moving.has(entry.effect)){
          const point={x:rest.x+rest.width-1,y:rest.y+rest.height/2}
          expect(await button.evaluate((el,p)=>document.elementFromPoint(p.x,p.y)?.closest('button')===el,point)).toBe(true)
        }
        await page.mouse.move(1,1)
        await frame(button,.35)
        await capture('exit-middle')
        await settle(button)
        exit=await frame(button)
        expect(comparable(exit),renderer+' hover restores resting CSS').toEqual(comparable(rest))
      }else{
        expect(await page.evaluate(()=>matchMedia('(hover: hover)').matches)).toBe(false)
        await page.touchscreen.tap(rest.x+rest.width/2,rest.y+rest.height/2)
        await expect(page.locator('.gallery-toast')).toBeVisible()
        await button.evaluate(el=>(el as HTMLElement).blur())
        await settle(button)
        if(entry.effect!=='none')expect((await frame(button)).progress).toBe('0')
      }
      await page.keyboard.press('Tab')
      await button.focus()
      const focus=await frame(button,.35)
      expect(focus.focus,renderer+' keyboard focus visible').toBe(true)
      if(entry.effect!=='none')expect(focus.progress).toBe('1')
      await settle(button)
      await button.evaluate(el=>(el as HTMLElement).blur())
      await page.mouse.move(1,1)
      await page.emulateMedia({reducedMotion:'reduce'})
      if(!mobile)await button.hover()
      else {await page.keyboard.press('Tab');await button.focus()}
      const reduced=await frame(button)
      expect(reduced.animations,renderer+' reduced-motion').toEqual([])
      if(entry.effect!=='none')expect(reduced.progress).toBe('1')
      if(moving.has(entry.effect))expect(reduced.visual.body[4]).toBe('matrix(1, 0, 0, 1, 0, 0)')
      for(const state of [rest,middle,end,exit,focus,reduced]){
        if(!state)continue
        expect(state.overflow,renderer+' viewport overflow').toBeLessThanOrEqual(1)
        expect(Math.abs(state.width-rest.width)).toBeLessThanOrEqual(1)
        expect(Math.abs(state.height-rest.height)).toBeLessThanOrEqual(1)
      }
      results[renderer]={rest,focus,reduced,...(middle?{middle}:{}),...(end?{end}:{}),...(exit?{exit}:{})}
    }
    const vue=results.vue!,native=results.vanilla!
    for(const phase of ['rest','middle','end','exit','focus','reduced'] as const){
      const a=vue[phase],b=native[phase]
      if(!a||!b)continue
      expect(comparable(b),entry.effect+' '+phase+' CSS parity').toEqual(comparable(a))
      expect(Math.abs(a.width-b.width),phase+' width').toBeLessThanOrEqual(1)
      expect(Math.abs(a.height-b.height),phase+' height').toBeLessThanOrEqual(1)
      expect(Math.abs((a.x-vue.rest.x)-(b.x-native.rest.x)),phase+' x translation').toBeLessThanOrEqual(1)
      expect(Math.abs((a.y-vue.rest.y)-(b.y-native.rest.y)),phase+' y translation').toBeLessThanOrEqual(1)
    }
    const pixels=[]
    for(const [phase,buffer] of Object.entries(images.vue!)){
      const other=images.vanilla![phase]
      if(other)pixels.push({phase,...await comparePixels(page,buffer,other)})
    }
    const report={id:entry.id,effect:entry.effect,theme:themeName,variant,project:info.project.name,results,pixels}
    console.log('BUTTON_HOVER_AUDIT '+JSON.stringify({id:entry.id,effect:entry.effect,theme:themeName,project:info.project.name,pixels}))
    await writeFile(info.outputPath('component-audit.json'),JSON.stringify(report,null,2))
  })
}
