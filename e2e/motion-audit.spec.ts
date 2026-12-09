import { test, expect, type Page } from '@playwright/test'
import { writeFile } from 'node:fs/promises'

const scenarios = [
  { id: 'tabs', params: 'variant=pill', target: '.palm-ui-tab', nth: 1 },
  { id: 'accordion', params: 'variant=plus', target: '.palm-ui-disclosure__trigger', nth: 2 },
  { id: 'collapsible', params: 'open=true', target: '.palm-ui-disclosure__trigger', nth: 0 },
  { id: 'choice-chips', params: 'variant=soft', target: '.palm-ui-choice-chip', nth: 0 },
  { id: 'checkbox', params: 'variant=bounce', target: '.palm-ui-checkbox', nth: 0 },
  { id: 'switcher', params: '', target: '.palm-ui-switch', nth: 0 },
  { id: 'swap-panel', params: 'animate=true', target: '.palm-ui-swap-panel__action button', nth: 0 },
  { id: 'poll', params: 'animate=true', target: '.palm-ui-poll__vote', nth: 0 },
  { id: 'expanding-gallery', params: 'animate=true', target: '.palm-ui-expanding-gallery__panel', nth: 1 },
  { id: 'notification-bell', params: 'animate=true', target: '.palm-ui-notification-bell', nth: 0 },
  { id: 'comment-subscription-button', params: 'animate=true', target: '.palm-ui-comment-subscription', nth: 0 },
  { id: 'overlays', params: '', target: 'button', nth: 0 },
  { id: 'drawer', params: '', target: 'button', nth: 0 },
  { id: 'popover', params: '', target: 'button', nth: 0 },
  { id: 'dropdown-menu', params: '', target: 'button', nth: 0 },
  { id: 'notifications', params: 'duration=0', target: '[data-testid=show-notification]', nth: 0 },
] as const

// The four popup surfaces have a documented animated open/close contract.
const surfaces: Record<string, { eventTarget: string; visible: string }> = {
  overlays: { eventTarget: '.palm-ui-dialog__panel', visible: 'dialog[open] .palm-ui-dialog__panel' },
  drawer: { eventTarget: '.palm-ui-dialog__panel', visible: 'dialog[open] .palm-ui-dialog__panel' },
  popover: { eventTarget: '.palm-ui-popover__panel', visible: '.palm-ui-popover__panel:visible' },
  'dropdown-menu': { eventTarget: '.palm-ui-dropdown-menu', visible: '[role="menu"]:visible' },
}

async function observeSurfaceMotion(page: Page, selector: string) {
  // Install before input; sampling after a screenshot can miss a short
  // transition. Count only native animation/transition starts on the surface.
  await page.evaluate(selector => {
    const audit = window as Window & { __palmMotionStarts?: string[] }
    audit.__palmMotionStarts = []
    document.addEventListener('animationstart', event => {
      if (event.target instanceof Element && event.target.matches(selector)) {
        audit.__palmMotionStarts!.push(event.animationName)
      }
    }, true)
    document.addEventListener('transitionrun', event => {
      if (event.target instanceof Element && event.target.matches(selector) &&
          ['opacity', 'transform', 'clip-path'].includes(event.propertyName)) {
        audit.__palmMotionStarts!.push(event.propertyName)
      }
    }, true)
  }, selector)
}
async function takeMotionStarts(page: Page) {
  return page.evaluate(() => (window as Window & { __palmMotionStarts?: string[] }).__palmMotionStarts?.splice(0) ?? [])
}

// Event recording catches CSS motion that finishes between sampled frames.
// The public DOM event stream is used rather than replacing animation APIs.
async function observeScopedMotion(page: Page) {
  await page.evaluate(() => {
    const scope = '.preview-example, dialog, .notify__container, [role=menu], [role=tooltip], .palm-ui-popover__panel'
    const audit = window as Window & { __palmScopedMotion?: string[] }
    audit.__palmScopedMotion = []
    document.addEventListener('animationstart', event => {
      if (event.target instanceof Element && event.target.closest(scope))
        audit.__palmScopedMotion!.push('animation:' + event.animationName)
    }, true)
    document.addEventListener('transitionrun', event => {
      if (event.target instanceof Element && event.target.closest(scope))
        audit.__palmScopedMotion!.push('transition:' + event.propertyName)
    }, true)
  })
}
async function scopedMotionStarts(page: Page) {
  return page.evaluate(() => (window as Window & { __palmScopedMotion?: string[] }).__palmScopedMotion)
}

test('motion observer records completed CSS animations and transitions only inside the audited surface', async ({page}) => {
  await page.setContent('<style>@keyframes audit-inside { from { opacity: .4 } to { opacity: 1 } } @keyframes audit-outside { from { opacity: .4 } to { opacity: 1 } }</style><div class="preview-example"><div id="inside" style="opacity:1">inside</div><div id="transition" style="opacity:1">transition</div></div><div id="outside">outside</div>')
  await observeScopedMotion(page)
  await page.evaluate(async () => {
    const inside=document.getElementById('inside')!, outside=document.getElementById('outside')!, transition=document.getElementById('transition')!
    const finished=(node:Element,type:string)=>new Promise<void>(resolve=>node.addEventListener(type,()=>resolve(),{once:true}))
    const ends=[finished(inside,'animationend'),finished(outside,'animationend'),finished(transition,'transitionend')]
    transition.style.transition='opacity 20ms linear'
    getComputedStyle(transition).opacity
    inside.style.animation='audit-inside 1ms linear'
    outside.style.animation='audit-outside 1ms linear'
    transition.style.opacity='.5'
    await Promise.all(ends)
  })
  expect((await scopedMotionStarts(page))?.sort()).toEqual(['animation:audit-inside','transition:opacity'])
})

