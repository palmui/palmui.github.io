import { test, expect, type Page } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import { isAbsolute, join, relative, resolve } from 'node:path'
import { build } from 'vite'
import vue from '@vitejs/plugin-vue'

// Test what the consumer can copy, not the gallery's separate demo renderer.
// All inputs are local and deterministic. No gallery aliases or source imports.
const cases = [
  {
    id: 'buttons',
    params: { text: 'Standalone button', disabled: 'false', loading: 'false' },
    async verify(page: Page) {
      const button = page.getByRole('button', { name: 'Standalone button', exact: true })
      await expect(button).toBeVisible()
      await expect(button).toBeEnabled()
      await button.focus()
      await expect(button).toBeFocused()
    },
  },
  {
    id: 'checkbox',
    params: { label: 'Standalone checkbox', value: 'false', disabled: 'false' },
    async verify(page: Page) {
      const checkbox = page.getByRole('checkbox', { name: 'Standalone checkbox', exact: true })
      await expect(checkbox).not.toBeChecked()
      await checkbox.press('Space')
      await expect(checkbox).toBeChecked()
      await checkbox.press('Space')
      await expect(checkbox).not.toBeChecked()
    },
  },
  {
    id: 'tabs',
    params: { first: 'Overview', second: 'Settings', third: 'History', value: 'overview', animateContent: 'false' },
    async verify(page: Page) {
      const overview = page.getByRole('tab', { name: 'Overview', exact: true })
      const settings = page.getByRole('tab', { name: 'Settings', exact: true })
      await expect(overview).toHaveAttribute('aria-selected', 'true')
      await settings.click()
      await expect(settings).toHaveAttribute('aria-selected', 'true')
      await expect(overview).toHaveAttribute('aria-selected', 'false')
      await expect(page.getByRole('tabpanel')).toContainText('Настройки проекта')
    },
  },
  {
    id: 'image-color-reveal',
    params: { animate: 'false' },
    async verify(page: Page) {
      const expected = page.url().endsWith('-vue.html') ? 1 : 7
      const posters = page.locator('.palm-ui-image-color-reveal')
      await expect(posters).toHaveCount(expected)
      for (const poster of await posters.all()) {
        await poster.scrollIntoViewIfNeeded()
        await expect(poster.locator('.palm-ui-image-color-reveal__fallback')).toBeVisible()
      }
      // Supply only the assets documented by the snippet. Keep the bundle unchanged.
      await page.route('http://palm-examples.test/art/posters/*.svg', async route => {
        const path = new URL(route.request().url()).pathname
        expect(path).toMatch(/^\/art\/posters\/[1-7]\.svg$/)
        await route.fulfill({ path: join('public', path) })
      })
      try {
        await page.reload()
        await expect(posters).toHaveCount(expected)
        for (const poster of await posters.all()) {
          await poster.scrollIntoViewIfNeeded()
          const image = poster.locator('.palm-ui-image-color-reveal__image--base')
          await image.evaluate(node => (node as HTMLImageElement).decode())
          await expect(image).toBeVisible()
          await expect(poster.locator('.palm-ui-image-color-reveal__fallback')).toHaveCount(0)
        }
        await posters.first().press('Space')
        await expect(posters.first()).toHaveAttribute('aria-pressed', 'true')
        await page.keyboard.press('Space')
        await expect(posters.first()).toHaveAttribute('aria-pressed', 'false')
        await expect(posters.first()).toBeFocused()
      } finally { await page.unroute('http://palm-examples.test/art/posters/*.svg') }
    },
  },
  {
    id: 'select',
    params: { scenario: 'single', variant: 'default', searchable: 'false', disabled: 'false', value: 'design' },
    async verify(page: Page) {
      const select = page.getByRole('combobox', { name: 'Выберите раздел', exact: true })
      await expect(select).toContainText('Дизайн')
      await select.click()
      await page.getByRole('option', { name: 'Разработка', exact: true }).click()
      await expect(select).toContainText('Разработка')
      await expect(select).toHaveAttribute('aria-expanded', 'false')
    },
  },
] as const

test('copied Vue and Vanilla examples build and work in independent consumers', async ({ page }, info) => {
  test.setTimeout(180000)
  const root = info.outputPath('consumer')
  const dist = join(root, 'dist')
  await mkdir(root, { recursive: true })
  const inputs: Record<string, string> = {}
  const examples: { key: string; verify: (page: Page) => Promise<void> }[] = []
  for (const scenario of cases) {
    for (const renderer of ['vue', 'vanilla']) {
      const key = scenario.id + '-' + renderer
      await test.step('Capture ' + key, async () => {
        await page.goto('/?' + new URLSearchParams({ ...scenario.params, renderer }) + '#' + scenario.id)
        await page.getByRole('tab', { name: 'Код', exact: true }).click()
        const code = page.locator('.playground-code > code')
        await expect(code).toContainText('@palmui/')
        const source = await code.textContent()
        if (!source?.trim()) throw new Error('Empty example: ' + key)
        if (scenario.id === 'image-color-reveal') expect(source).toContain('Разместите файлы постеров в /art/posters/')
        if (renderer === 'vue') {
          await writeFile(join(root, key + '.vue'), source)
          await writeFile(join(root, key + '.js'),
            "import { createApp } from 'vue'\nimport Example from './" + key + ".vue'\ncreateApp(Example).mount('#palm-example')\n")
        } else {
          await writeFile(join(root, key + '.js'), source)
        }
        const html = '<!doctype html><html lang="ru" data-palm-theme="midnight"><meta charset="utf-8">' +
          '<meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,">' +
          '<body><main class="palm-ui" id="palm-example"></main><script type="module" src="./' + key + '.js"></script></body></html>'
        const path = join(root, key + '.html')
        await writeFile(path, html)
        inputs[key] = path
        examples.push({ key, verify: scenario.verify })
      })
    }
  }

  await test.step('Build the unmodified copied sources with only consumer dependencies', async () => {
    await build({
      root, configFile: false, publicDir: false, plugins: [vue()], logLevel: 'warn',
      build: { outDir: dist, emptyOutDir: true, rolldownOptions: { input: inputs } },
    })
  })

  // Serve the separate production output through Playwright's local route.
  // Never write consumer artifacts into the gallery's deployable dist.
  const origin = 'http://palm-examples.test'
  const missing: string[] = []
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route(origin + '/**', async route => {
    const path = resolve(dist, '.' + decodeURIComponent(new URL(route.request().url()).pathname))
    const rel = relative(dist, path)
    if (isAbsolute(rel) || rel === '..' || rel.startsWith('../') || rel.startsWith('..\\')) {
      await route.fulfill({ status: 404 })
      return
    }
    try { await route.fulfill({ path }) }
    catch {
      missing.push(rel)
      await route.fulfill({ status: 404 })
    }
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const example of examples) {
    await test.step('Run independent consumer ' + example.key, async () => {
      if (example.key.startsWith('image-color-reveal-')) {
        await page.route(origin + '/art/posters/*.svg', route => route.fulfill({ status: 404 }))
      }
      const response = await page.goto(origin + '/' + example.key + '.html')
      expect(response?.ok(), 'consumer HTML').toBe(true)
      await example.verify(page)
      expect(errors, example.key + ' runtime errors').toEqual([])
      expect(missing, example.key + ' missing build assets').toEqual([])
    })
  }
})
