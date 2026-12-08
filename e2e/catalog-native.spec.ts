import { test, expect } from '@playwright/test'
import { catalog } from '../src/data/catalog'
import { supportsNative } from '../src/components/playground/nativeSupport'
import { hasNativeExample } from '../src/components/playground/nativeExample'

const foundations = new Set(['colors', 'typography'])
const dedicatedModalRenderers = new Set(['overlays', 'drawer'])
const interactive = catalog.filter(item => !foundations.has(item.id))

test('every interactive catalog entry declares a native renderer', () => {
  expect(new Set(catalog.map(item => item.id)).size).toBe(catalog.length)
  expect(interactive.filter(item => !supportsNative(item.id) && !dedicatedModalRenderers.has(item.id)).map(item => item.id)).toEqual([])
  for (const item of interactive) {
    if (!dedicatedModalRenderers.has(item.id)) expect(hasNativeExample(item.id), item.id + ' native factory').toBe(true)
  }
  for (const item of catalog) expect(hasNativeExample(item.id), item.id + ' native registry consistency').toBe(supportsNative(item.id))
})

for (let start = 0; start < interactive.length; start += 12) {
  const batch = interactive.slice(start, start + 12)
  test('native catalog smoke: ' + batch.map(item => item.id).join(', '), async ({page}) => {
    test.setTimeout(120000)
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    for (const item of batch) {
      await page.goto('/?renderer=vanilla#' + item.id, {waitUntil:'domcontentloaded'})
      await expect(page.locator('.sidebar-link[aria-current="location"]'),item.id).toHaveAttribute('href','#'+item.id)
      const preview = page.locator('.preview-example [data-renderer="vanilla"]')
      await expect(preview,item.id).toBeAttached()
      await expect(preview.locator(':scope > *').first(),item.id).toBeAttached()
      await page.getByRole('tab',{name:'Код',exact:true}).click()
      const source = page.locator('.playground-code')
      await expect(source,item.id).toContainText('@palmui/')
      await expect(source,item.id).not.toContainText('@/components/ui')
    }
    expect(errors).toEqual([])
  })
}
