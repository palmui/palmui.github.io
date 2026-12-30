import { test, expect, type Page } from '@playwright/test'

const toggle = (page: Page) => page.locator('.sidebar-toggle')
const current = (page: Page) => page.locator('.sidebar-link[aria-current="location"]')
const next = (page: Page) => page.locator('.preview-footer').getByRole('link', { name: 'IconButton' })
const example = (page: Page) => page.locator('.preview-example .palm-ui-button').first()

async function openSidebar(page: Page) {
  if (await toggle(page).getAttribute('aria-expanded') === 'false') await toggle(page).click()
  await expect(current(page)).toBeVisible()
}

async function expectDefaultIcon(page: Page) {
  await expect(page).toHaveURL('/#icon-buttons')
  await expect(page.getByRole('heading', { name: 'IconButton', exact: true })).toBeVisible()
  await expect(example(page)).toHaveClass(/palm-ui-button--ghost/)
}

for (const renderer of ['vue', 'vanilla']) {
  test('history restores different settings for the same component in ' + renderer, async ({ page }) => {
    await page.goto('/?text=First&renderer=' + renderer + '#buttons')
    await expect(example(page)).toHaveText('First')
    await page.evaluate(() => {
      const url = new URL(location.href)
      url.searchParams.set('text', 'Second')
      history.pushState(null, '', url)
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    await expect(example(page)).toHaveText('Second')
    await page.goBack()
    await expect(example(page)).toHaveText('First')
    await page.goForward()
    await expect(example(page)).toHaveText('Second')
  })

  test('current catalog link preserves the configured example and history in ' + renderer, async ({ page }) => {
    await page.goto('/?text=Audit%20custom&renderer=' + renderer + '#buttons')
    await expect(example(page)).toHaveText('Audit custom')
    const url = page.url()
    const history = await page.evaluate(() => window.history.length)
    await openSidebar(page)
    await current(page).click()
    await expect(page).toHaveURL(url)
    await expect(example(page)).toHaveText('Audit custom')
    expect(await page.evaluate(() => window.history.length)).toBe(history)
    await page.reload()
    await expect(example(page)).toHaveText('Audit custom')
    await expect(page.locator('.preview-example [data-renderer="vanilla"]')).toHaveCount(renderer === 'vanilla' ? 1 : 0)
    await openSidebar(page)
    await page.locator('.gallery-sidebar').getByRole('link', { name: 'IconButton' }).click()
    await expectDefaultIcon(page)
    await page.goBack()
    await expect(page).toHaveURL(url)
    await expect(example(page)).toHaveText('Audit custom')
    await page.goForward()
    await expectDefaultIcon(page)
  })

  test('a breakpoint change recovers only hidden catalog focus in ' + renderer, async ({ page }) => {
    const wide = { width: 1280, height: 800 }, narrow = { width: 390, height: 800 }
    await page.setViewportSize(wide)
    await page.goto('/?text=Audit%20custom&renderer=' + renderer + '#buttons')
    await expect(example(page)).toHaveText('Audit custom')
    const url = page.url()
    await current(page).focus()
    await page.setViewportSize(narrow)
    await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false')
    await expect(page.locator('.gallery-sidebar')).toHaveAttribute('inert')
    await expect(toggle(page)).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(current(page)).toBeFocused()
    await page.setViewportSize(wide)
    await expect(page.locator('.gallery-sidebar')).not.toHaveClass(/is-open/)
    await expect(current(page)).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.locator('.sidebar-link:focus')).toHaveText('IconButton')
    await example(page).focus()
    await page.setViewportSize(narrow)
    await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false')
    await expect(example(page)).toBeFocused()
    await expect(page).toHaveURL(url)
    await expect(example(page)).toHaveText('Audit custom')
  })
}

test('footer Enter hands focus to the next example and back to the previous one', async ({ page }) => {
  await page.goto('/?variant=secondary#buttons')
  await expect(example(page)).toHaveClass(/palm-ui-button--secondary/)
  await next(page).press('Enter')
  await expectDefaultIcon(page)
  await expect(page.locator('main')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.locator('.preview-breadcrumb a')).toBeFocused()
  await page.locator('.preview-footer').getByRole('link', { name: 'Button', exact: true }).press('Enter')
  await expect(page).toHaveURL('/#buttons')
  await expect(page.locator('main')).toBeFocused()
})

test('footer navigation preserves a caller focus handoff and a canceled click', async ({ page }) => {
  await page.goto('/?variant=secondary#buttons')
  await next(page).evaluate(link => link.addEventListener('click', event => event.preventDefault(), { once: true, capture: true }))
  await next(page).press('Enter')
  await expect(page).toHaveURL('/?variant=secondary#buttons')
  await next(page).evaluate(link => link.addEventListener('click', () => document.querySelector<HTMLElement>('.header-repository')!.focus(), { once: true }))
  await next(page).press('Enter')
  await expectDefaultIcon(page)
  await expect(page.locator('.header-repository')).toBeFocused()
})

test('modified links preserve the browser action and use the fresh destination', async ({ page }) => {
  await page.goto('/?variant=secondary#buttons')
  const link = next(page)
  await expect(link).toBeVisible()
  for (const modifier of ['Control', 'Meta', 'Shift', 'Alt'] as const) {
    // Observe at the window boundary, then keep the browser on the same page.
    await page.locator('body').evaluate(body => { delete body.dataset.linkAction })
    await page.evaluate(() => window.addEventListener('click', event => {
      document.body.dataset.linkAction = JSON.stringify([event.isTrusted, event.defaultPrevented])
      event.preventDefault()
    }, { once: true }))
    await link.click({ modifiers: [modifier] })
    await expect(page.locator('body')).toHaveAttribute('data-link-action', '[true,false]')
    await expect(page).toHaveURL('/?variant=secondary#buttons')
  }
  await link.click()
  await expectDefaultIcon(page)
})

test('real new tabs and ordinary clicks agree for catalog and footer', async ({ page, context, browserName, isMobile }) => {
  test.skip(browserName !== 'chromium' || isMobile, 'Desktop Chromium provides a native tab host for Ctrl and middle clicks')
  await page.goto('/?variant=secondary#buttons')
  const sidebar = page.locator('.gallery-sidebar').getByRole('link', { name: 'IconButton' })
  for (const link of [next(page), sidebar]) {
    for (const gesture of ['control', 'middle']) {
      const [tab] = await Promise.all([context.waitForEvent('page'), link.click(gesture === 'middle' ? { button: 'middle' } : { modifiers: ['ControlOrMeta'] })])
      try {
        await expectDefaultIcon(tab)
        await expect(page).toHaveURL('/?variant=secondary#buttons')
        await expect(example(page)).toHaveClass(/palm-ui-button--secondary/)
      } finally { await tab.close() }
    }
  }
  await sidebar.click()
  await expectDefaultIcon(page)
  await expect(current(page)).toBeFocused()
})

for (const language of ['ru', 'en']) {
  test('enlarged ' + language + ' header keeps every link and action reachable across breakpoints', async ({ page }) => {
    test.setTimeout(150000)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.addInitScript(lang => localStorage.setItem('palmui.gallery-preferences', JSON.stringify({ language: lang })), language)
    const header = page.locator('.gallery-header')
    for (const id of ['home', 'docs', 'buttons']) {
      await page.goto('/#' + id)
      await expect(page.locator('html')).toHaveAttribute('lang', language)
      await expect(header.locator('.wordmark')).toHaveCount(id === 'buttons' ? 0 : 1)
      await expect(header.locator('[data-nav-trigger]')).toHaveCount(2)
      if (id === 'buttons') await expect(example(page)).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      for (const size of [16, 32]) {
        await page.evaluate(px => { document.documentElement.style.fontSize = px + 'px' }, size)
        for (const width of [320, 390, 420, 421, 560, 561]) {
          await page.setViewportSize({ width, height: 844 })
          // A mobile viewport may still be reflowing after the resize.
          // Require a settled layout with every label and hit target intact.
          const checkHeader = () => expect.poll(() => header.evaluate((root, viewport) => {
            if (!matchMedia('(width: ' + viewport + 'px)').matches) return ['viewport']

            const bounds = root.getBoundingClientRect()
            const controls = [...root.querySelectorAll('a,button')]
            return controls.filter(control => {
              const box = control.getBoundingClientRect()
              if (controls.some(other => {
                if (other === control) return false
                const rect = other.getBoundingClientRect()
                return rect.left < box.right && box.left < rect.right && rect.top < box.bottom && box.top < rect.bottom
              })) return true
              if (box.left < 0 || box.right > viewport || box.top < bounds.top || box.bottom > bounds.bottom) return true
              if (control.matches('[data-nav-trigger]')) {
                const range = document.createRange()
                range.selectNodeContents(control)
                const text = range.getBoundingClientRect()
                if (text.left < 0 || text.right > viewport) return true
              }
              return [0.2, 0.5, 0.8].some(x => [0.2, 0.5, 0.8].some(y =>
                !control.contains(document.elementFromPoint(box.left + x * box.width, box.top + y * box.height))))
            }).map(el => el.getAttribute('aria-label') || el.textContent)
          }, width), { message: [id, size, width].join('/') }).toEqual([])
          await checkHeader()
          if (id === 'buttons' && language === 'ru' && width === 320) {
            const fallback = await page.addStyleTag({ content: '.gallery-header [data-nav-trigger] { font-family: "DejaVu Sans", sans-serif; }' })
            try { await checkHeader() } finally { await fallback.evaluate(node => node.parentNode?.removeChild(node)) }
          }
        }
      }
      await page.setViewportSize({ width: id === 'buttons' ? 320 : 561, height: 844 })
      await header.locator('[data-nav-trigger="colors"]').click()
      await expect(page).toHaveURL('/#colors')
    }
  })
}
