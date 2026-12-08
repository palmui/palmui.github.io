import { test, expect } from '@playwright/test'

for (const renderer of ['vue', 'vanilla']) {
  test('MentionJS selects a user and cleans up its portal: ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&debounceDelay=0#mention-input')
    const editor = page.locator('.preview-example .palm-engine-editor')
    await expect(editor).toBeVisible()
    await editor.fill('@Al')
    const option = page.locator('.palm-ui-mention-dropdown .mention-item').filter({ hasText: 'Alex Morgan' })
    await expect(option).toBeVisible()
    await option.click()
    await expect(editor).toHaveValue(/@Alex Morgan/)
    await expect(page.locator('.preview-example output')).toContainText('Alex Morgan')
    await page.evaluate(() => { location.hash = 'buttons' })
    await expect(page.locator('.palm-ui-mention-dropdown')).toHaveCount(0)
  })

  test('Audio plays a locally generated track and unmounts: ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '#audio-player')
    const player = page.locator('.preview-example .audio-player')
    await expect(player).toBeVisible()
    await expect(player).toContainText('Pulse study')
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.evaluate(() => {
      document.documentElement.dataset.palmTheme = 'paper'
      const root = document.querySelector<HTMLElement>('.gallery-root')
      if (root) root.dataset.palmTheme = 'paper'
    })
    await expect(player).toHaveCSS('color-scheme', 'light')
    const button = player.locator('.audio-player__button--primary')
    await expect(button).toBeEnabled()
    await button.click()
    await expect(button).toHaveAttribute('aria-label', 'Pause')
    await button.click()
    await expect(button).toHaveAttribute('aria-label', 'Play')
    await page.evaluate(() => { location.hash = 'buttons' })
    await expect(player).toHaveCount(0)
  })

  test('Notifys renders safe text, dismisses and cleans up: ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&duration=0&message=' + encodeURIComponent('<b>Saved</b>') + '#notifications')
    const show = page.getByTestId('show-notification')
    await show.click()
    const notification = page.locator('.notify.palm-ui-notification')
    await expect(notification).toBeVisible()
    await expect(notification).toContainText('<b>Saved</b>')
    const toastLayer = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--palm-layer-toast').trim())
    expect(toastLayer).not.toBe('')
    await expect(page.locator('.notify__container:has(> .palm-ui-notification)')).toHaveCSS('z-index', toastLayer)
    await expect(notification.locator('b')).toHaveCount(0)
    await notification.getByRole('button', { name: 'Close notification' }).click()
    await expect(notification).toHaveCount(0)
    await show.click()
    await expect(notification).toBeVisible()
    await page.evaluate(() => { location.hash = 'buttons' })
    await expect(notification).toHaveCount(0)
  })
}

for (const renderer of ['vue', 'vanilla']) {
  test('Audio presentation changes retain the active track and playback: ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&layout=playlist&timeline=waveform#audio-player')
    const player = page.locator('.preview-example .audio-player')
    const play = player.locator('.audio-player__button--primary')
    await expect(play).toBeEnabled()
    await play.click()
    await expect(play).toHaveAttribute('aria-label', 'Pause')
    const inspector = page.getByRole('region', { name: 'Параметры компонента' })
    await inspector.getByRole('combobox', { name: 'timeline', exact: true }).click()
    await inspector.getByRole('option').last().click()
    await expect.poll(() => new URL(page.url()).searchParams.get('timeline')).toBe('progress')
    await expect(play).toHaveAttribute('aria-label', 'Pause')
    await expect(player).toContainText('Pulse study')
    await inspector.getByRole('combobox', { name: 'layout', exact: true }).click()
    await inspector.getByRole('option').first().click()
    await expect(player).toHaveClass(/audio-player--compact/)
    await expect(play).toHaveAttribute('aria-label', 'Pause')
    await expect(player).toContainText('Pulse study')
    await play.click()
    await expect(play).toHaveAttribute('aria-label', 'Play')
    await page.evaluate(() => { location.hash = 'buttons' })
    await expect(player).toHaveCount(0)
  })
}
