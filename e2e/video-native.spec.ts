import { test, expect, type Page } from '@playwright/test'

const preview = '.preview-example'
const poster = '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><rect width="320" height="180" fill="#627183"/></svg>'

test.beforeEach(async ({ page }) => {
  await page.route('https://i.ytimg.com/**', route => route.fulfill({ contentType: 'image/svg+xml', body: poster }))
  await page.route('**/video-test-poster.svg', route => route.fulfill({ contentType: 'image/svg+xml', body: poster }))
  await page.route('**/video-test.mp4', route => route.fulfill({ status: 404, body: '' }))
})

function url(id: string, renderer: 'vue' | 'vanilla', params: Record<string, string> = {}) {
  return '/?' + new URLSearchParams({ renderer, ...params }) + '#' + id
}

test('native video embed starts on activation and exposes standalone code', async ({ page }) => {
  await page.goto(url('video-embed', 'vanilla', { src: '/video-test.mp4', poster: '/video-test-poster.svg', provider: 'file', mode: 'native', title: 'Preview' }))
  const root = page.locator(preview + ' [data-renderer="vanilla"]')
  await expect(root.locator('video')).toHaveCount(0)
  await root.locator('.palm-ui-video-embed__play').press('Enter')
  await expect(root.locator('video')).toHaveAttribute('src', '/video-test.mp4')
  await page.getByRole('tab', { name: 'Код', exact: true }).click()
  await expect(page.locator('.playground-code')).toContainText('mountVideoEmbed')
  await expect(page.locator('.playground-code')).not.toContainText('@palmui/vue-')
})

test('native playlist adopts selection without replacing the keyed row', async ({ page }) => {
  await page.goto(url('video-playlist', 'vanilla', { layout: 'bottom', value: 'spring' }))
  const root = page.locator(preview + ' [data-renderer="vanilla"]')
  const row = root.locator('.palm-ui-video-playlist__row').filter({ hasText: 'Sintel' })
  await row.evaluate(element => element.setAttribute('data-test-identity', 'stable'))
  await row.press('Enter')
  await expect(row).toHaveAttribute('aria-current', 'true')
  await expect(row).toHaveAttribute('data-test-identity', 'stable')
  await expect.poll(() => new URL(page.url()).searchParams.get('value')).toBe('sintel')
  await expect(root.locator('video, iframe')).toHaveCount(0)
  await page.getByRole('tab', { name: 'Код', exact: true }).click()
  await expect(page.locator('.playground-code')).toContainText('mountVideoPlaylist')
})

for (const renderer of ['vue', 'vanilla'] as const) {
  test(renderer + ' video card modal owns a single player', async ({ page }) => {
    await page.goto(url('video-card', renderer, { src: '/video-test.mp4', thumbnail: '/video-test-poster.svg', provider: 'file', mode: 'native', title: 'Preview', variant: 'feature', playback: 'dialog' }))
    const card = page.locator(preview + ' .palm-ui-video-card')
    await card.locator('.palm-ui-video-card__watch').press('Enter')
    await expect(card.locator('dialog[open] video')).toHaveCount(1)
    await expect(card.locator('video')).toHaveCount(1)
    await page.keyboard.press('Escape')
    await expect(card.locator('dialog[open]')).toHaveCount(0)
    await expect(card.locator('video')).toHaveCount(0)
    await expect(card.locator('.palm-ui-video-card__watch')).toBeFocused()
    await page.getByRole('tab', { name: 'Код', exact: true }).click()
    await expect(page.locator('.playground-code')).toContainText(renderer === 'vue' ? '@palmui/vue-media' : 'mountVideoCard')
  })
}

async function measure(page: Page, selector: string, descendants: string) {
  const root = page.locator(preview + ' ' + selector)
  await expect(root).toBeVisible()
  return root.evaluate(async (element, descendants) => {
    const images = [...element.querySelectorAll<HTMLImageElement>('img')]
    for (const image of images) image.loading = 'eager'
    const ready = Promise.all([document.fonts.ready, ...images.map(img => img.decode().catch(() => {}))])
    let timer: number | undefined
    try {
      await Promise.race([ready, new Promise<never>((_, reject) => {
        timer = window.setTimeout(() => reject(new Error('Video preview images or fonts did not settle')), 10000)
      })])
    } finally { if (timer !== undefined) clearTimeout(timer) }
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
    const base = element.getBoundingClientRect()
    return [element, ...element.querySelectorAll(descendants)].filter(node => node.getClientRects().length).map(node => {
      const r = node.getBoundingClientRect(), style = getComputedStyle(node)
      return { geometry: [r.x - base.x, r.y - base.y, r.width, r.height], css: [style.fontFamily, style.fontSize, style.fontWeight, style.borderTopLeftRadius, style.backgroundColor, style.color] }
    })
  }, descendants)
}

type VideoScenario = { id: string; name: string; root: string; children: string; params: Record<string, string> }
const scenarios: VideoScenario[] = [
  { id: 'video-embed', name: 'cover', root: '.palm-ui-video-embed', children: '.palm-ui-video-embed__frame,.palm-ui-video-embed__play,.palm-ui-video-embed__duration', params: { src: '/video-test.mp4', poster: '/video-test-poster.svg', provider: 'file', title: 'Preview', duration: 'PT1M2S' } },
  { id: 'video-playlist', name: 'bottom', root: '.palm-ui-video-playlist', children: '.palm-ui-video-playlist__panel,.palm-ui-video-playlist__row,.palm-ui-video-playlist__thumbnail', params: { layout: 'bottom', value: 'spring' } },
  ...['default','feature','filled','overlay','poster','publication','embed'].map(variant => ({ id: 'video-card', name: variant, root: '.palm-ui-video-card', children: '.palm-ui-video-card__media,.palm-ui-video-card__title,.palm-ui-video-card__description,.palm-ui-video-card__watch', params: { variant, layout: 'vertical', src: '/video-test.mp4', thumbnail: '/video-test-poster.svg', provider: 'file', title: 'Preview', description: 'Video details', duration: '62', views: '120' } })),
]
for (const scenario of scenarios) {
  test('video geometry parity: ' + scenario.id + ' ' + scenario.name, async ({ page }) => {
    await page.goto(url(scenario.id, 'vue', scenario.params))
    const vue = await measure(page, scenario.root, scenario.children)
    await page.goto(url(scenario.id, 'vanilla', scenario.params))
    const vanilla = await measure(page, scenario.root, scenario.children)
    expect(vanilla.length).toBe(vue.length)
    for (let i = 0; i < vue.length; i++) {
      expect(vanilla[i].css).toEqual(vue[i].css)
      for (let axis = 0; axis < 4; axis++) expect(Math.abs(vanilla[i].geometry[axis] - vue[i].geometry[axis])).toBeLessThanOrEqual(1)
    }
  })
}
