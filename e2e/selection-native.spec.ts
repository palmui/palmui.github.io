import { test, expect } from '@playwright/test'

for (const renderer of ['vue', 'vanilla']) {
  for (const variant of ['outline', 'bounce']) {
    test('checkbox ' + variant + ' uses native keyboard and persisted model in ' + renderer, async ({ page }) => {
      await page.goto('/?renderer=' + renderer + '&variant=' + variant + '&value=false#checkbox')
      const checkbox = page.locator('.preview-example').getByRole('checkbox')
      await expect(checkbox).not.toBeChecked()
      await checkbox.focus()
      await checkbox.press('Space')
      await expect(checkbox).toBeChecked()
      await checkbox.press('Space')
      await expect(checkbox).not.toBeChecked()
      await expect(page).toHaveURL(/value=false/)
      await page.reload()
      await expect(checkbox).not.toBeChecked()
    })
  }
  test('switch preserves semantics and persists changes in ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '#switcher')
    const control = page.locator('.preview-example').getByRole('switch')
    await expect(control).toBeChecked()
    await control.focus()
    await control.press('Space')
    await expect(control).not.toBeChecked()
    await expect(page).toHaveURL(/value=false/)
    await page.reload()
    await expect(control).not.toBeChecked()
  })
  test('radio group supports keyboard navigation in ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '#radio')
    const preview = page.locator('.preview-example')
    const first = preview.getByRole('radio', { name: 'Email' })
    const second = preview.getByRole('radio', { name: 'Push' })
    await expect(first).toBeChecked()
    await first.focus()
    await first.press('ArrowRight')
    await expect(second).toBeChecked()
    await expect(first).not.toBeChecked()
    await expect(page).toHaveURL(/value=push/)
    await page.reload()
    await expect(second).toBeChecked()
  })
  test('disabled selection controls cannot be changed in ' + renderer, async ({ page }) => {
    for (const [id, role] of [['checkbox', 'checkbox'], ['switcher', 'switch'], ['radio', 'radio']] as const) {
      await page.goto('/?renderer=' + renderer + '&disabled=true#' + id)
      const controls = page.locator('.preview-example').getByRole(role)
      for (const control of await controls.all()) await expect(control).toBeDisabled()
      await expect(controls.first()).toBeDisabled()
    }
  })
}
