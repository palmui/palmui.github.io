import { fileURLToPath } from 'node:url'
import { test, expect } from '@playwright/test'

// Two seconds of a generated gray frame, without an audio track.
const localVideo = fileURLToPath(new URL('./fixtures/audit-player.webm', import.meta.url))

test.beforeEach(async ({ context }) => {
  // Playback tests never depend on an external video provider or its thumbnails.
  await context.route('https://i.ytimg.com/**', route => route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270"><rect width="480" height="270" fill="#334155"/></svg>' }))
  await context.route('https://www.youtube-nocookie.com/**', route => route.fulfill({ contentType: 'text/html', body: '<html><body>Video fixture</body></html>' }))
})

for (const renderer of ['vue', 'vanilla']) {
  test('video embed creates the player only on activation in ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&showTitle=true#video-embed')
    const preview = page.locator('.preview-example')
    const play = preview.locator('.palm-ui-video-embed__play')
    await expect(play).toBeVisible()
    await expect(preview.locator('iframe, video')).toHaveCount(0)
    await play.focus()
    await play.press('Enter')
    await expect(preview.locator('iframe')).toHaveCount(1)
    await expect(preview.locator('iframe')).toHaveAttribute('src', /autoplay=1/)
    await page.goto('/?renderer=' + renderer + '#buttons')
    await expect(page.locator('.palm-ui-video-embed__player')).toHaveCount(0)
  })
  test('legacy video URLs select enhanced controls and load them after activation in ' + renderer, async ({ page }) => {
    const scripts: string[] = []
    page.on('request', request => { if (request.resourceType() === 'script') scripts.push(new URL(request.url()).pathname) })
    const source = '/audit-player.webm'
    await page.route('**' + source, route => route.fulfill({ path: localVideo, contentType: 'video/webm' }))
    await page.route('https://cdn.plyr.io/**', route => route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg"/>' }))
    const query = new URLSearchParams({ renderer, mode: 'plyr', example: 'file', src: source })
    await page.goto('/?' + query + '#video-embed')
    const preview = page.locator('.preview-example')
    const play = preview.locator('.palm-ui-video-embed__play')
    await expect(play).toBeVisible()
    await expect(page).toHaveURL(/mode=enhanced/)
    expect(scripts.some(path => /enhanced-player-/.test(path))).toBe(false)
    const video = preview.locator('video-player video')
    const [clip] = await Promise.all([
      page.waitForResponse('**' + source),
      play.press('Enter'),
      expect(video).toHaveAttribute('src', source),
    ])
    expect(clip.ok()).toBe(true)
    expect(scripts.some(path => /enhanced-player-/.test(path))).toBe(true)
    const toggle = page.locator('.sidebar-toggle')
    if (await toggle.getAttribute('aria-expanded') === 'false') await toggle.click()
    await page.locator('.gallery-sidebar').getByRole('link', { name: 'Button', exact: true }).click()
    await expect(page).toHaveURL(/#buttons$/)
    await expect(page.getByRole('heading', { name: 'Button', exact: true })).toBeVisible()
    await expect(page.locator('.palm-ui-video-embed__player')).toHaveCount(0)
  })
  test('controlled playlist selection updates the player and URL in ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&layout=bottom#video-playlist')
    const preview = page.locator('.preview-example')
    const initial = preview.locator('.palm-ui-video-playlist__row[aria-current="true"]')
    await expect(initial).toContainText('Spring')
    const next = preview.getByRole('button', { name: /Sintel/ })
    await next.focus()
    await next.press('Enter')
    await expect(next).toHaveAttribute('aria-current', 'true')
    await expect(preview.locator('.palm-ui-video-playlist__row[aria-current="true"]')).toHaveCount(1)
    await expect(next).toBeFocused()
    await expect(page).toHaveURL(/value=sintel/)
    await page.reload()
    await expect(next).toHaveAttribute('aria-current', 'true')
  })
  test('video card modal stops playback and restores opener focus in ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&variant=default&playback=dialog#video-card')
    const opener = page.locator('.preview-example .palm-ui-video-card__tile-icon')
    await opener.click()
    const dialog = page.getByRole('dialog', { name: 'Spring' })
    await expect(dialog).toBeVisible()
    await expect(dialog.locator('iframe')).toHaveCount(1)
    await dialog.getByRole('button', { name: /Закрыть видео|Close video/ }).click()
    await expect(dialog).not.toBeVisible()
    await expect(page.locator('.palm-ui-video-card__dialog iframe')).toHaveCount(0)
    await expect(opener).toBeFocused()
  })
}
