import { expect, test, type Locator } from '@playwright/test'

async function indicatorDistance(marker: Locator, trigger: Locator) {
  const [a, b] = await Promise.all([marker.boundingBox(), trigger.boundingBox()])
  if (!a || !b) return Number.POSITIVE_INFINITY
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y), Math.abs(a.width - b.width), Math.abs(a.height - b.height))
}

test('home introduces the public package architecture in both languages', async ({ page }) => {
  await page.goto('/')
  const home = page.locator('.home-page')
  await expect(home.locator('#home-title')).toHaveText('Компоненты для живых интерфейсов')
  await expect(home.locator('.home-intro')).toContainText('Vanilla JavaScript')
  await expect(home.locator('.home-intro a')).toHaveCount(0)
  await expect(home.locator('.home-intro')).not.toContainText('Позиций в каталоге')
  await expect(home.locator('.home-discover a[href="#colors"]')).toBeVisible()
  await expect(home).not.toContainText('git clone')
  await expect(home.locator('.home-component-groups article')).toHaveCount(4)
  await expect(home.getByRole('heading', { name: 'Новые компоненты', exact: true })).toHaveCount(0)
  await page.evaluate(() => localStorage.setItem('palmui.gallery-preferences', JSON.stringify({ language: 'en', theme: 'midnight' })))
  await page.reload()
  await expect(home.locator('#home-title')).toHaveText('Components for interactive interfaces')
  await expect(home.locator('.home-intro a')).toHaveCount(0)
  await expect(home.locator('.home-intro')).not.toContainText('Catalog entries')
  await expect(home.getByRole('heading', { name: 'New components', exact: true })).toHaveCount(0)
})

test('header pill follows adjacent links and clears on returning home', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile', 'Mouse hover regression')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const header = page.locator('.gallery-header .header-links')
  const first = header.locator('[data-nav-trigger="colors"]')
  const second = header.locator('[data-nav-trigger="docs"]')
  const marker = header.locator('.palm-ui-nav-menu__indicator')
  await expect(marker).toBeHidden()
  await first.hover()
  await expect(marker).toBeVisible()
  await expect.poll(() => indicatorDistance(marker, first)).toBeLessThan(1.5)
  expect(await marker.evaluate(el => getComputedStyle(el).backgroundColor)).not.toBe(await page.locator('.gallery-header').evaluate(el => getComputedStyle(el).backgroundColor))
  await marker.evaluate(el => {
    el.addEventListener('transitionrun', event => {
      if ((event as TransitionEvent).propertyName === 'transform') {
        el.setAttribute('data-test-slides', String(Number(el.getAttribute('data-test-slides') ?? 0) + 1))
      }
    })
  })
  const a = await first.boundingBox(), b = await second.boundingBox()
  expect(a).not.toBeNull()
  expect(b).not.toBeNull()
  expect(Math.abs(a!.x + a!.width - b!.x)).toBeLessThanOrEqual(1)
  await page.mouse.move(b!.x + b!.width / 2, b!.y + b!.height / 2, { steps: 12 })
  await expect(marker).toBeVisible()
  await expect(marker).toHaveAttribute('data-test-slides', '1')
  await expect.poll(() => indicatorDistance(marker, second)).toBeLessThan(1.5)
  await page.mouse.move(a!.x + a!.width / 2, a!.y + a!.height / 2, { steps: 12 })
  await expect(marker).toHaveAttribute('data-test-slides', '2')
  await expect.poll(() => indicatorDistance(marker, first)).toBeLessThan(1.5)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(marker).toHaveCSS('transition-duration', '0s')
  await second.click()
  await expect(page.locator('.docs-page')).toBeVisible()
  await expect(second).toHaveAttribute('aria-current', 'page')
  await page.locator('.gallery-header .wordmark').click()
  await expect(page.locator('.home-page')).toBeVisible()
  await page.mouse.move(10, 200)
  await expect(header.locator('[data-nav-trigger][aria-current]')).toHaveCount(0)
  await expect(marker).toBeHidden()
})

