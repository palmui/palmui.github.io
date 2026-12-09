import { test, expect, type Page, type Locator } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
import { catalog } from '../src/data/catalog'
import { comparePixels } from './pixel-parity'

const foundations = new Set(['colors', 'typography'])
const preview = '.preview-example'
const popupSelectors = {
  'mention-input': '.palm-ui-mention-dropdown.active',
  'email-input': '.palm-ui-email-input__suggestions:visible',
  'phone-input': '.palm-ui-phone-input__country .palm-ui-selectbox-dropdown:visible',
  'tag-input': '.palm-ui-tag-input__popup:visible',
  'country-select': '.palm-ui-selectbox-dropdown:visible',
  'time-zone-select': '.palm-ui-selectbox-dropdown:visible',
  'search-input': '.palm-ui-search-input__dropdown:visible',
  notifications: '.notify.palm-ui-notification',
  overlays: 'dialog[open] .palm-ui-dialog__panel',
  drawer: 'dialog[open] .palm-ui-dialog__panel',
  'dropdown-menu': '[role="menu"]:visible',
  popover: '.palm-ui-popover__panel:visible',
  tooltip: '[role="tooltip"]:visible',
  select: '.palm-ui-selectbox-dropdown:visible',
} as const

async function load(page: Page, id: string, renderer: string) {
  const params = new URLSearchParams({ renderer })
  if (id === 'mention-input') params.set('debounceDelay', '0')
  if (id === 'notifications') params.set('duration', '0')
  if (id === 'tooltip') params.set('api', 'component')
  if (id === 'email-input') { params.set('variant', 'plain'); params.set('suggestDomains', 'true') }
  if (id === 'phone-input') params.set('variant', 'combined')
  if (id === 'time-zone-select') { params.set('detect', 'false'); params.set('date','2026-07-15') }
  if (id === 'search-input') params.set('simulateRequest','false')
  await page.goto('/?' + params + '#' + id, { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.sidebar-link[aria-current="location"]')).toHaveAttribute('href', '#' + id)
  const host = page.locator(preview)
  await expect(host).toBeVisible()
  await expect(host.locator('[data-renderer="vanilla"]'),id+' '+renderer+' renderer').toHaveCount(renderer==='vanilla'?1:0)
  if (renderer === 'vanilla') await expect(host.locator('[data-renderer="vanilla"] > *').first()).toBeVisible()
  else await expect(host.locator(':scope > *').first()).toBeVisible()
  await page.evaluate(async () => {
    await document.fonts.ready
    const images = [...document.querySelectorAll<HTMLImageElement>('.preview-example img')]
    for (const image of images) image.loading = 'eager'
    await Promise.race([Promise.allSettled(images.map(image => image.decode())), new Promise(resolve => setTimeout(resolve, 3000))])
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
  })
  return host
}

async function appearance(page: Page, theme: 'midnight' | 'paper', mobile: boolean) {
  await page.evaluate(({ theme, mobile }) => {
    document.documentElement.dataset.palmTheme = theme
    const root = document.querySelector<HTMLElement>('.gallery-root')!
    root.dataset.palmTheme = theme
    const viewport = document.querySelector<HTMLElement>('.playground-viewport')!
    viewport.dataset.viewport = mobile ? 'mobile' : 'desktop'
    viewport.dataset.palmDensity = mobile ? 'compact' : 'comfortable'
    viewport.dataset.palmRadius = mobile ? 'rounded' : 'soft'
    document.querySelector('.preview-example')!.classList.toggle('preview-example--card', mobile)
  }, { theme, mobile })
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
}

async function metrics(host: Locator) {
  return host.evaluate(root => {
    const rect = root.getBoundingClientRect()
    const visible = (el: Element) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'
    const tag = (el: Element) => el.tagName.toLowerCase() + (el.getAttribute('class') ? '.' + el.getAttribute('class')!.trim().replace(/\s+/g, '.') : '')
    const items = [...root.querySelectorAll<HTMLElement>('button,input:not([type=hidden]),textarea,select,a[href],[role=button],[role=radio],[role=slider],[role=tab],[role=checkbox]')].filter(el=>visible(el)&&!el.closest('[aria-hidden="true"], [inert], .palm-ui-sr-only'))
    const clipped: string[] = [], tiny: { element: string; width: number; height: number }[] = []
    const width = Math.max(document.documentElement.clientWidth, 1)
    for (const element of items) {
      const r = element.getBoundingClientRect()
      if (r.width < 24 || r.height < 24) tiny.push({ element: tag(element), width: r.width, height: r.height })
      if (r.left < -1 || r.right > width + 1) {
        let contained = false
        for (let parent = element.parentElement; parent && parent !== root; parent = parent.parentElement) {
          if (['auto', 'scroll', 'hidden', 'clip'].includes(getComputedStyle(parent).overflowX)) { contained = true; break }
        }
        if (!contained) clipped.push(tag(element))
      }
    }
    const overflows = [...root.querySelectorAll<HTMLElement>('*')].filter(element => {
      if (!(element instanceof HTMLElement) || !visible(element) || element.clientWidth < 2) return false
      if (element.scrollWidth - element.clientWidth <= 2 || getComputedStyle(element).overflowX !== 'visible') return false
      if (element.matches('input,textarea,select,script,style') || element.closest('[aria-hidden=true]')) return false
      return true
    }).slice(0, 40).map(element => ({ element: tag(element), excess: element.scrollWidth - element.clientWidth }))
    return { width: rect.width, height: rect.height, documentOverflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth), interactive: items.length, tiny, clipped, overflows }
  })
}

async function openPopup(page: Page, id: keyof typeof popupSelectors) {
  const host = page.locator(preview)
  if (id === 'mention-input') await host.locator('.palm-engine-editor').fill('@Al')
  else if (id === 'email-input') await host.locator('.palm-ui-email-input__text').fill('Case@g')
  else if (id === 'phone-input') await host.locator('.palm-ui-phone-input__country').getByRole('combobox').click()
  else if (id === 'tag-input') await host.locator('input.palm-ui-tag-input__draft').fill('Pin')
  else if (id === 'country-select' || id === 'time-zone-select') await host.getByRole('combobox').first().click()
  else if (id === 'search-input') await host.getByRole('searchbox').focus()
  else if (id === 'notifications') await host.getByTestId('show-notification').click()
  else if (id === 'tooltip') await host.getByRole('button').first().focus()
  else if (id === 'select') {
    const trigger = host.locator('.palm-ui-selectbox-trigger').first()
    await trigger.click()
  } else await host.getByRole('button').first().click()
  const popup = page.locator(popupSelectors[id]).first()
  await expect(popup).toBeVisible()
  return popup
}

for (const item of catalog) {
  test('catalog visual audit: ' + item.id, async ({ page, context }, info) => {
    test.setTimeout(90000)
    if (item.id.startsWith('video-')) await context.route('https://i.ytimg.com/**', route => route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270"><rect width="480" height="270" fill="#334155"/></svg>' }))
    const native = foundations.has(item.id) ? undefined : await context.newPage()
    const pages = native ? [{ page, renderer: 'vue' }, { page: native, renderer: 'vanilla' }] : [{ page, renderer: 'vue' }]
    const errors: string[] = []
    const result: unknown[] = []
    for (const entry of pages) entry.page.on('pageerror', error => errors.push(entry.renderer + ': ' + error.message))
    const isMobile = info.project.name === 'mobile' || info.project.name.endsWith('-narrow')
    try {
      await Promise.all(pages.map(async entry => {
        await entry.page.emulateMedia({ reducedMotion: 'reduce' })
        await load(entry.page, item.id, entry.renderer)
      }))
      for (const theme of ['midnight', 'paper'] as const) {
        const measured = await Promise.all(pages.map(async entry => {
          await appearance(entry.page, theme, isMobile)
          const host = entry.page.locator(preview)
          const geometry = await metrics(host)
          expect.soft(geometry.width, item.id + ' ' + entry.renderer + ' has visible content width').toBeGreaterThan(0)
          expect.soft(geometry.height, item.id + ' ' + entry.renderer + ' has visible content height').toBeGreaterThan(0)
          expect.soft(geometry.documentOverflow, item.id + ' ' + entry.renderer + ' document overflow').toBeLessThanOrEqual(1)
          const png = await host.screenshot({ path: info.outputPath('audit-' + theme + '-' + entry.renderer + '.png'), animations: 'disabled', caret: 'hide' })
          return { renderer: entry.renderer, geometry, png }
        }))
        const pixels = measured.length === 2 ? await comparePixels(page, measured[0]!.png, measured[1]!.png) : null
        result.push({ theme, state: 'default', renderers: measured.map(({ renderer, geometry }) => ({ renderer, geometry })), pixels })
      }
      if (Object.hasOwn(popupSelectors, item.id)) {
        const id = item.id as keyof typeof popupSelectors
        const measured = await Promise.all(pages.map(async entry => {
          const popup = await openPopup(entry.page, id)
          const box = await popup.boundingBox()
          const windowSize = entry.page.viewportSize()!
          expect.soft(box, item.id + ' opened geometry').not.toBeNull()
          if (box) {
            const label = item.id + ' ' + entry.renderer + ' opened popup'
            expect.soft(box.x,label+' left').toBeGreaterThanOrEqual(-1)
            expect.soft(box.y,label+' top').toBeGreaterThanOrEqual(-1)
            expect.soft(box.x+box.width,label+' right').toBeLessThanOrEqual(windowSize.width+1)
            expect.soft(box.y+box.height,label+' bottom').toBeLessThanOrEqual(windowSize.height+1)
          }
          const png = await popup.screenshot({ path: info.outputPath('audit-open-' + entry.renderer + '.png'), animations: 'disabled', caret: 'hide' })
          return { renderer: entry.renderer, box, windowSize, png }
        }))
        const pixels = measured.length === 2 ? await comparePixels(page, measured[0]!.png, measured[1]!.png) : null
        if (['select','phone-input','country-select','time-zone-select'].includes(id) && measured.length === 2) {
          expect.soft(Math.abs(measured[0]!.box!.width-measured[1]!.box!.width),id+' opened width parity').toBeLessThanOrEqual(1)
          expect.soft(Math.abs(measured[0]!.box!.height-measured[1]!.box!.height),id+' opened height parity').toBeLessThanOrEqual(1)
        }
        result.push({ theme: 'paper', state: 'opened', renderers: measured.map(({ renderer, box, windowSize }) => ({ renderer, box, windowSize })), pixels })
      }
      expect(errors).toEqual([])
    } finally {
      console.log('CATALOG_AUDIT ' + JSON.stringify({ id: item.id, project: info.project.name, result, errors }))
      await writeFile(info.outputPath('component-audit.json'), JSON.stringify({ id: item.id, project: info.project.name, result, errors }, null, 2))
      await native?.close()
    }
  })
}
