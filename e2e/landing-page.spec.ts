import { expect, test, type Locator } from '@playwright/test'
import { catalog } from '../src/data/catalog'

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
  await expect(home.locator('.home-catalog-size')).toHaveText('Позиций в каталоге: ' + catalog.length)
  await expect(home.locator('.home-actions a[href="#docs"]')).toBeVisible()
  await expect(home.locator('.home-actions a[href="https://github.com/palmui"]')).toBeVisible()
  await expect(home).not.toContainText('git clone')
  await expect(home.locator('.home-component-groups article')).toHaveCount(4)
  await expect(home.getByRole('heading', { name: 'Новые компоненты', exact: true })).toHaveCount(0)
  await page.evaluate(() => localStorage.setItem('palmui.gallery-preferences', JSON.stringify({ language: 'en', theme: 'midnight' })))
  await page.reload()
  await expect(home.locator('#home-title')).toHaveText('Components for interactive interfaces')
  await expect(home.locator('.home-catalog-size')).toHaveText('Catalog entries: ' + catalog.length)
  await expect(home.locator('.home-actions a[href="https://github.com/palmui"]')).toHaveText('Packages on GitHub')
  await expect(home.getByRole('heading', { name: 'New components', exact: true })).toHaveCount(0)
})

test('header pill follows adjacent links and clears on returning home', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile', 'Mouse hover regression')
  await page.goto('/')
  const header = page.locator('.gallery-header .header-links')
  const first = header.locator('[data-nav-trigger="colors"]')
  const second = header.locator('[data-nav-trigger="docs"]')
  const marker = header.locator('.palm-ui-nav-menu__indicator')
  await expect(marker).toBeHidden()
  await first.hover()
  await expect(marker).toBeVisible()
  await expect.poll(() => indicatorDistance(marker, first)).toBeLessThan(1.5)
  const a = await first.boundingBox(), b = await second.boundingBox()
  expect(a).not.toBeNull()
  expect(b).not.toBeNull()
  expect(Math.abs(a!.x + a!.width - b!.x)).toBeLessThanOrEqual(1)
  await page.mouse.move(b!.x + b!.width / 2, b!.y + b!.height / 2, { steps: 12 })
  await expect(marker).toBeVisible()
  await expect.poll(() => indicatorDistance(marker, second)).toBeLessThan(1.5)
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
