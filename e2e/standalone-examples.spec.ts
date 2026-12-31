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
      const key = scenario.id + '-' + examples.length + '-' + renderer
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

for (const language of ['ru', 'en'] as const) {
  test('copied async Select examples show the initial label and retry a one-off error in ' + language, async ({ page }, info) => {
    const member = language === 'en' ? 'Member' : 'Участник'
    await exerciseConsumers(page, info, [{
      id: 'select',
      params: { scenario: 'async', value: '43', failNext: 'true' },
      async verify(page) {
        const combo = page.getByRole('combobox', { name: language === 'en' ? 'Choose a section' : 'Выберите раздел' })
        await expect(combo).toContainText(member + ' 43')
        await combo.click()
        const retry = page.getByRole('button', { name: language === 'en' ? 'Retry' : 'Повторить загрузку' })
        await expect(retry).toBeVisible()
        await expect(page.getByText(language === 'en' ? 'Could not load options.' : 'Не удалось загрузить варианты.')).toBeVisible()
        await retry.click()
        await page.getByRole('option', { name: member + ' 3', exact: true }).click()
        await expect(combo).toContainText(member + ' 3')
        await expect(page.getByRole('button', { name: language === 'en' ? 'Clear selection' : 'Очистить выбор' })).toBeVisible()
      },
    }], language)
  })
}

