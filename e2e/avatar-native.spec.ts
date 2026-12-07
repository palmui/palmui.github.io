import { test, expect } from '@playwright/test'

for (const renderer of ['vue', 'vanilla']) {
  test('avatar falls back to initials when the photo fails in ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&name=Ada%20Lovelace&src=%2Fmissing-avatar-test.png#avatar')
    const avatar = page.locator('.preview-example').getByRole('img', {name: 'Ada Lovelace'})
    await expect(avatar.locator('.palm-ui-avatar__fallback')).toHaveText('AL')
    await expect(avatar.locator('img')).toHaveCount(0)
    await page.goto('/?renderer=' + renderer + '&name=Ada%20Lovelace&src=&fallback=XY#avatar')
    await expect(avatar.locator('.palm-ui-avatar__fallback')).toHaveText('XY')
  })
  test('avatar group exposes overflow and supports zero visible participants in ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&label=Team&max=2#avatar-group')
    const group = page.locator('.preview-example').getByRole('list', {name: 'Team'})
    await expect(group.getByRole('listitem')).toHaveCount(3)
    await expect(group.locator('.palm-ui-avatar-group__overflow')).toHaveText('+4')
    await expect(group.locator('.palm-ui-avatar-group__overflow')).toHaveAttribute('aria-label', /4/)
    await page.goto('/?renderer=' + renderer + '&label=Team&max=0#avatar-group')
    await expect(group.getByRole('listitem')).toHaveCount(1)
    await expect(group.locator('.palm-ui-avatar-group__overflow')).toHaveText('+6')
  })
}