async function snapshot(page: Page) {
  return page.evaluate(() => {
    const scope = '.preview-example, dialog[open], .notify__container, [role=menu], [role=tooltip], .palm-ui-popover__panel'
    const root = document.querySelector('.preview-example')!
    const animations = document.getAnimations().flatMap(animation => {
      const effect = animation.effect
      const target = effect instanceof KeyframeEffect && effect.target instanceof Element ? effect.target : null
      if (!target?.closest(scope)) return []
      const computed = effect!.getComputedTiming()
      return [{ target: target.tagName + '.' + (target.getAttribute('class') ?? ''), name: animation instanceof CSSAnimation ? animation.animationName : animation instanceof CSSTransition ? animation.transitionProperty : 'web-animation', state: animation.playState, duration: Number.isFinite(computed.endTime) ? computed.endTime : null, opacity: getComputedStyle(target).opacity, transform: getComputedStyle(target).transform }]
    })
    const rect = root.getBoundingClientRect()
    return { time: performance.now(), width: rect.width, height: rect.height, overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth), animations }
  })
}

for (const scenario of scenarios) {
  test('motion audit: ' + scenario.id, async ({ page }, info) => {
    test.setTimeout(90000)
    const result: unknown[] = []
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    try {
      for (const renderer of ['vue', 'vanilla']) {
        for (const reducedMotion of ['no-preference', 'reduce'] as const) {
          await page.emulateMedia({ reducedMotion })
          await page.goto('/?renderer=' + renderer + '&' + scenario.params + '#' + scenario.id)
          const target = page.locator('.preview-example').locator(scenario.target).nth(scenario.nth)
          await expect(target).toBeVisible()
          await expect(page.locator('.preview-example [data-renderer="vanilla"]'),scenario.id+' '+renderer+' renderer').toHaveCount(renderer==='vanilla'?1:0)
          await target.scrollIntoViewIfNeeded()
          const before = await snapshot(page)
          const surface = surfaces[scenario.id]
          if (surface) await observeSurfaceMotion(page, surface.eventTarget)
          if (reducedMotion === 'reduce') await observeScopedMotion(page)
          // Sample real animation frames rather than fast-forwarding CSS transitions.
          await target.click()
          const frames = [await snapshot(page)]
          await page.screenshot({ path: info.outputPath('audit-motion-' + renderer + '-' + reducedMotion + '-start.png'), animations: 'allow', caret: 'hide' })
          for (const ms of [50, 100, 250, 500]) {
            await page.waitForTimeout(ms)
            frames.push(await snapshot(page))
          }
          for (const frame of frames) {
            expect.soft(frame.overflow, scenario.id + ' ' + renderer + ' animation viewport overflow').toBeLessThanOrEqual(1)
            expect.soft(Number.isFinite(frame.width) && Number.isFinite(frame.height)).toBe(true)
            if (reducedMotion === 'reduce') expect.soft(frame.animations, scenario.id + ' ' + renderer + ' reduced motion').toEqual([])
          }
          const openingStarts = surface ? await takeMotionStarts(page) : undefined
          if (surface) {
            await expect(page.locator(surface.visible).first()).toBeVisible()
            if (reducedMotion === 'reduce') expect.soft(openingStarts, scenario.id + ' reduced entry motion').toEqual([])
            else expect.soft(openingStarts!.length, scenario.id + ' must animate its entry').toBeGreaterThan(0)
          }
          const prefix = 'audit-motion-' + renderer + '-' + reducedMotion
          await page.screenshot({ path: info.outputPath(prefix + '.png'), animations: 'allow', caret: 'hide' })
          let exitFrames: Awaited<ReturnType<typeof snapshot>>[] | undefined
          let closingStarts: string[] | undefined
          if (surface) {
            await page.keyboard.press('Escape')
            exitFrames = [await snapshot(page)]
            await page.screenshot({path:info.outputPath(prefix+'-exit.png'),animations:'allow',caret:'hide'})
            await page.waitForTimeout(500)
            exitFrames.push(await snapshot(page))
            await expect(page.locator(surface.visible).first()).toBeHidden()
            closingStarts = await takeMotionStarts(page)
            if (reducedMotion === 'reduce') expect.soft(closingStarts, scenario.id + ' reduced closing motion').toEqual([])
            else expect.soft(closingStarts.length, scenario.id + ' must animate its exit').toBeGreaterThan(0)
            for(const frame of exitFrames){
              expect.soft(frame.overflow,scenario.id+' exit viewport overflow').toBeLessThanOrEqual(1)
              if(reducedMotion==='reduce')expect.soft(frame.animations,scenario.id+' reduced exit motion').toEqual([])
            }
          }
          const scopedStarts = reducedMotion === 'reduce' ? await scopedMotionStarts(page) : undefined
          if (reducedMotion === 'reduce') expect.soft(scopedStarts, scenario.id + ' ' + renderer + ' no transient CSS motion under reduced motion').toEqual([])
          result.push({ renderer, reducedMotion, before, frames, exitFrames, openingStarts, closingStarts, scopedStarts })
        }
      }
      expect(errors).toEqual([])
    } finally {
      console.log('MOTION_AUDIT ' + JSON.stringify({ id: scenario.id, project: info.project.name, result, errors }))
      await writeFile(info.outputPath('component-audit.json'), JSON.stringify({ id: scenario.id, project: info.project.name, result, errors }, null, 2))
    }
  })
}
