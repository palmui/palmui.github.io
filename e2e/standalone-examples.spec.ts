import { test, expect, type Page, type Locator, type TestInfo } from '@playwright/test'
import { cp, mkdir, writeFile } from 'node:fs/promises'
import { isAbsolute, join, relative, resolve } from 'node:path'
import { build } from 'vite'
import vue from '@vitejs/plugin-vue'

// Test what the consumer can copy, not the gallery's separate demo renderer.
// All inputs are local and deterministic. No gallery aliases or source imports.
function catalogSearch(language: 'en' | 'ru'): ConsumerCase {
  return {
    id: 'search-input',
    params: { value: 'slider', resultMode: 'catalog', showFilters: 'false', showFooter: 'false', simulateRequest: 'false' },
    async verify(page) {
      const field = page.getByRole('searchbox')
      const results = page.locator('main li :is(button,a)')
      await expect(field).toHaveValue('slider')
      await field.focus()
      await expect(results).toHaveText(['Slider', 'Carousel'])
      await field.fill('select')
      await expect(results).toHaveText(['CountrySelect', 'TimeZoneSelect', 'Select', 'InputGroup'])
      await page.getByRole('button', { name: language === 'en' ? 'Clear search' : 'Очистить поиск' }).press('Space')
      await expect(field).toHaveValue('')
      await expect(results).toHaveText(['Input', 'Select', 'Tabs'])
      await field.fill('zzzz-test-none')
      await expect(results).toHaveCount(0)
      await expect(page.getByText(language === 'en' ? 'No results' : 'Ничего не найдено', { exact: true })).toBeVisible()
      await field.fill('slider')
      await expect(results).toHaveText(['Slider', 'Carousel'])
    },
  }
}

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

interface ConsumerCase {
  id: string
  params: Record<string, string>
  verify(page: Page): Promise<void>
}

