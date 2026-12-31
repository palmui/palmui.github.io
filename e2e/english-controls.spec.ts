import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('palmui.gallery-preferences', JSON.stringify({ language: 'en' })))
})

test('English documentation names the component API section', async ({ page }) => {
  await page.goto('/#docs')
  await expect(page.locator('#docs-api').getByRole('heading', { level: 2 })).toHaveText('Component API')
})

for (const renderer of ['vue', 'vanilla']) {
  test('English mobile menu names its toggle, dialog and close button in ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&mobileBreakpoint=10000&modal=true#top-menu')
    const toggle = page.locator('.preview-example .palm-ui-nav-menu__toggle')
    await expect(toggle).toHaveAccessibleName('Open menu')
    await toggle.click()
    const dialog = page.getByRole('dialog', { name: 'Navigation menu' })
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: 'Close menu' }).click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(toggle).toHaveAccessibleName('Open menu')
  })

  for (const [id, label] of [['overlays', 'Close dialog'], ['drawer', 'Close panel']]) {
    test('English ' + id + ' provides a localized close action in ' + renderer, async ({ page }) => {
      await page.goto('/?renderer=' + renderer + '#' + id)
      await page.locator('.preview-example').getByRole('button').first().click()
      const dialog = page.getByRole('dialog')
      await expect(dialog).toBeVisible()
      const close = dialog.getByRole('button', { name: label, exact: true })
      await expect(close).toBeVisible()
      await close.click()
      await expect(dialog).toBeHidden()
    })
  }
}