test('copied English overlays and responsive menus preserve accessible names', async ({ page }, info) => {
  const overlays: ConsumerCase[] = ['overlays', 'drawer'].map(id => ({
    id,
    params: { trigger: 'Open example' },
    async verify(page) {
      await page.getByRole('button', { name: 'Open example' }).click()
      const dialog = page.getByRole('dialog')
      const close = dialog.getByRole('button', { name: id === 'drawer' ? 'Close panel' : 'Close dialog', exact: true })
      await expect(close).toBeVisible()
      await close.click()
      await expect(dialog).toBeHidden()
    },
  }))
  await exerciseConsumers(page, info, [...overlays, {
    id: 'top-menu',
    params: { mobileBreakpoint: '10000', modal: 'true' },
    async verify(page) {
      const toggle = page.getByRole('button', { name: 'Open menu' })
      await expect(toggle).toBeVisible()
      await toggle.click()
      const dialog = page.getByRole('dialog', { name: 'Navigation menu' })
      await expect(dialog).toBeVisible()
      await dialog.getByRole('button', { name: 'Close menu' }).click()
      await expect(toggle).toBeVisible()
    },
  }], 'en')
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
      const vue = page.url().endsWith('-vue.html')
      await expect(domain).toHaveAccessibleName(vue ? 'Email domain' : 'Domain')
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

test('plain email suggestions match the field width in independent consumers', async ({ page }, info) => {
  await exerciseConsumers(page, info, [{
    id: 'email-input',
    params: { variant: 'plain', suggestDomains: 'true', value: '', domains: 'example.test, sample.test' },
    async verify(page) {
      const input = page.locator('.palm-ui-email-input__text')
      const entry = page.locator('.palm-ui-email-input__entry')
      const popup = page.locator('.palm-ui-email-input__suggestions')
      // Leave space for the popup's 12px viewport gutters on both sides.
      await page.locator('main').evaluate(el => { el.style.maxWidth = 'min(640px, 100vw - 32px)' })
      await input.fill('audit@')
      await expect(popup).toBeVisible()
      await expect(page.getByRole('listbox', { name: page.url().endsWith('-vue.html') ? 'Email domain' : 'Domain' })).toBeVisible()
      const options = popup.getByRole('option')
      await expect(options).toHaveCount(2)
      await expect(options.first()).toHaveCSS('display', 'flex')
      await expect(options.first()).toHaveCSS('list-style-type', 'none')
      await expect.poll(async () => Math.abs((await popup.boundingBox())!.width - (await entry.boundingBox())!.width)).toBeLessThanOrEqual(1)
      await input.press('ArrowDown')
      await expect(input).toHaveValue('audit@')
      await input.press('Enter')
      await expect(input).toHaveValue('audit@sample.test')
      await expect(input).toBeFocused()
      await expect(popup).toHaveCount(0)
      await input.fill('audit@')
      await expect(popup).toBeVisible()
      await input.press('Escape')
      await expect(popup).toHaveCount(0)
      await expect(input).toHaveValue('audit@')
    },
  }], 'en')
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

async function checkProtocol(scope: Locator, name: string) {
  const selector = scope.getByRole('combobox').first()
  await expect(selector).toHaveAccessibleName(name)
  for (const protocol of ['http://', 'https://']) {
    await selector.press('Enter')
    await expect(selector).toHaveAttribute('aria-expanded', 'true')
    await expect(selector).toHaveAccessibleName(name)
    await scope.page().getByRole('option', { name: protocol, exact: true }).click()
    await expect(selector).toHaveAttribute('aria-expanded', 'false')
    await expect(selector).toHaveAccessibleName(name)
    await expect(selector).toContainText(protocol)
  }
}

test('Vanilla InputGroup retains its protocol label when open', async ({ page }, info) => {
  await page.goto('/?renderer=vanilla&start=select#input-group')
  await checkProtocol(page.locator('.preview-example'), 'Протокол')
  await exerciseConsumers(page, info, [{
    id: 'input-group', params: { start: 'select' },
    verify: p => checkProtocol(p.locator('main'), 'Protocol'),
  }], 'en', ['vanilla'])
})

test('Vanilla InputGroup enables Clear only while the editor has a value', async ({ page }, info) => {
  await exerciseConsumers(page, info, [{
    id: 'input-group', params: { value: '', start: 'none', end: 'clear' },
    async verify(page) {
      const field = page.getByRole('textbox')
      const clear = page.getByRole('button', { name: 'Clear', exact: true })
      await expect(clear).toBeDisabled()
      await field.press('Tab')
      await expect(clear).not.toBeFocused()
      await field.fill('sample.test')
      await expect(clear).toBeEnabled()
      await field.fill('')
      await expect(clear).toBeDisabled()
      await field.fill('sample.test')
      await clear.press('Enter')
      await expect(field).toHaveValue('')
      await expect(field).toBeFocused()
      await expect(clear).toBeDisabled()
    },
  }], 'en', ['vanilla'])
})

for (const control of ['input', 'textarea']) {
  test('copied Vanilla Field keeps native attributes and actions for ' + control, async ({ page }, info) => {
    const scenarios = ['readonly', 'disabled', 'editable'].map((state): ConsumerCase => ({
      id: 'fields',
      params: {
        control, trailing: 'clear', value: 'Audit', disabled: String(state === 'disabled'), readonly: String(state === 'readonly'),
        required: 'true', placeholder: 'Example note', error: 'Audit error', hint: 'Audit hint',
        limitLength: 'true', maxlength: '8', counter: 'text',
      },
      async verify(page) {
        const field = page.getByRole('textbox')
        await expect(field).toHaveValue('Audit')
        await expect(field).toHaveJSProperty('disabled', state === 'disabled')
        await expect(field).toHaveJSProperty('readOnly', state === 'readonly')
        if (control === 'input') {
          const clear = page.getByRole('button', { name: 'Clear field' })
          if (state !== 'editable') {
            await expect(clear).toBeDisabled()
            await page.keyboard.press('Tab')
            await expect(clear).not.toBeFocused()
          } else {
            await clear.press('Space')
            await expect(field).toHaveValue('')
            await expect(field).toBeFocused()
          }
        } else {
          await expect(field).toHaveJSProperty('required', true)
          await expect(field).toHaveAttribute('placeholder', 'Example note')
          await expect(field).toHaveAttribute('maxlength', '8')
          await expect(field).toHaveAttribute('aria-invalid', 'true')
          await expect(field).toHaveAccessibleDescription(/Audit error.*5 \/ 8/)
          if (state === 'editable') {
            await field.fill('')
            expect(await field.evaluate(el => (el as HTMLTextAreaElement).validity.valueMissing)).toBe(true)
            await field.pressSequentially('123456789')
            await expect(field).toHaveValue('12345678')
            await expect(field).toHaveAccessibleDescription(/Audit error.*8 \/ 8/)
          }
        }
      },
    }))
    await exerciseConsumers(page, info, scenarios, 'en', ['vanilla'])
  })
}

test('native choices retain selections across presentation changes', async ({ page }) => {
  const preview = page.locator('.preview-example')
  const inspector = page.locator('.playground-inspector')
  const label = inspector.locator('input[id$="-label"]')
  for (const mode of ['single', 'multiple']) {
    await page.goto('/?renderer=vanilla&mode=' + mode + '#choice-chips')
    const choice = (name: string) => preview.getByRole(mode === 'single' ? 'radio' : 'button', { name, exact: true })
    const spring = choice('Spring')
    await spring.press('Space')
    if (mode === 'multiple') await choice('Bounce').press('Enter')
    const selected = async () => {
      await expect(spring).toHaveAttribute(mode === 'single' ? 'aria-checked' : 'aria-pressed', 'true')
      if (mode === 'multiple') await expect(preview.locator('[aria-pressed=true]')).toHaveCount(3)
    }
    await selected()
    const group = preview.locator('.palm-ui-choice-chips')
    const variant = inspector.getByRole('combobox', { name: 'variant', exact: true })
    for (const value of ['soft', 'solid']) {
      await variant.click()
      await page.getByRole('option', { name: value, exact: true }).click()
      await expect(group).toHaveAttribute('data-variant', value)
      await selected()
    }
    await label.fill('Custom choices')
    await expect(group).toHaveAccessibleName('Custom choices')
    await selected()
    await inspector.getByRole('switch', { name: 'animate', exact: true }).press('Space')
    await expect(page).toHaveURL(/animate=false/)
    await selected()
  }
  for (const example of ['short', 'long']) {
    await page.goto('/?renderer=vanilla&example=' + example + '#category-picker')
    const music = preview.getByRole('radio', { name: 'Музыка' })
    await music.press('Space')
    for (const name of ['Custom categories', 'Категории видео']) {
      await label.fill(name)
      await expect(preview.getByRole('radiogroup')).toHaveAccessibleName(name)
      await expect(music).toHaveAttribute('aria-checked', 'true')
    }
  }
})

test('native category arrows control their viewport without changing selection', async ({ page }, info) => {
  async function check(scope: Locator) {
    const viewport = scope.locator('.palm-ui-category-picker__viewport')
    const arrows = scope.locator('.palm-ui-category-picker__arrow')
    const selected = scope.getByRole('radio').first()
    await expect(viewport).toHaveAttribute('id', /.+/)
    for (const arrow of await arrows.all()) await expect(arrow).toHaveAttribute('aria-controls', (await viewport.getAttribute('id'))!)
    await expect(arrows).toHaveCount(2)
    await arrows.last().press('Enter')
    await expect.poll(() => viewport.evaluate(el => el.scrollLeft)).toBeGreaterThan(0)
    await expect(selected).toHaveAttribute('aria-checked', 'true')
    await expect(arrows.first()).toBeVisible()
  }
  await page.goto('/?renderer=vanilla&example=long#category-picker')
  await check(page.locator('.preview-example'))
  await exerciseConsumers(page, info, [{
    id: 'category-picker', params: { example: 'long' },
    async verify(page) {
      await page.locator('main').evaluate(el => { el.style.maxWidth = '320px' })
      await check(page.locator('main'))
    },
  }], 'en', ['vanilla'])
})

for (const renderer of ['vue', 'vanilla']) {
  test('category scroll recovers focus when the edge choice cannot receive it in ' + renderer, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/?renderer=' + renderer + '&example=long#category-picker')
    const picker = page.locator('.preview-example .palm-ui-category-picker')
    const viewport = picker.locator('.palm-ui-category-picker__viewport')
    const right = picker.locator('.palm-ui-category-picker__edge--right button')
    const choices = viewport.locator('[role="radio"]')
    await expect(choices.first()).toHaveAttribute('aria-checked', 'true')
    await picker.evaluate(element => { (element as HTMLElement).style.maxInlineSize = '360px' })
    await choices.last().evaluate(element => { (element as HTMLElement).style.visibility = 'hidden' })
    await expect(right).toBeVisible()
    // Place the viewport a single step from its physical end, then use a real keyboard action.
    await viewport.evaluate(element => { element.scrollLeft = element.scrollWidth - element.clientWidth - 80 })
    await right.focus()
    await expect(right).toBeFocused()
    await page.keyboard.press('Space')
    await expect(choices.nth(-2)).toBeFocused()
    await expect(choices.first()).toHaveAttribute('aria-checked', 'true')
  })

  test('switch thumb follows HTML direction overrides in ' + renderer, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/?renderer=' + renderer + '&value=false#switcher')
    const input = page.locator('.preview-example .palm-ui-switch__input').first()
    await expect(input).not.toBeChecked()
    await input.evaluate(element => {
      element.closest('label')!.dir = 'ltr'
      element.closest('.preview-example')!.setAttribute('dir', 'rtl')
    })
    await input.press('Space')
    await expect(input).toBeChecked()
    const travel = () => input.evaluate(element => {
      const transform = getComputedStyle(element, '::before').transform
      return new DOMMatrixReadOnly(transform).m41
    })
    await expect.poll(travel).toBeGreaterThan(0)
    await input.evaluate(element => { (element as HTMLInputElement).dir = 'rtl' })
    await expect.poll(travel).toBeLessThan(0)
    await expect(input).toBeFocused()
  })
}

test('native NPS group describes both endpoints only for the full scale', async ({ page }, info) => {
  const scenarios = ['nps','compact'].map((variant): ConsumerCase => ({
    id: 'rating-picker', params: { variant, minLabel: 'Very unlikely', maxLabel: 'Very likely' },
    async verify(page) {
      const group = page.locator('.palm-ui-rating-picker').getByRole('radiogroup')
      await expect(group).toHaveAccessibleDescription(variant === 'nps' ? 'Very unlikely Very likely' : '')
      await group.getByRole('radio').first().press('Space')
      await expect(group.getByRole('radio').first()).toHaveAttribute('aria-checked', 'true')
    },
  }))
  for (const scenario of scenarios) {
    await page.goto('/?' + new URLSearchParams({ ...scenario.params, renderer: 'vanilla' }) + '#rating-picker')
    await scenario.verify(page)
  }
  await exerciseConsumers(page, info, scenarios, 'en', ['vanilla'])
})

test('English TreeView keeps lazy and virtual labels in both consumers', async ({ page }, info) => {
  async function check(scope: Locator) {
    const item = (name: string) => scope.getByRole('treeitem', { name, exact: true })
    const branch = item('Additional files')
    await expect(branch).toBeAttached()
    await branch.press('ArrowRight')
    await expect(item('Guide')).toBeAttached()
    await expect(item('Examples')).toBeAttached()
    await branch.press('End')
    await expect(item('File 250')).toBeFocused()
  }
  const params = { lazyLoad: 'true', virtualized: 'true', searchable: 'true' }
  await page.addInitScript(() => localStorage.setItem('palmui.gallery-preferences', JSON.stringify({ language: 'en' })))
  for (const renderer of ['vanilla', 'vue']) {
    await page.goto('/?' + new URLSearchParams({ ...params, renderer }) + '#tree-view')
    await check(page.locator('.preview-example'))
  }
  await exerciseConsumers(page, info, [{ id: 'tree-view', params, verify: p => check(p.locator('main')) }], 'en')
})

test('copied Vanilla TreeView skips Clear before a search and after clearing it', async ({ page }, info) => {
  await exerciseConsumers(page, info, ['true', 'false'].map((virtualized): ConsumerCase => ({
    id: 'tree-view', params: { searchable: 'true', virtualized },
    async verify(page) {
      const field = page.getByRole('searchbox')
      const clear = page.locator('[data-demo="clear-search"]')
      const empty = async () => {
        await expect(field).toHaveValue('')
        await expect(clear).toBeHidden()
        await field.press('Tab')
        await expect(clear).not.toBeFocused()
      }
      await empty()
      await field.fill('zzzz-unmatched')
      await expect(clear).toBeVisible()
      await field.press('Tab')
      await expect(clear).toBeFocused()
      await page.keyboard.press('Space')
      await expect(field).toBeFocused()
      await empty()
    },
  })), 'ru', ['vanilla'])
})

test('RouteProgress transfers focus between the available commands', async ({ page }, info) => {
  const params = { value: '35', delay: '150', finishDelay: '150' }
  async function check(scope: Locator, ru: boolean) {
    const start = scope.getByRole('button', { name: ru ? 'Начать загрузку' : 'Start loading' })
    const finish = scope.getByRole('button', { name: ru ? 'Завершить загрузку' : 'Finish loading' })
    const bar = scope.page().getByRole('progressbar')
    await expect(start).toBeEnabled()
    await expect(finish).toBeDisabled()
    await start.press('Enter')
    await expect(finish).toBeFocused()
    await expect(start).toBeDisabled()
    await expect(bar).toHaveAttribute('aria-valuenow', '35')
    await scope.page().keyboard.press('Space')
    await expect(start).toBeFocused()
    await expect(finish).toBeDisabled()
    await expect(bar).toHaveCount(0)
  }
  for (const renderer of ['vanilla', 'vue']) {
    await page.goto('/?' + new URLSearchParams({ ...params, renderer, delay: '0', finishDelay: '0' }) + '#route-progress')
    await check(page.locator('.preview-example'), true)
  }
  await exerciseConsumers(page, info, [{ id: 'route-progress', params, verify: p => check(p.locator('main'), false) }], 'en')
})

async function verifyBreadcrumbDialog(scope: Locator, language: 'en' | 'ru') {
  const en = language === 'en'
  // Exercise an enclosing consumer's ordinary bubbling keydown listener.
  await scope.evaluate(root => {
    const dialog = document.createElement('dialog')
    root.before(dialog)
    dialog.append(root)
    dialog.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !event.defaultPrevented) dialog.close('outer-escape')
    })
    dialog.showModal()
  })
  const dialog = scope.locator('..')
  const summary = scope.locator('summary')
  const links = scope.locator('details').getByRole('link')
  await expect(summary).toHaveAccessibleName(en ? 'Show hidden sections' : 'Показать скрытые разделы')
  await summary.press('Escape')
  await expect(dialog).toHaveJSProperty('returnValue', 'outer-escape')
  await dialog.evaluate(element => {
    const host = element as HTMLDialogElement
    host.returnValue = ''
    host.showModal()
  })
  await summary.press('Space')
  await expect(summary).toHaveAttribute('aria-expanded', 'true')
  await expect(links).toHaveText(en ? ['Documentation', 'Buttons'] : ['Документация', 'Кнопки'])
  await links.first().press('Escape')
  await expect(summary).toHaveAttribute('aria-expanded', 'false')
  await expect(summary).toBeFocused()
  await expect(dialog).toHaveJSProperty('open', true)
  await summary.press('Escape')
  await expect(dialog).toHaveJSProperty('returnValue', 'outer-escape')
  await expect(dialog).toHaveJSProperty('open', false)
}

