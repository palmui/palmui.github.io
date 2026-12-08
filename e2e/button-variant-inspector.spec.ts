import { test, expect } from '@playwright/test'

for (const renderer of ['vue', 'vanilla']) {
  test('button inspector exposes the real primary variant independently of accent tone: ' + renderer, async ({ page }) => {
    for (const id of ['buttons', 'icon-buttons']) {
      await page.goto('/?renderer=' + renderer + '&variant=primary&effect=volt&tone=accent#' + id)
      const button = page.locator('.preview-example button.palm-ui-button')
      const tones = page.getByRole('radiogroup', { name: 'tone', exact: true })
      await expect(button).toHaveClass(/palm-ui-tone--accent/)
      await tones.getByRole('radio', { name: 'По умолчанию', exact: true }).click()
      await expect(button).toHaveClass(/palm-ui-button--primary/)
      await expect(button).not.toHaveClass(/palm-ui-button--tone/)
      await expect(button).toHaveAttribute('data-effect', 'volt')
      await expect.poll(() => new URL(page.url()).searchParams.get('tone')).toBe('')
      await page.reload()
      await expect(button).toHaveClass(/palm-ui-button--primary/)
      await expect(tones.getByRole('radio', { name: 'По умолчанию', exact: true })).toHaveAttribute('aria-checked', 'true')
      await page.getByRole('tab', { name: 'Код', exact: true }).click()
      const source = page.locator('.playground-code')
      await expect(source).toContainText(renderer === 'vue' ? 'variant="primary"' : 'palm-ui-button--primary')
      await expect(source).not.toContainText(renderer === 'vue' ? 'tone="accent"' : 'palm-ui-button--tone')
    }
  })
  test('button inspector recommends applicable effects without removing supported alternatives: ' + renderer, async ({ page }) => {
    for (const variant of ['primary','secondary','outline','ghost','danger','text']) {
      await page.goto('/?renderer=' + renderer + '&variant=' + variant + '&effect=underline-center#buttons')
      const button = page.locator('.preview-example button.palm-ui-button')
      const effect = page.getByRole('combobox', { name: 'effect', exact: true })
      await expect(page.locator('.prop-help').filter({ hasText: 'Для ' + variant })).toBeVisible()
      if (variant === 'text') await expect(button).toHaveAttribute('data-effect','underline-center')
      else await expect(button).not.toHaveAttribute('data-effect','underline-center')
      await effect.click()
      const underline = page.getByRole('option', { name: 'Подчёркивание из центра', exact: true })
      if (variant === 'text') await expect(underline).toBeVisible()
      else await expect(underline).toHaveCount(0)
      await expect(page.getByRole('option', { name: 'Подъём с жёсткой тенью', exact: true })).toBeVisible()
      await page.keyboard.press('Escape')
    }
  })
}