test('home fills desktop viewport without phantom scroll and retains real overflow', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile', 'Desktop viewport regression')
  await page.goto('/')
  await expect(page.locator('.home-footer')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  for (const [width, height] of [[1440, 1000], [1440, 768], [1366, 768], [1280, 720], [1024, 768], [1920, 1080]]) {
    await page.setViewportSize({ width, height })
    await expect.poll(() => page.evaluate(() => {
      const root = document.documentElement
      const footer = document.querySelector('.home-footer')!.getBoundingClientRect()
      return Math.max(root.scrollHeight - root.clientHeight, root.scrollWidth - root.clientWidth, footer.bottom - root.clientHeight)
    }), { message: 'Unexpected home overflow at ' + width + '×' + height }).toBeLessThanOrEqual(1)
  }
  await page.setViewportSize({ width: 1280, height: 360 })
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight - document.documentElement.clientHeight)).toBeGreaterThan(0)
  await page.locator('.home-footer').scrollIntoViewIfNeeded()
  await expect(page.locator('.home-footer')).toBeInViewport()
})

test('narrow home scrolls only when content needs it and keeps links reachable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 })
  await page.goto('/')
  await expect(page.locator('.home-page')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1)
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight - document.documentElement.clientHeight)).toBeGreaterThan(0)
  await page.locator('.home-footer').scrollIntoViewIfNeeded()
  await expect(page.locator('.home-footer')).toBeInViewport()
})

test('header links work on desktop and mobile, including history navigation', async ({ page }) => {
  await page.goto('/')
  const header = page.locator('.gallery-header .header-links')
  await header.locator('[data-nav-trigger="colors"]').click()
  await expect(page.locator('.sidebar-link[aria-current="location"]')).toHaveAttribute('href', '#colors')
  await expect(header.locator('[data-nav-trigger="colors"]')).toHaveAttribute('aria-current', 'page')
  await header.locator('[data-nav-trigger="docs"]').click()
  await expect(page.locator('.docs-page')).toBeVisible()
  await expect(header.locator('[data-nav-trigger="docs"]')).toHaveAttribute('aria-current', 'page')
  await page.goBack()
  await expect(header.locator('[data-nav-trigger="colors"]')).toHaveAttribute('aria-current', 'page')
  await page.goBack()
  await expect(page.locator('.home-page')).toBeVisible()
  await expect(header.locator('[data-nav-trigger][aria-current]')).toHaveCount(0)
  await page.goForward()
  await expect(page.locator('.sidebar-link[aria-current="location"]')).toHaveAttribute('href', '#colors')
})

test('documentation loads on demand and deep links remain below the sticky header', async ({ page }) => {
  const scripts: string[] = []
  page.on('request', request => { if (request.resourceType() === 'script') scripts.push(new URL(request.url()).pathname) })
  await page.goto('/')
  await expect(page.locator('.home-page')).toBeVisible()
  expect(scripts.some(path => /DocumentationPage-/.test(path))).toBe(false)
  await page.goto('/#docs-api')
  const heading = page.locator('#docs-api h2')
  await expect(heading).toBeInViewport()
  await expect.poll(() => page.evaluate(() => {
    const header = document.querySelector('.gallery-header')!.getBoundingClientRect()
    const heading = document.querySelector('#docs-api h2')!.getBoundingClientRect()
    return Math.max(0, header.bottom - heading.top)
  })).toBeLessThanOrEqual(1)
  await page.evaluate(() => { location.hash = 'docs-theme' })
  await expect(page.locator('#docs-theme h2')).toBeInViewport()
  await expect.poll(() => page.evaluate(() => document.querySelector('#docs-theme h2')!.getBoundingClientRect().top)).toBeGreaterThanOrEqual(0)
})