for (const renderer of ['vue', 'vanilla']) {
  test('breadcrumb only handles Escape while open in ' + renderer, async ({ page }) => {
    await page.goto('/?variant=dropdown&renderer=' + renderer + '#breadcrumb')
    const preview = page.locator('.preview-example')
    await expect(preview.locator('summary')).toBeVisible()
    await verifyBreadcrumbDialog(preview, 'ru')
  })
}

test('copied Collapsible restores focus to its host when the trigger is hidden', async ({ page }, info) => {
  await exerciseConsumers(page, info, [{
    id: 'collapsible',
    params: { open: 'true', animate: 'false' },
    async verify(page) {
      const section = page.locator('.palm-ui-collapsible')
      const trigger = section.locator('.palm-ui-disclosure__trigger')
      const input = section.getByRole('textbox')
      await input.focus()
      await expect(input).toBeFocused()
      // Programmatic activation closes the panel while focus is still inside it.
      await trigger.evaluate(element => {
        const button = element as HTMLButtonElement
        button.style.visibility = 'hidden'
        button.click()
      })
      await expect(trigger).toHaveAttribute('aria-expanded', 'false')
      await expect(section).toBeFocused()
    },
  }], 'en')
})

for (const language of ['ru', 'en'] as const) {
  const en = language === 'en'
  test('localized Field and OTP announcements and text-mode Currency in ' + language, async ({ page }, info) => {
    const scenarios: ConsumerCase[] = [{
      id: 'fields',
      params: { control: 'textarea', limitLength: 'true', maxlength: '8', counter: 'text', value: '' },
      async verify(page) {
        const status = page.locator('.palm-ui-field-counter').getByRole('status')
        const field = page.locator('.palm-ui-field').filter({ has: status }).getByRole('textbox')
        await field.pressSequentially('123456789')
        await expect(field).toHaveValue('12345678')
        await expect(field).toHaveAccessibleDescription(/8 \/ 8/)
        await expect(status).toHaveText(en ? 'Character limit reached: 8.' : 'Достигнут лимит: 8 символов.')
        await field.press('Backspace')
        await expect(field).toHaveAccessibleDescription(/7 \/ 8/)
        await expect(status).toBeEmpty()
      },
    }, {
      id: 'currency',
      params: { currency: 'USD', locale: 'en-US', steppers: 'none', value: '-1.25', step: '0.25' },
      async verify(page) {
        const currency = page.locator('.palm-ui-currency-input')
        const input = currency.getByRole('textbox')
        await expect(currency.getByRole('button')).toHaveCount(0)
        await expect(input).toHaveAccessibleDescription(en ? 'Currency: USD.' : 'Валюта: USD.')
        await input.press('ArrowUp')
        await expect(input).toHaveValue('-1.25')
        await input.press('ArrowDown')
        await expect(input).toHaveValue('-1.25')
        await expect(input).not.toHaveAttribute('aria-valuenow')
      },
    }, ...(['success', 'error'] as const).map((status): ConsumerCase => ({
      id: 'otp-input',
      params: { status, length: '4', value: '12' },
      async verify(page) {
        const otp = page.locator('.palm-ui-otp-input')
        const cells = otp.getByRole('textbox')
        await expect(cells).toHaveCount(4)
        await expect(cells.first()).toHaveAccessibleName(en ? /Character 1 of 4$/ : /Символ 1 из 4$/)
        await expect(cells.last()).toHaveAccessibleName(en ? /Character 4 of 4$/ : /Символ 4 из 4$/)
        await expect(otp.getByRole('status')).toHaveText(status === 'success'
          ? (en ? 'Code accepted.' : 'Код принят.')
          : (en ? 'Check the verification code.' : 'Проверьте код подтверждения.'))
      },
    }))]
    await page.addInitScript(lang => localStorage.setItem('palmui.gallery-preferences', JSON.stringify({ language: lang })), language)
    test.setTimeout(180000)
    for (const scenario of scenarios) {
      for (const renderer of ['vue', 'vanilla']) {
        await page.goto('/?' + new URLSearchParams({ ...scenario.params, renderer }) + '#' + scenario.id)
        await scenario.verify(page)
      }
    }
    await exerciseConsumers(page, info, scenarios, language)
  })

  test('localized selector names in copied Vue form examples in ' + language, async ({ page }, info) => {
    const options = en ? 'Options' : 'Список опций'
    await exerciseConsumers(page, info, [{
      id: 'input-group',
      params: { start: 'select', value: 'sample.test' },
      async verify(page) {
        const protocol = page.getByRole('combobox', { name: en ? 'Protocol' : 'Протокол' })
        await protocol.press('Enter')
        await expect(page.getByRole('listbox', { name: options })).toBeVisible()
        await page.getByRole('option', { name: 'http://' }).click()
        await expect(protocol).toBeFocused()
        await protocol.press('Enter')
        await expect(page.getByRole('listbox', { name: options })).toBeVisible()
        await expect(page.getByRole('textbox')).toHaveValue('sample.test')
      },
    }, {
      id: 'email-input',
      params: { variant: 'combined', value: 'audit@example.test', domains: 'example.test, sample.test' },
      async verify(page) {
        const domain = page.getByRole('combobox', { name: en ? 'Email domain' : 'Домен email', exact: true })
        const input = page.locator('.palm-ui-email-input__text')
        const describe = (value: string) => en ? 'Part of the address before @. Domain: ' + value + '.' : 'Часть адреса до @. Домен: ' + value + '.'
        await expect(input).toHaveAccessibleDescription(describe('example.test'))
        await domain.press('Enter')
        await expect(page.getByRole('listbox', { name: options })).toBeVisible()
        await page.getByRole('option', { name: /sample\.test/ }).click()
        await expect(input).toHaveAccessibleDescription(describe('sample.test'))
      },
    }, {
      id: 'phone-input',
      params: { variant: 'combined', country: 'ES', countryDisplay: 'code' },
      async verify(page) {
        const country = page.getByRole('combobox', { name: en ? /Country for phone number.*Spain/ : /Страна телефона.*Испания/ })
        await country.press('Enter')
        await expect(page.getByRole('listbox', { name: options })).toBeVisible()
      },
    }], language, ['vue'])
  })

  test('copied breadcrumb only handles Escape while open in ' + language, async ({ page }, info) => {
    await exerciseConsumers(page, info, [{
      id: 'breadcrumb', params: { variant: 'dropdown' },
      async verify(page) { await verifyBreadcrumbDialog(page.locator('#palm-example'), language) },
    }], language)
  })

  test('copied localized tabs and tooltips in ' + language, async ({ page }, info) => {
    const tooltip = (api: string): ConsumerCase => ({
      id: 'tooltip', params: { api, openDelay: '0' },
      async verify(page) {
        const button = page.getByRole('button')
        await expect(button).toHaveAccessibleName(en ? 'Show tooltip' : 'Показать подсказку')
        await button.focus()
        await expect(page.getByRole('tooltip')).toHaveText(en ? 'Available to team members' : 'Доступно участникам команды')
      },
    })
    await exerciseConsumers(page, info, [{
      id: 'tabs', params: { animateContent: 'false' },
      async verify(page) {
        const tabs = page.getByRole('tab')
        const panel = page.getByRole('tabpanel')
        await expect(panel.getByRole('heading')).toHaveText(en ? 'Project overview' : 'Обзор проекта')
        await expect(panel.getByRole('listitem')).toHaveText(en
          ? ['Vue components', 'Shared tokens', 'Keyboard navigation']
          : ['Компоненты Vue', 'Единые токены', 'Управление клавиатурой'])
        await tabs.first().press('ArrowRight')
        await expect(panel.getByRole('heading')).toHaveText(en ? 'Project settings' : 'Настройки проекта')
        await expect(panel.getByRole('paragraph')).toHaveText(en ? 'Choose how your workspace behaves.' : 'Выберите, как работает ваше пространство.')
        for (const name of en ? ['Notifications', 'Autosave'] : ['Уведомления', 'Автосохранение']) {
          const toggle = panel.getByRole('switch', { name, exact: true })
          await expect(toggle).toBeChecked()
          await toggle.press('Space')
          await expect(toggle).not.toBeChecked()
        }
        await tabs.nth(1).press('ArrowRight')
        await expect(panel.getByRole('heading')).toHaveText(en ? 'Change history' : 'История изменений')
        await expect(panel.getByRole('listitem')).toHaveText(en
          ? ['Added input components', 'Updated design tokens', 'Added keyboard navigation']
          : ['Добавлены компоненты ввода', 'Обновлены токены оформления', 'Настроена клавиатурная навигация'])
      },
    }, tooltip('component'), tooltip('directive')], language, ['vue'])
  })

  test('copied localized disclosure, currency and clear controls in ' + language, async ({ page }, info) => {
    await exerciseConsumers(page, info, [{
      id: 'collapsible', params: { open: 'true', animate: 'false' },
      async verify(page) {
        const input = page.getByRole('textbox')
        await expect(input).toHaveAccessibleName(en ? 'Project name' : 'Название проекта')
        const toggle = page.getByRole('button', { name: en ? 'Project settings' : 'Параметры проекта' })
        await toggle.press('Space')
        await expect(input).toBeHidden()
        await toggle.press('Enter')
        await expect(input).toBeVisible()
      },
    }, {
      id: 'swap-panel', params: { animate: 'false' },
      async verify(page) {
        const labels = en ? ['Euro', 'US dollar'] : ['Евро', 'Доллар США']
        const fields = page.locator('input:not([type=hidden])')
        const swap = page.getByRole('button')
        for (const [key, order] of [['', [0, 1]], ['Enter', [1, 0]], ['Space', [0, 1]]] as const) {
          if (key) await swap.press(key)
          for (const [index, original] of order.entries()) {
            await expect(fields.nth(index)).toHaveAccessibleName(labels[original])
            await expect(fields.nth(index)).toHaveValue(original ? /^125([.,]00)?$/ : /^100([.,]00)?$/)
          }
        }
      },
    }, {
      id: 'fields', params: { control: 'input', trailing: 'clear', value: 'Demo' },
      async verify(page) {
        const field = page.getByRole('textbox')
        await expect(field).toHaveValue('Demo')
        await page.getByRole('button', { name: en ? 'Clear field' : 'Очистить поле' }).press('Space')
        await expect(field).toHaveValue('')
        await expect(field).toBeFocused()
      },
    }], language, ['vue'])
  })
}
