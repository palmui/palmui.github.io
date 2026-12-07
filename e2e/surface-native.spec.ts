import { test, expect } from '@playwright/test'

for (const renderer of ['vue', 'vanilla']) {
  test('badge uses a safe text label and decorative icon in ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&control=badge&tone=green&text=%3Csafe%3E&icon=true#feedback')
    const badge = page.locator('.preview-example .palm-ui-badge')
    await expect(badge).toHaveText('<safe>')
    await expect(badge).toHaveClass(/palm-ui-tone--green/)
    await expect(badge.locator('svg')).toHaveAttribute('aria-hidden', 'true')
    await expect(badge.locator('safe')).toHaveCount(0)
  })
  test('alert retains status semantics and supports an absent icon in ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&control=alert&tone=red&title=Notice&text=Changed&icon=false#feedback')
    const alert = page.locator('.preview-example').getByRole('status')
    await expect(alert.locator('strong')).toHaveText('Notice')
    await expect(alert.locator('p')).toHaveText('Changed')
    await expect(alert).toHaveClass(/palm-ui-tone--red/)
    await expect(alert.locator('svg')).toHaveCount(0)
  })
}
