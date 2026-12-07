import { test, expect, type Page } from '@playwright/test'

const cardSelector = '.preview-example .playground-card'
function url(renderer: 'vue' | 'vanilla', params: Record<string, string> = {}) {
  return '/?' + new URLSearchParams({ renderer, ...params }) + '#cards'
}

test('native card retains button identity and synchronizes follow state', async ({ page }) => {
  await page.goto(url('vanilla', { title: '<safe>', description: '<literal>', badge: 'Active', tone: 'green', action: 'Follow', following: 'false', showAvatar: 'true' }))
  const card = page.locator(cardSelector)
  const button = card.getByRole('button', { name: 'Follow' })
  await expect(card.locator('h2')).toHaveText('<safe>')
  await expect(card.locator('p')).toHaveText('<literal>')
  await expect(card.locator('safe,literal')).toHaveCount(0)
  await expect(card.locator('.palm-ui-badge')).toHaveClass(/palm-ui-tone--green/)
  await expect(card.locator('.palm-ui-avatar')).toHaveAttribute('aria-hidden', 'true')
  await button.evaluate(node => node.setAttribute('data-test-identity', 'stable'))
  await button.press('Enter')
  const following = card.locator('button')
  await expect(following).toHaveClass(/palm-ui-button--secondary/)
  await expect(following).toHaveAttribute('data-test-identity', 'stable')
  await expect(following).toBeFocused()
  await expect.poll(() => new URL(page.url()).searchParams.get('following')).toBe('true')
  await following.press('Space')
  await expect(button).toHaveClass(/palm-ui-button--primary/)
  await expect(button).toBeFocused()
  await page.getByRole('tab', { name: 'Код', exact: true }).click()
  await expect(page.locator('.playground-code')).toContainText('mountAvatar')
  await expect(page.locator('.playground-code')).toContainText('addEventListener')
  await expect(page.locator('.playground-code')).not.toContainText('@palmui/vue-')
})

test('native card supports no avatar and an initially followed state', async ({ page }) => {
  await page.goto(url('vanilla', { following: 'true', showAvatar: 'false' }))
  const card = page.locator(cardSelector)
  await expect(card.locator('.palm-ui-avatar')).toHaveCount(0)
  await expect(card.locator('button')).toHaveClass(/palm-ui-button--secondary/)
  await card.locator('button').press('Enter')
  await expect(card.locator('button')).toHaveClass(/palm-ui-button--primary/)
})

async function measure(page: Page) {
  const card = page.locator(cardSelector)
  await expect(card).toBeVisible()
  return card.evaluate(async root => {
    await document.fonts.ready
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
    const origin = root.getBoundingClientRect()
    return [root, ...root.querySelectorAll('.preview-card-heading,.palm-ui-avatar,.palm-ui-badge,h2,p,button,.palm-ui-button__content')].map(element => {
      const rect = element.getBoundingClientRect()
      const style = getComputedStyle(element)
      return {
        geometry: [rect.x - origin.x, rect.y - origin.y, rect.width, rect.height],
        css: [style.fontFamily, style.fontSize, style.fontWeight, style.color, style.backgroundColor, style.borderTopLeftRadius],
        text: element.textContent?.trim() ?? '',
      }
    })
  })
}
for (const state of [{ following: 'false', showAvatar: 'true', tone: 'accent' }, { following: 'true', showAvatar: 'false', tone: 'green' }]) {
  test('card geometry and style parity ' + state.following, async ({ page }) => {
    await page.goto(url('vue', state))
    const vue = await measure(page)
    await page.goto(url('vanilla', state))
    const native = await measure(page)
    expect(native.length).toBe(vue.length)
    for (let index = 0; index < vue.length; index++) {
      expect(native[index].css).toEqual(vue[index].css)
      expect(native[index].text.replace(/\s+/g,' ')).toBe(vue[index].text.replace(/\s+/g,' '))
      for (let axis = 0; axis < 4; axis++) expect(Math.abs(native[index].geometry[axis] - vue[index].geometry[axis])).toBeLessThanOrEqual(1)
    }
  })
}
