import { test, expect } from '@playwright/test'
import { catalog } from '../src/data/catalog'
import { supportsNative } from '../src/components/playground/nativeSupport'
import { hasNativeExample } from '../src/components/playground/nativeExample'

test('lazy native registry covers all declared examples', () => {
  for (const item of catalog) expect(hasNativeExample(item.id), item.id).toBe(supportsNative(item.id))
})

test('Vue code does not download the native password, video or inline demos', async ({page}) => {
  const scripts: string[] = []
  page.on('request', request => { if (request.resourceType() === 'script') scripts.push(new URL(request.url()).pathname) })
  await page.goto('/?renderer=vue#buttons')
  await page.locator('.preview-example .palm-ui-button').waitFor()
  await page.getByRole('tab',{name:'Код',exact:true}).click()
  await expect(page.locator('.playground-code')).toContainText('@palmui/vue-primitives')
  expect(scripts.filter(path => /nativePasswordExample-|nativeVideoExample-|nativeInlineExample-/.test(path))).toEqual([])
})

test('native navigation and renderer changes load only the live example', async ({page}) => {
  await page.goto('/?renderer=vanilla#buttons')
  await expect(page.locator('.preview-example [data-renderer="vanilla"] button')).toBeVisible()
  await page.getByRole('tab',{name:'Код',exact:true}).click()
  await expect(page.locator('.playground-code')).toContainText('button')
  await page.locator('.sidebar-link[href="#avatar"]').click()
  await expect(page.locator('.preview-example .palm-ui-avatar')).toBeVisible()
  await page.goto('/?renderer=vanilla#avatar')
  await expect(page.locator('.preview-example [data-renderer="vanilla"] .palm-ui-avatar')).toBeVisible()
  await page.getByRole('tab',{name:'Код',exact:true}).click()
  await expect(page.locator('.playground-code')).toContainText('mountAvatar')
})