async function exerciseConsumers(page: Page, info: TestInfo, scenarios: readonly ConsumerCase[], language: 'ru' | 'en', renderers: readonly ('vue' | 'vanilla')[] = ['vue', 'vanilla']) {
  await page.addInitScript(lang => localStorage.setItem('palmui.gallery-preferences', JSON.stringify({ language: lang })), language)
  test.setTimeout(180000)
  const root = info.outputPath('consumer')
  const dist = join(root, 'dist')
  await mkdir(root, { recursive: true })
  // Narrow consumers install flag-icons locally. Wide consumers resolve it
  // through the ancestor node_modules, like a hoisted workspace dependency.
  if (scenarios.some(item => item.id === 'phone-input') && page.viewportSize()!.width < 600) {
    await cp(resolve('node_modules/flag-icons'), join(root, 'node_modules/flag-icons'), { recursive: true })
  }
  const inputs: Record<string, string> = {}
  const examples: { key: string; verify: (page: Page) => Promise<void> }[] = []
  for (const scenario of scenarios) {
    for (const renderer of renderers) {
      const key = scenario.id + '-' + renderer
      await test.step('Capture ' + key, async () => {
        await page.goto('/?' + new URLSearchParams({ ...scenario.params, renderer }) + '#' + scenario.id)
        await page.getByRole('tab', { name: language === 'ru' ? 'Код' : 'Code', exact: true }).click()
        const code = page.locator('.playground-code > code')
        await expect(code).toContainText('@palmui/', { timeout: 30000 })
        let source = await code.textContent()
        if (scenario.id === 'search-input' && info.project.use.browserName === 'chromium') {
          await page.context().grantPermissions(['clipboard-write', 'clipboard-read'])
          await page.locator('.playground-code-copy').press('Enter')
          await expect(page.locator('.playground-code-copy .tabler-icon-check')).toBeVisible()
          const copied = await page.evaluate(() => navigator.clipboard.readText())
          expect(copied).toBe(source)
          source = copied
        }
        if (!source?.trim()) throw new Error('Empty example: ' + key)
        if (scenario.id === 'image-color-reveal') expect(source).toContain('Разместите файлы постеров в /art/posters/')
        if (renderer === 'vue') {
          await writeFile(join(root, key + '.vue'), source)
          await writeFile(join(root, key + '.js'),
            "import { createApp } from 'vue'\nimport Example from './" + key + ".vue'\ncreateApp(Example).mount('#palm-example')\n")
        } else {
          await writeFile(join(root, key + '.js'), source)
        }
        const html = '<!doctype html><html lang="' + language + '" data-palm-theme="midnight"><meta charset="utf-8">' +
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
}

test('copied Vue and Vanilla examples build and work in independent consumers', async ({ page }, info) => {
  await exerciseConsumers(page, info, [...cases, catalogSearch('ru')], 'ru')
})

async function checkCountry(scope: Locator) {
  const selector = scope.getByRole('combobox').first()
  const flags: string[] = []
  for (const [country, code, key] of [['Spain', '34', ''], ['France', '33', 'f'], ['Spain', '34', 's']]) {
    if (key) {
      await selector.click()
      const page = scope.page()
      await expect(page.getByRole('option').first()).toBeVisible()
      // The list is virtualized. Use its typeahead and arrows to reach the option.
      await page.keyboard.press(key)
      const option = page.getByRole('option', { name: new RegExp('^' + country + ' ') })
      for (let i = 0; i < 25 && !await option.count(); i++) await page.keyboard.press('ArrowDown')
      await expect(option).toBeAttached()
      await option.click()
    }
    await expect(selector).toHaveAccessibleName(new RegExp('Country.*' + country + '.*[+]' + code))
    await expect(selector).toHaveAttribute('aria-expanded', 'false')
    await expect(scope.locator('input[type=tel]')).toHaveValue('')
    const image = selector.locator('img')
    await expect(image).toBeVisible()
    flags.push(await image.evaluate(async el => {
      const flag = el as HTMLImageElement
      await flag.decode()
      return flag.currentSrc
    }))
  }
  expect(flags[1]).not.toBe(flags[0])
  expect(flags[2]).toBe(flags[0])
}

async function checkAmount(scope: Locator, layout: string) {
  const input = scope.locator('.palm-ui-currency-input__text')
  const mark = scope.locator('.palm-ui-currency-input__symbol')
  const plus = scope.getByRole('button', { name: /Increase|Увеличить/ })
  const minus = scope.getByRole('button', { name: /Decrease|Уменьшить/ })
  await expect(input).toHaveValue('-1.25')
  await expect(input).toHaveAccessibleDescription(/USD/)
  for (const direction of ['ltr', 'rtl']) {
    await scope.evaluate((el, dir) => el.setAttribute('dir', dir), direction)
    await expect(input).toHaveCSS('direction', 'ltr')
    const [field, symbol, up, down] = await Promise.all([input, mark, plus, minus].map(el => el.boundingBox()))
    const x = (rect: NonNullable<typeof field>) => (rect.x + rect.width / 2) * (direction === 'rtl' ? -1 : 1)
    expect(x(symbol!)).toBeGreaterThan(x(field!))
    expect(x(up!)).toBeGreaterThan(x(symbol!))
    if (layout === 'split') expect(x(down!)).toBeLessThan(x(field!))
    else expect(x(down!)).toBeGreaterThan(x(symbol!))
    if (layout === 'stacked' && !await scope.page().evaluate(() => matchMedia('(pointer: coarse)').matches)) {
      expect(up!.y).toBeLessThan(down!.y)
      expect(up!.x).toBeCloseTo(down!.x, 0)
    } else {
      expect(x(down!)).toBeLessThan(x(up!))
    }
  }
  await plus.click()
  await expect(input).toHaveValue('-0.25')
  await minus.click()
  await expect(input).toHaveValue('-1.25')
}

// A single pointer activation must take one step even on a busy runner.
// otp-currency-native.spec.ts covers hold-to-repeat with a controlled clock.
const currency = { value: '-1.25', locale: 'en-US', currency: 'USD', currencyPosition: 'end', steppers: 'stacked', holdToRepeat: 'false' }
const phone = { variant: 'combined', country: 'ES', value: '', countryDisplay: 'flag', validate: 'false' }
const quantity = { value: '2', placeholder: 'Enter quantity', steppers: 'end', holdToRepeat: 'false' }
async function checkNumber(scope: Locator) {
  const editor = scope.getByRole('spinbutton')
  await expect(editor).toHaveAttribute('placeholder', quantity.placeholder)
  await scope.getByRole('button', { name: 'Increase value' }).click()
  await expect(editor).toHaveValue('3')
  await scope.getByRole('button', { name: 'Decrease value' }).click()
  await expect(editor).toHaveValue('2')
  await editor.fill('')
  await expect(editor).toHaveAttribute('placeholder', quantity.placeholder)
}

const formCases: ConsumerCase[] = [
  { id: 'numbers', params: quantity, verify: page => checkNumber(page.locator('main')) },
  { id: 'currency', params: currency, verify: page => checkAmount(page.locator('main'), 'stacked') },
  {
    id: 'phone-input', params: phone,
    async verify(page) {
      await checkCountry(page.locator('main'))
      if (!page.url().endsWith('-vanilla.html')) return
      const marker = page.locator('.palm-ui-phone-input__country-display')
      const url = await marker.locator('img').evaluate(el => (el as HTMLImageElement).currentSrc)
      await page.route(url, route => route.fulfill({ status: 404 }))
      try {
        await page.reload()
        await expect(marker).toHaveText('ES')
        await expect(page.getByRole('combobox').first()).toHaveAccessibleName(/Spain.*[+]34/)
      } finally { await page.unroute(url) }
    },
  },
  {
    id: 'email-input', params: { variant: 'combined' },
    async verify(page) {
      const domain = page.getByRole('combobox').first()
      const before = await domain.boundingBox()
      await domain.click()
      await expect(page.getByRole('option').first()).toBeVisible()
      const after = await domain.boundingBox()
      expect(after!.x).toBeCloseTo(before!.x, 0)
      expect(after!.width).toBeCloseTo(before!.width, 0)
      await page.getByRole('option', { name: /outlook/ }).first().click()
      await expect(domain).toContainText('outlook.com')
    },
  },
]

test('localized form examples work in independent consumers', async ({ page }, info) => {
  await exerciseConsumers(page, info, [...formCases, catalogSearch('en')], 'en')
})

for (const renderer of ['vanilla', 'vue']) {
  test('currency keeps the sign adjacent to the amount and step buttons in logical order ' + renderer, async ({ page }) => {
    for (const steppers of ['stacked', 'split', 'end']) {
      await page.goto('/?' + new URLSearchParams({ ...currency, renderer, steppers }) + '#currency')
      await checkAmount(page.locator('.preview-example'), steppers)
    }
    await page.goto('/?' + new URLSearchParams({ ...currency, renderer, currency: 'EUR', hint: 'Invoice total' }) + '#currency')
    const amount = page.locator('.preview-example .palm-ui-currency-input__text')
    await expect(amount).toHaveAccessibleDescription(/EUR.*Invoice total/)
    await expect(amount).not.toHaveAccessibleDescription(/USD/)
  })
  test('localized phone and number controls keep their names and actions ' + renderer, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('palmui.gallery-preferences', JSON.stringify({ language: 'en' })))
    await page.goto('/?' + new URLSearchParams({ ...quantity, renderer }) + '#numbers')
    await checkNumber(page.locator('.preview-example'))
    await page.goto('/?' + new URLSearchParams({ ...phone, renderer }) + '#phone-input')
    await checkCountry(page.locator('.preview-example'))
  })
}

for (const language of ['ru', 'en'] as const) {
  test.describe('copied Vue examples in ' + language, () => {
    // Consumer preferences may differ from the language chosen in the gallery.
    test.use({ locale: language === 'ru' ? 'en-US' : 'ru-RU' })
    test('changing a time or day invalidates the last confirmation', async ({ page }, info) => {
      await exerciseConsumers(page, info, [{
        id: 'appointment-booking', params: { view: language === 'ru' ? 'week' : 'month', showConfirm: 'true' },
        async verify(page) {
          const confirm = page.getByRole('button', { name: language === 'ru' ? 'Подтвердить запись' : 'Confirm appointment' })
          const result = page.locator('p[role="status"]')
          await expect(confirm).toBeDisabled()
          for (const time of ['09:00', '09:30']) {
            await page.getByRole('radio', { name: time, exact: true }).check()
            await expect(result).toHaveCount(0)
            await confirm.press('Enter')
            await expect(result).toContainText('2026-11-16 · ' + time)
          }
          await page.locator('.palm-ui-appointment-booking__date').getByText('17', { exact: true }).click()
          await expect(result).toHaveCount(0)
          await expect(confirm).toBeDisabled()
        },
      }], language, ['vue'])
    })

    test('track slider keeps the gallery number format after keyboard changes', async ({ page }, info) => {
      const range = language === 'en'
      await exerciseConsumers(page, info, [{
        id: 'slider',
        params: { variant: 'track', range: String(range), min: '1000', max: '1010', value: '1001.25', endValue: '1008.75',
          step: '0.25', showValue: 'always', showValueLabel: 'true', marks: 'true', showMarkLabels: 'true' },
        async verify(page) {
          const thumbs = page.getByRole('slider')
          await expect(thumbs).toHaveCount(range ? 2 : 1)
          const first = thumbs.first()
          const format = new Intl.NumberFormat(language)
          await first.focus()
          for (const [key, value] of [['', 1001.25], ['ArrowRight', 1001.5], ['ArrowLeft', 1001.25]] as const) {
            if (key) await first.press(key)
            await expect(first).toHaveValue(String(value))
            await expect(first).toHaveAttribute('aria-valuetext', format.format(value))
            await expect(page.locator('.palm-ui-slider-track__bubble').first()).toHaveText(format.format(value))
            await expect(first).toBeFocused()
          }
          if (range) await expect(thumbs.last()).toHaveAttribute('aria-valuetext', format.format(1008.75))
        },
      }], language, ['vue'])
    })

    test('notification counter starts at zero and the cap only affects the badge', async ({ page }, info) => {
      await exerciseConsumers(page, info, [{
        id: 'notification-bell', params: { count: '-2', max: '3', animate: 'false' },
        async verify(page) {
          const bell = page.locator('.palm-ui-notification-bell')
          const add = page.getByRole('button', { name: language === 'ru' ? 'Новое уведомление' : 'New notification' })
          for (const [i, button] of [add, add, bell, bell].entries()) {
            await button.press(i % 2 ? 'Space' : 'Enter')
            await expect(bell).toHaveAccessibleName(new RegExp((i + 1) + '$'))
          }
          await expect(bell.locator('.palm-ui-notification-bell__digit').last()).toHaveText('3+')
        },
      }], language, ['vue'])
    })
  })
}

for (const renderer of ['vue', 'vanilla']) {
  test('copied image examples document the required local files in ' + renderer, async ({ page }) => {
    test.setTimeout(150000)
    const language = page.viewportSize()!.width < 600 ? 'en' : 'ru'
    await page.addInitScript(lang => localStorage.setItem('palmui.gallery-preferences', JSON.stringify({ language: lang })), language)
    const code = page.locator('.playground-code > code')
    const tab = page.getByRole('tab', { name: language === 'ru' ? 'Код' : 'Code', exact: true })
    const hint = language === 'ru' ? 'Разместите изображения в ' : 'Serve the images from '
    for (const [id, folder] of Object.entries({
      'expanding-gallery': 'art/sailing', carousel: 'art/interiors', 'profile-card': 'profile-card',
      avatar: 'avatars', 'avatar-group': 'avatars', table: 'table',
    })) {
      await page.goto('/?renderer=' + renderer + '#' + id)
      await tab.click()
      await expect(code).toContainText('/' + folder + '/', { timeout: 30000 })
      expect.soft(await code.textContent(), id).toContain(hint + '/' + folder + '/')
    }
    await page.goto('/?renderer=' + renderer + '&src=%2Fphoto.svg#avatar')
    await tab.click()
    await expect(code).toContainText('/photo.svg')
    await expect(code).not.toContainText(hint)
  })
}
