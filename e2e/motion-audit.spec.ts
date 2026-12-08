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
          await target.scrollIntoViewIfNeeded()
          const before = await snapshot(page)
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
          const prefix = 'audit-motion-' + renderer + '-' + reducedMotion
          await page.screenshot({ path: info.outputPath(prefix + '.png'), animations: 'allow', caret: 'hide' })
          let exitFrames: Awaited<ReturnType<typeof snapshot>>[] | undefined
          if (['popover','dropdown-menu','overlays','drawer'].includes(scenario.id)) {
            await page.keyboard.press('Escape')
            exitFrames = [await snapshot(page)]
            await page.screenshot({path:info.outputPath(prefix+'-exit.png'),animations:'allow',caret:'hide'})
            await page.waitForTimeout(500)
            exitFrames.push(await snapshot(page))
            for(const frame of exitFrames){
              expect.soft(frame.overflow,scenario.id+' exit viewport overflow').toBeLessThanOrEqual(1)
              if(reducedMotion==='reduce')expect.soft(frame.animations,scenario.id+' reduced exit motion').toEqual([])
            }
          }
          result.push({ renderer, reducedMotion, before, frames, exitFrames })
        }
      }
      expect(errors).toEqual([])
    } finally {
      console.log('MOTION_AUDIT ' + JSON.stringify({ id: scenario.id, project: info.project.name, result, errors }))
      await writeFile(info.outputPath('component-audit.json'), JSON.stringify({ id: scenario.id, project: info.project.name, result, errors }, null, 2))
    }
  })
}
