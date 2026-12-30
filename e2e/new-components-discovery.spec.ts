import { test, expect } from '@playwright/test'

const integrations = [
  ['mention-input', 'MentionInput'],
  ['audio-player', 'AudioPlayer'],
  ['notifications', 'ToastNotifications'],
] as const

test('integrations remain discoverable through the normal component catalog', async ({ page }) => {
  await page.goto('/')
  const home = page.locator('.home-page')
  await expect(home.locator('.home-component-groups article')).toHaveCount(4)
  await expect(home.getByRole('heading', { name: 'Новые компоненты', exact: true })).toHaveCount(0)
  await home.locator('.home-discover > a').click()
  await expect(page.locator('.gallery-sidebar')).toBeAttached()
  for (const [id, title] of integrations) {
    const link = page.locator('.gallery-sidebar').locator('a[href$="#' + id + '"]')
    await expect(link).toHaveText(title)
    await expect(link).toHaveJSProperty('href', new URL('/#' + id, page.url()).href)
    if (await page.evaluate(() => matchMedia('(max-width: 900px)').matches)) {
      const toggle = page.locator('.sidebar-toggle')
      await expect(toggle).toHaveAttribute('aria-expanded', 'false')
      await toggle.click()
      await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    }
    await link.click()
    await expect(page.locator('.sidebar-link[aria-current="location"]')).toHaveAttribute('href', '#' + id)
    await expect(page.locator('.preview-example .palm-engine-demo')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth + 1))
  }
})

test('new integrations are directly discoverable in the API documentation', async ({ page }) => {
  await page.goto('/#docs')
  const api = page.locator('#docs-api')
  await expect(api).toBeVisible()
  for (const [id, title] of integrations) {
    await expect(api.getByRole('link', { name: title, exact: true })).toHaveAttribute('href', '#' + id)
    await expect(api.locator('a[href="/docs/components/' + id + '.md"]')).toHaveCount(1)
  }
})
