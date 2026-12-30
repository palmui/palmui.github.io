import { test, expect } from '@playwright/test'
import { comparePixels } from './pixel-parity'

for (const [id, key, trigger] of [['buttons', 'text', 'Enter'], ['icon-buttons', 'label', 'Space']]) {
  test('reset moves keyboard focus to the selected inspector tab for ' + id, async ({ page }) => {
    await page.goto('/?' + key + '=Audit#' + id)
    const reset = page.locator('.inspector-actions button')
    const preview = page.locator('.preview-example .palm-ui-button')
    await expect(preview).toHaveAccessibleName('Audit')
    await reset.press(trigger)
    await expect(reset).toBeDisabled()
    await expect(page).toHaveURL('/#' + id)
    await expect(preview).not.toHaveAccessibleName('Audit')
    await expect(page.getByRole('tab', { selected: true })).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.locator('.playground-inspector :focus')).toBeVisible()
  })
}

test('reset preserves a synchronous focus handoff', async ({ page }) => {
  await page.goto('/?text=Audit#buttons')
  const reset = page.locator('.inspector-actions button')
  await reset.evaluate(el => el.addEventListener('click', () => document.querySelector<HTMLElement>('.header-repository')!.focus(), { once: true }))
  await reset.press('Enter')
  await expect(reset).toBeDisabled()
  await expect(page.locator('.header-repository')).toBeFocused()
})

for (const colorScheme of ['light', 'dark'] as const) {
  test('forced colors distinguish pressed preview actions in ' + colorScheme, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Chromium supports forced-colors emulation')
    await page.emulateMedia({ forcedColors: 'active', colorScheme, reducedMotion: 'reduce' })
    await page.goto('/#buttons')
    expect(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)).toBe(true)
    const tools = page.locator('.preview-tools')
    const desktop = tools.getByRole('button', { name: 'Десктопный предпросмотр' })
    const tablet = tools.getByRole('button', { name: 'Планшетный предпросмотр' })
    const card = tools.getByRole('button', { name: 'Фон карточки' })
    await desktop.focus()
    const pressed = await desktop.screenshot()
    await tablet.press('Space')
    await expect(tablet).toHaveAttribute('aria-pressed', 'true')
    await desktop.focus()
    await expect(desktop).toHaveAttribute('aria-pressed', 'false')
    const desktopDiff = await comparePixels(page, pressed, await desktop.screenshot())
    expect(desktopDiff.mismatchPercent).toBeGreaterThan(0)
    await card.focus()
    const plain = await card.screenshot()
    await page.keyboard.press('Space')
    await expect(card).toHaveAttribute('aria-pressed', 'true')
    await expect(card).toBeFocused()
    expect((await comparePixels(page, plain, await card.screenshot())).mismatchPercent).toBeGreaterThan(0)
  })
}

for (const [language, renderer] of [['ru', 'vue'], ['en', 'vanilla']]) {
  test('copy status follows the last clipboard result in ' + language, async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'Requires per-context clipboard grants and denial')
    await page.addInitScript(lang => localStorage.setItem('palmui.gallery-preferences', JSON.stringify({ language: lang })), language)
    await page.goto('/?renderer=' + renderer + '&text=Clipboard#buttons')
    await page.getByRole('tab', { name: language === 'ru' ? 'Код' : 'Code' }).click()
    const copy = page.locator('.playground-code-copy')
    const code = page.locator('.playground-code code')
    const status = page.locator('.gallery-toast[role=status]')
    await expect(code).toContainText('Clipboard')
    const denied = async () => {
      await context.clearPermissions()
      await context.grantPermissions([])
      await copy.press('Space')
      await expect(status).toContainText(language === 'ru' ? 'Не удалось скопировать' : 'Could not copy')
      await expect(copy.locator('.tabler-icon-copy')).toBeVisible()
      await expect(status.locator('.tabler-icon-circle-check')).toHaveCount(0)
      await expect(copy).toBeFocused()
    }
    const allowed = async () => {
      await context.grantPermissions(['clipboard-write', 'clipboard-read'])
      await copy.press('Enter')
      await expect(status).toContainText(language === 'ru' ? 'пример скопирован' : 'example copied')
      await expect(copy.locator('.tabler-icon-check')).toBeVisible()
      await expect(status.locator('.tabler-icon-circle-check')).toBeVisible()
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await code.textContent())
    }
    if (language === 'en') await denied()
    await allowed()
    await denied()
    await allowed()
  })
}
