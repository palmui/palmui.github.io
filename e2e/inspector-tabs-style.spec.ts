import { test, expect, type Locator } from '@playwright/test'

const themes = ['midnight', 'graphite', 'smoke', 'carbon', 'slate', 'ember', 'paper', 'porcelain']

async function resolvedColor(element: Locator, color: string) {
  return element.evaluate((el, value) => {
    const sample = document.createElement('span')
    sample.style.cssText = 'position: absolute; width: 0; height: 0; pointer-events: none; forced-color-adjust: none;'
    sample.style.backgroundColor = value
    el.append(sample)
    try { return getComputedStyle(sample).backgroundColor }
    finally { sample.remove() }
  }, color)
}

for (const theme of themes) {
  test('inspector segmented tabs retain historical fill without an accent outline: ' + theme, async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'none', reducedMotion: 'reduce' })
    await page.goto('/?renderer=vue&variant=segmented#tabs')
    await page.locator('.gallery-root').evaluate((el, theme) => {
      el.setAttribute('data-palm-theme', theme)
      ;(el as HTMLElement).style.colorScheme = ['paper', 'porcelain'].includes(theme) ? 'light' : 'dark'
    }, theme)

    const inspector = page.locator('.inspector-tabs-root > .palm-ui-tabs-scroll > .palm-ui-tabs[data-variant="segmented"]')
    const indicator = inspector.locator(':scope > .palm-ui-tabs__indicator')
    const preview = page.locator('.preview-example .palm-ui-tabs[data-variant="segmented"] > .palm-ui-tabs__indicator')
    await expect(inspector.getByRole('tab', { name: 'Песочница', exact: true })).toHaveAttribute('aria-selected', 'true')
    await expect(indicator).toBeVisible()
    await expect(preview).toBeVisible()
    // The local appearance override must not change the library's demo variant.
    await expect(preview).toHaveCSS('outline-style', 'solid')
    await expect(indicator).toHaveCSS('outline-style', 'none')
    await expect(indicator).toHaveCSS('background-color', await resolvedColor(inspector, 'var(--palm-tabs-segmented-indicator)'))
    expect(await indicator.evaluate(el => getComputedStyle(el).boxShadow)).not.toBe('none')
    expect(await inspector.evaluate(el => parseFloat(getComputedStyle(el).borderTopWidth))).toBeGreaterThan(0)

    const playground = inspector.getByRole('tab', { name: 'Песочница', exact: true })
    const documentation = inspector.getByRole('tab', { name: 'Документация', exact: true })
    await playground.focus()
    await page.keyboard.press('ArrowRight')
    await expect(documentation).toBeFocused()
    await expect(documentation).toHaveAttribute('aria-selected', 'true')
    await expect(page.locator('.playground-docs')).toBeVisible()
    expect(await documentation.evaluate(el => el.matches(':focus-visible'))).toBe(true)
    await expect(documentation).toHaveCSS('outline-style', 'solid')
    await expect(documentation).toHaveCSS('outline-width', '2px')
    await expect(documentation).toHaveCSS('outline-color', await resolvedColor(inspector, 'var(--palm-color-focus)'))
    await expect(indicator).toHaveCSS('outline-style', 'none')

    const code = inspector.getByRole('tab', { name: 'Код', exact: true })
    await page.keyboard.press('ArrowRight')
    await expect(code).toBeFocused()
    await expect(code).toHaveAttribute('aria-selected', 'true')
    await expect(page.locator('.playground-code')).toBeVisible()
  })
}

for (const colorScheme of ['light', 'dark'] as const) {
  test('inspector retains the system selection and keyboard focus in forced colors: ' + colorScheme, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Forced colors are validated in Chromium')
    await page.emulateMedia({ forcedColors: 'active', colorScheme, reducedMotion: 'reduce' })
    await page.goto('/?renderer=vue&variant=segmented#tabs')
    const inspector = page.locator('.inspector-tabs-root > .palm-ui-tabs-scroll > .palm-ui-tabs[data-variant="segmented"]')
    const indicator = inspector.locator(':scope > .palm-ui-tabs__indicator')
    const playground = inspector.getByRole('tab', { name: 'Песочница', exact: true })
    const documentation = inspector.getByRole('tab', { name: 'Документация', exact: true })
    await expect(indicator).toBeVisible()
    const highlight = await resolvedColor(inspector, 'Highlight')
    const highlightText = await resolvedColor(inspector, 'HighlightText')
    await expect(indicator).toHaveCSS('background-color', highlight)
    await expect(playground).toHaveCSS('color', highlightText)
    await playground.focus()
    await page.keyboard.press('ArrowRight')
    await expect(documentation).toBeFocused()
    await expect(documentation).toHaveAttribute('aria-selected', 'true')
    await expect(documentation).toHaveCSS('color', highlightText)
    await expect(documentation).toHaveCSS('outline-style', 'solid')
    await expect(documentation).toHaveCSS('outline-width', '2px')
    await expect(documentation).toHaveCSS('outline-color', highlightText)
    await expect(indicator).toHaveCSS('background-color', highlight)
    await expect(page.locator('.playground-docs')).toBeVisible()
  })
}
