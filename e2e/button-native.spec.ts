import { test, expect } from '@playwright/test'

for (const renderer of ['vue', 'vanilla']) {
  for (const id of ['buttons', 'icon-buttons']) {
    test(id + ' has native activation and an accessible name in ' + renderer, async ({ page }) => {
      await page.goto('/?renderer=' + renderer + '&text=Execute&label=Execute#' + id)
      const button = page.locator('.preview-example').getByRole('button', { name: 'Execute', exact: true })
      await expect(button).toBeEnabled()
      await button.focus()
      await button.press('Enter')
      await expect(page.locator('.gallery-toast')).toBeVisible()
    })
    test(id + ' respects loading and disabled in ' + renderer, async ({ page }) => {
      await page.goto('/?renderer=' + renderer + '&loading=true#' + id)
      const button = page.locator('.preview-example').getByRole('button')
      await expect(button).toBeDisabled()
      await expect(button).toHaveAttribute('aria-busy', 'true')
      await expect(button.locator('.palm-ui-button__loader')).toBeVisible()
      await page.goto('/?renderer=' + renderer + '&disabled=true#' + id)
      await expect(button).toBeDisabled()
      await expect(button).not.toHaveAttribute('aria-busy', 'true')
    })
  }
  test('underline effect follows text variant in ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&variant=text&effect=underline-from-center#buttons')
    const button = page.locator('.preview-example').getByRole('button')
    await expect(button).toHaveAttribute('data-effect', 'underline-from-center')
    await expect(button.locator('.palm-ui-button__label')).toBeVisible()
    await page.goto('/?renderer=' + renderer + '&variant=primary&effect=underline-from-center#buttons')
    await expect(button).not.toHaveAttribute('data-effect', 'underline-from-center')
  })
}

for (const renderer of ['vue', 'vanilla']) {
  for (const effect of ['inset-to-outline', 'radial-fill', 'shadow-press', 'scale-fill', 'soft-shadow-lift', 'hard-shadow-lift', 'shadow-pulse', 'fill-center-x', 'fill-center-y', 'border-wipe-right']) {
    test(effect + ' is a public button effect in ' + renderer, async ({ page }) => {
      await page.goto('/?renderer=' + renderer + '&effect=' + effect + '#buttons')
      await expect(page.locator('.preview-example').getByRole('button')).toHaveAttribute('data-effect', effect)
    })
  }
}
