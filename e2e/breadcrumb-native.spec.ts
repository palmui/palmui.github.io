import { test, expect } from '@playwright/test'

for (const renderer of ['vue', 'vanilla']) {
  test('breadcrumb semantic hierarchy in ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&label=Path&page=Current#breadcrumb')
    const nav = page.locator('.preview-example').getByRole('navigation', { name: 'Path' })
    await expect(nav.getByRole('link')).toHaveCount(2)
    await expect(nav.locator('[aria-current="page"]')).toHaveText('Current')
    await expect(nav.locator('.palm-ui-breadcrumb-separator[aria-hidden="true"]')).toHaveCount(2)
  })
  test('breadcrumb disclosure opens with keyboard and restores focus on Escape in ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&variant=dropdown#breadcrumb')
    const preview = page.locator('.preview-example')
    const toggle = preview.getByRole('button')
    const details = preview.locator('details')
    await toggle.focus()
    await toggle.press('Enter')
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(details.getByRole('link').first()).toBeVisible()
    await details.getByRole('link').first().focus()
    await page.keyboard.press('Escape')
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(toggle).toBeFocused()
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await page.locator('.preview-header h1').click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })
}
