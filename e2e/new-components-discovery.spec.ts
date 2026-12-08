import { test, expect } from '@playwright/test'

const integrations = [
  ['mention-input', 'MentionInput'],
  ['audio-player', 'AudioPlayer'],
  ['notifications', 'Notifications'],
] as const

test('new integrations are directly discoverable on the gallery home page', async ({ page }) => {
  for (const [id, title] of integrations) {
    await page.goto('/')
    const featured = page.locator('.home-component-group--featured')
    await expect(featured).toBeVisible()
    const link = featured.getByRole('link', { name: title, exact: true })
    await expect(link).toHaveAttribute('href', '#' + id)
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
