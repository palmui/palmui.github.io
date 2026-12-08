import { test, expect } from '@playwright/test'
import { readFileSync, existsSync } from 'node:fs'
import { catalog } from '../src/data/catalog'
import { componentAliases, engineCoverage } from '../src/data/componentCoverage'
import { supportsNative } from '../src/components/playground/nativeSupport'
import { hasNativeExample } from '../src/components/playground/nativeExample'

const root = new URL('../', import.meta.url)
const manifest = JSON.parse(readFileSync(new URL('package.json', root), 'utf8')) as { dependencies: Record<string, string> }
const packages = Object.keys(manifest.dependencies).filter(name => name.startsWith('@palmui/vue-'))
const byTitle = new Map(catalog.map(item => [item.title, item.id]))
const byId = new Map(catalog.map(item => [item.id, item]))

function componentExport(name: string, value: unknown): boolean {
  if (!/^[A-Z][A-Za-z0-9]*$/.test(name)) return false
  if (typeof value === 'function') return true
  return Boolean(value && typeof value === 'object' &&
    ['setup', 'render', 'template', '__name', '__vccOpts', '__asyncLoader'].some(key => key in value))
}

test('every installed public Vue component is discoverable in the gallery', async () => {
  const discovered = new Map<string, Set<string>>()
  for (const pkg of packages) {
    const exports = await import(pkg) as Record<string, unknown>
    for (const [name, value] of Object.entries(exports)) {
      if (!componentExport(name, value)) continue
      const owners = discovered.get(name) ?? new Set<string>()
      owners.add(pkg)
      discovered.set(name, owners)
    }
  }
  expect(discovered.size).toBeGreaterThan(0)
  const missing: string[] = []
  const covered = new Set<string>()
  for (const [name, owners] of discovered) {
    const id = componentAliases[name] ?? byTitle.get(name)
    if (!id || !byId.has(id)) { missing.push([...owners].join(', ') + ':' + name); continue }
    covered.add(id)
    if (componentAliases[name]) expect(byId.get(id)!.keywords.toLowerCase(), name + ' searchable parent').toContain(name.toLowerCase())
  }
  expect(missing.sort(), 'public components without gallery routes').toEqual([])
  for (const name of Object.keys(componentAliases)) expect(discovered.has(name), 'stale component alias: ' + name).toBe(true)
  // The remaining routes are CSS/token compositions and standalone engine adapters.
  const composed = new Set(['colors', 'typography', 'cards', ...Object.keys(engineCoverage)])
  expect(catalog.filter(item => !covered.has(item.id) && !composed.has(item.id)).map(item => item.id), 'catalog routes without a public component or documented composition').toEqual([])
  console.log('Public component coverage: ' + JSON.stringify({packages: packages.length, componentExports: discovered.size, directAndComposedRoutes: covered.size, totalRoutes: catalog.length}))
})

for (const [id, api] of Object.entries(engineCoverage)) {
  test('engine integration exposes public bindings and docs: ' + id, async ({ page }) => {
    expect(byId.has(id)).toBe(true)
    expect(supportsNative(id)).toBe(true)
    expect(hasNativeExample(id)).toBe(true)
    expect(existsSync(new URL('docs/components/' + api.docs, root))).toBe(true)
    expect(typeof (await import(api.vue))[api.hook]).toBe('function')
    expect(typeof (await import(api.native))[api.binding]).toBe('function')
    expect(Object.hasOwn(manifest.dependencies, api.engine)).toBe(true)
    for (const renderer of ['vue', 'vanilla']) {
      await page.goto('/?renderer=' + renderer + '#' + id)
      await expect(page.locator('.sidebar-link[aria-current="location"]')).toHaveAttribute('href', '#' + id)
      await expect(page.locator('.preview-example .palm-engine-demo')).toBeVisible()
      await page.getByRole('tab', { name: 'Код', exact: true }).click()
      const source = page.locator('.playground-code')
      await expect(source).toContainText(renderer === 'vue' ? api.vue : api.native)
      await expect(source).toContainText(renderer === 'vue' ? api.hook : api.binding)
      await expect(source).toContainText(api.engine)
      await expect(source).toContainText(api.css)
      await expect(source).not.toContainText('@/components/ui')
    }
  })
}
