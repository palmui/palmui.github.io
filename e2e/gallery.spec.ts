import { test, expect } from '@playwright/test'
import { readdirSync } from 'node:fs'
import { catalog } from '../src/data/catalog'

test('root hosts the original navigation and component collection', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#home-title')).toBeVisible()
  await page.goto('/#buttons')
  await expect(page.locator('.playground-main')).toBeVisible()
  await expect(page.locator('.sidebar-link[aria-current="location"]')).toHaveText('Button')
  await expect(page.locator('.playground-main')).toContainText('Button')
})
test('all catalog entries have a working root hash route', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/')
  for (const item of catalog) {
    await page.evaluate(id => { location.hash = id }, item.id)
    await expect(page.locator('.sidebar-link[aria-current="location"]'), item.id).toHaveAttribute('href', '#' + item.id)
    await expect(page.locator('.playground-main'), item.id).toContainText(item.title)
    await expect(page.locator('.preview-example > *').first(), item.id).toBeAttached()
  }
  expect(errors).toEqual([])
})
test('documentation and all Markdown API sources are published at root', async ({ page, request }) => {
  await page.goto('/#docs')
  await expect(page.locator('#docs-api')).toBeVisible()
  const links = await page.locator('#docs-api a[href^="/docs/components/"]').evaluateAll(anchors => anchors.map(a => a.getAttribute('href')!))
  const expected = readdirSync(new URL('../docs/components/', import.meta.url)).filter(name => name.endsWith('.md')).map(name => '/docs/components/' + name).sort()
  expect([...links].sort()).toEqual(expected)
  for (const url of links) {
    const response = await request.get(url)
    expect(response.ok(), url).toBe(true)
    expect(await response.text(), url).toMatch(/^#|^---/)
  }
})
test('modal and drawer routes use the independent adapter and native dialog', async ({ page }) => {
  for (const id of ['overlays', 'drawer']) {
    await page.goto('/#' + id)
    await expect(page.locator('.sidebar-link[aria-current="location"]')).toHaveAttribute('href', '#' + id)
    const buttons = page.locator('.playground-main button')
    const open = buttons.filter({ hasText: /^(Открыть|Open)/ }).first()
    await expect(open).toBeVisible()
    await open.click()
    const dialog = page.locator('dialog[open]')
    await expect(dialog).toHaveCount(1)
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
  }
})

test('Vanilla dialog and drawer are selectable, keep the same guard, and export independent JavaScript', async ({ page }) => {
  for (const id of ['overlays', 'drawer']) {
    await page.goto('/?renderer=vanilla#' + id)
    const preview = page.locator('[data-renderer="vanilla"]')
    await expect(preview).toBeVisible()
    await preview.getByRole('button').first().click()
    const dialog = page.locator('dialog[open]')
    await expect(dialog).toHaveCount(1)
    if (id === 'drawer') await expect(dialog).toHaveAttribute('data-side', 'right')
    await expect(dialog.getByRole('textbox')).toBeFocused()
    await dialog.getByRole('textbox').fill('Vanilla project')
    await dialog.getByRole('button', { name: 'Сохранить', exact: true }).click()
    await expect(dialog).toHaveCount(0)
    await page.getByRole('tab', { name: 'Код', exact: true }).click()
    await expect(page.locator('.playground-code')).toContainText('mountModalHost')
    await expect(page.locator('.playground-code')).not.toContainText('@/components/ui')
  }
  await page.goto('/?renderer=vanilla&preventClose=true#overlays')
  await page.locator('[data-renderer="vanilla"] button').first().click()
  const guarded = page.locator('dialog[open]')
  await expect(guarded).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(guarded).toHaveCount(1)
})

test('migrated presentation primitives render and generate package-based examples', async ({ page }) => {
  for (const [id, selector] of [
    ['avatar', '.palm-ui-avatar'],
    ['avatar-group', '.palm-ui-avatar-group'],
    ['progress', '.palm-ui-progress'],
    ['spinner', '.palm-ui-spinner'],
    ['feedback', '.palm-ui-badge'],
  ]) {
    await page.goto('/#' + id)
    await expect(page.locator('.sidebar-link[aria-current="location"]')).toHaveAttribute('href', '#' + id)
    await expect(page.locator('.preview-example ' + selector).first()).toBeVisible()
    await page.getByRole('tab', { name: 'Код', exact: true }).click()
    await expect(page.locator('.playground-code')).toContainText('@palmui/vue-primitives')
  }
})

test('shared progress styles preserve visible indeterminate state in reduced motion and forced colors', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'active' })
  await page.goto('/?indeterminate=true#progress')
  const fill = page.locator('.preview-example .palm-ui-progress__fill').first()
  await expect(fill).toBeVisible()
  expect(await fill.evaluate(el => getComputedStyle(el).animationName)).toBe('none')
  const ratio = await fill.evaluate(el => el.getBoundingClientRect().width / el.parentElement!.getBoundingClientRect().width)
  expect(ratio).toBeGreaterThan(0.3)
  expect(ratio).toBeLessThan(0.4)
  await page.goto('/?variant=spokes#spinner')
  const part = page.locator('.preview-example .palm-ui-spinner__part').first()
  await expect(part).toBeVisible()
  expect(await part.evaluate(el => getComputedStyle(el).animationName)).toBe('none')
})

test('button and breadcrumb playgrounds use independent package imports and preserve effects', async ({ page }) => {
  for (const [id, selector] of [
    ['buttons', '.palm-ui-button'],
    ['icon-buttons', '.palm-ui-button--icon'],
    ['breadcrumb', '.palm-ui-breadcrumb'],
  ]) {
    await page.goto('/#' + id)
    await expect(page.locator('.sidebar-link[aria-current="location"]')).toHaveAttribute('href', '#' + id)
    await expect(page.locator('.preview-example ' + selector).first()).toBeVisible()
    await page.getByRole('tab', { name: 'Код', exact: true }).click()
    await expect(page.locator('.playground-code')).toContainText('@palmui/vue-primitives')
    await expect(page.locator('.playground-code')).not.toContainText('@/components/ui')
  }
  await page.goto('/?effect=fill-right#buttons')
  const button = page.locator('.preview-example button[data-effect="fill-right"]').first()
  await expect(button).toBeVisible()
  expect(await button.evaluate(el => getComputedStyle(el, '::before').content)).not.toBe('none')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await button.evaluate(el => getComputedStyle(el, '::before').transitionDuration)).toBe('0s')
})

test('breadcrumb disclosure still closes on Escape and restores focus', async ({ page }) => {
  await page.goto('/?variant=dropdown#breadcrumb')
  const disclosure = page.locator('.preview-example .palm-ui-breadcrumb-disclosure')
  const trigger = disclosure.locator('summary')
  await trigger.click()
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  await disclosure.locator('ul a').first().focus()
  await page.keyboard.press('Escape')
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await expect(trigger).toBeFocused()
})

test('Palm UI brand mark preserves the emblem, adapts the lettering and keeps its aspect ratio', async ({ page }) => {
  await page.goto('/')
  const logo = page.locator('.gallery-header .gallery-wordmark')
  await expect(logo).toBeVisible()
  await expect(logo).toHaveAttribute('viewBox', '106 76 1922 579')
  await expect(logo.locator('[data-brand-part="rosette"]')).toHaveCSS('fill', 'rgb(254, 199, 35)')
  await expect(logo.locator('[data-brand-part="palm"]')).toHaveCSS('fill', 'rgb(16, 16, 16)')
  await expect(logo.locator('[data-brand-part^="letter-"]')).toHaveCount(6)
  for (const theme of ['midnight', 'graphite', 'ember', 'slate', 'carbon', 'smoke', 'porcelain', 'paper']) {
    await page.locator('.gallery-root').evaluate((el, theme) => el.setAttribute('data-palm-theme', theme), theme)
    const metrics = await logo.evaluate(el => {
      const bounds = el.getBoundingClientRect()
      const canvas = getComputedStyle(document.querySelector('.gallery-header')!)
      const lettering = [...el.querySelectorAll('[data-brand-part^="letter-"]')].map(path => getComputedStyle(path).fill)
      return { ratio: bounds.width / bounds.height, foreground: getComputedStyle(el).color, surface: canvas.backgroundColor, lettering }
    })
    expect(metrics.ratio).toBeCloseTo(1922 / 579, 2)
    expect(metrics.foreground).not.toBe(metrics.surface)
    expect(metrics.lettering).toEqual(Array(6).fill(metrics.foreground))
    await expect(logo.locator('[data-brand-part="rosette"]')).toHaveCSS('fill', 'rgb(254, 199, 35)')
    await expect(logo.locator('[data-brand-part="palm"]')).toHaveCSS('fill', 'rgb(16, 16, 16)')
  }
  for (const width of [320, 390, 500, 560, 561, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await expect(logo).toBeVisible()
    expect(await page.locator('.gallery-header').evaluate(header => {
      const bounds = header.getBoundingClientRect()
      const elements = header.querySelectorAll('.gallery-wordmark, [data-nav-trigger], .palm-ui-nav-menu__actions')
      return [...elements].every(element => {
        const rect = element.getBoundingClientRect()
        return rect.width > 0 && rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1 &&
          rect.top >= bounds.top - 1 && rect.bottom <= bounds.bottom + 1
      })
    }), 'Header overflow at ' + width + 'px').toBe(true)
  }
  await page.goto('/#buttons')
  const sidebar = page.locator('.gallery-sidebar .gallery-wordmark')
  await expect(sidebar).toBeAttached()
  await expect(sidebar.locator('[data-brand-part="rosette"]')).toHaveCSS('fill', 'rgb(254, 199, 35)')
  await expect(sidebar.locator('[data-brand-part="palm"]')).toHaveCSS('fill', 'rgb(16, 16, 16)')
})

test('form, select and popup playgrounds generate independent package imports', async ({ page }) => {
  for (const [id, name] of [
    ['fields', 'forms'], ['input-group', 'forms'], ['numbers', 'forms'],
    ['select', 'select'], ['popover', 'popover'], ['dropdown-menu', 'popover'], ['tooltip', 'popover'],
  ]) {
    await page.goto('/#' + id)
    await expect(page.locator('.sidebar-link[aria-current="location"]')).toHaveAttribute('href', '#' + id)
    await expect(page.locator('.preview-example > *').first()).toBeAttached()
    await page.getByRole('tab', { name: 'Код', exact: true }).click()
    await expect(page.locator('.playground-code')).toContainText('@palmui/vue-' + name)
  }
})

test('navigation, disclosure, choice and slider playgrounds import public adapters', async ({ page }) => {
  for (const [id, family] of [
    ['tabs', 'navigation'], ['top-menu', 'navigation'], ['pagination', 'navigation'], ['tree-view', 'navigation'],
    ['collapsible', 'disclosure'], ['accordion', 'disclosure'], ['choice-chips', 'choice'], ['category-picker', 'choice'], ['rating-picker', 'choice'],
    ['tone-picker', 'choice'], ['slider', 'slider'], ['search-input', 'forms'],
  ]) {
    await page.goto('/#' + id)
    await expect(page.locator('.sidebar-link[aria-current="location"]')).toHaveAttribute('href', '#' + id)
    await expect(page.locator('.preview-example > *').first()).toBeAttached()
    await page.getByRole('tab', { name: 'Код', exact: true }).click()
    await expect(page.locator('.playground-code')).toContainText('@palmui/vue-' + family)
    if (family !== 'forms') await expect(page.locator('.playground-code')).toContainText('@palmui/' + family + '/styles.css')
  }
})


test('compound field playgrounds import the independent forms adapter', async ({ page }) => {
 for (const id of ['email-input','phone-input','otp-input','password-input']) {
  await page.goto('/#' + id)
  await expect(page.locator('.sidebar-link[aria-current="location"]')).toHaveAttribute('href', '#' + id)
  await expect(page.locator('.preview-example input').first()).toBeAttached()
  await page.getByRole('tab', {name:'Код',exact:true}).click()
  await expect(page.locator('.playground-code')).toContainText('@palmui/vue-forms')
 }
})

test('native families mount without Vue component instances and generate runnable native code', async ({page}) => {
  for (const [id,family,api] of [
    ['tabs','navigation','mountTabs'],['pagination','navigation','mountPagination'],['tree-view','navigation','mountTreeView'],['top-menu','navigation','mountResponsiveNavMenu'],
    ['collapsible','disclosure','mountCollapsible'],['accordion','disclosure','mountAccordion'],
    ['choice-chips','choice','mountChoiceChips'],['category-picker','choice','mountCategoryPickerScroll'],['rating-picker','choice','mountRatingPicker'],['tone-picker','choice','mountRadioChoices'],
    ['slider','slider','mountTrackSlider'],
  ]) {
    await page.goto('/?renderer=vanilla#'+id)
    const preview=page.locator('.preview-example [data-renderer="vanilla"]')
    await expect(preview).toBeAttached()
    await expect(preview.locator('button,input,[role="treeitem"]').first()).toBeAttached()
    await page.getByRole('tab',{name:'Код',exact:true}).click()
    await expect(page.locator('.playground-code')).toContainText('@palmui/'+family)
    await expect(page.locator('.playground-code')).toContainText(api)
    await expect(page.locator('.playground-code')).not.toContainText('@palmui/vue-')
  }
})
test('native disclosure and choice playgrounds respond to keyboard and pointer',async({page})=>{
  await page.goto('/?renderer=vanilla#collapsible')
  const preview=page.locator('.preview-example [data-renderer="vanilla"]')
  const trigger=preview.getByRole('button').first()
  await expect(trigger).toHaveAttribute('aria-expanded','false')
  await trigger.click();await expect(trigger).toHaveAttribute('aria-expanded','true')
  await page.goto('/?renderer=vanilla#choice-chips')
  const spring=preview.getByRole('button',{name:'Spring'})
  await expect(spring).toHaveAttribute('aria-pressed','false')
  await spring.click();await expect(spring).toHaveAttribute('aria-pressed','true')
})

test('native select and popup playgrounds use independent DOM packages',async({page})=>{
  for(const [id,family,api] of [
    ['select','select','mountSelect'],['dropdown-menu','popover','mountDropdownMenu'],['popover','popover','mountPopover'],['tooltip','popover','mountTooltip'],
  ]){
    await page.goto('/?renderer=vanilla#'+id)
    const preview=page.locator('.preview-example [data-renderer="vanilla"]')
    await expect(preview.locator('button').first()).toBeVisible()
    await page.getByRole('tab',{name:'Код',exact:true}).click()
    await expect(page.locator('.playground-code')).toContainText('@palmui/'+family)
    await expect(page.locator('.playground-code')).toContainText(api)
    await expect(page.locator('.playground-code')).not.toContainText('@palmui/vue-')
  }
})
test('native select, dropdown and popover are operable in the production gallery',async({page})=>{
  await page.goto('/?renderer=vanilla#select')
  const preview=page.locator('.preview-example [data-renderer="vanilla"]')
  const select=preview.getByRole('combobox',{name:'Выберите раздел',exact:true})
  await select.click();await preview.getByRole('option',{name:'Дизайн',exact:true}).click()
  await expect(select).toContainText('Дизайн')
  await page.goto('/?renderer=vanilla#dropdown-menu')
  const trigger=preview.getByRole('button',{name:'Действия',exact:false})
  await trigger.click();await preview.getByRole('menuitem',{name:'Переименовать'}).click()
  await expect(page.locator('.gallery-toast')).toContainText('Переименовать')
  await expect(trigger).toBeFocused()
  await page.goto('/?renderer=vanilla#popover')
  await preview.getByRole('button',{name:'Настроить вид',exact:false}).click()
  await expect(preview.getByRole('dialog')).toBeVisible()
  await preview.getByRole('switch',{name:'Компактные строки'}).click()
  await expect(preview.locator('output')).toContainText('Компактная плотность')
  await page.keyboard.press('Escape');await expect(preview.getByRole('dialog')).toBeHidden()
  await page.goto('/?renderer=vanilla&openDelay=0#tooltip')
  await preview.getByRole('button',{name:'Показать подсказку'}).focus()
  await expect(page.getByRole('tooltip')).toBeVisible()
  await page.keyboard.press('Escape');await expect(page.getByRole('tooltip')).toBeHidden()
})

test('native navigation supports a real mobile drawer and inline mode',async({page})=>{
  await page.goto('/?renderer=vanilla&mobileBreakpoint=10000#top-menu')
  const preview=page.locator('.preview-example [data-renderer="vanilla"]'),toggle=preview.locator('[data-demo="toggle"]')
  await expect(toggle).toBeVisible();await toggle.click()
  const drawer=preview.locator('dialog')
  await expect(drawer).toBeVisible();expect(await drawer.evaluate(el=>el.matches(':modal'))).toBe(true)
  await drawer.locator('[data-demo="trigger-0"]').click()
  await expect(drawer.locator('[data-demo="panel-0"]')).toBeVisible()
  await page.keyboard.press('Escape');await expect(drawer.locator('[data-demo="panel-0"]')).toBeHidden()
  await page.keyboard.press('Escape');await expect(drawer).toBeHidden();await expect(toggle).toBeFocused()
  await page.goto('/?renderer=vanilla&mobileBreakpoint=10000&modal=false#top-menu')
  await toggle.click();await expect(preview.locator('[data-demo="inline"]')).toBeVisible()
  await expect(preview.locator('dialog')).toBeHidden()
  await page.keyboard.press('Escape');await expect(preview.locator('[data-demo="inline"]')).toBeHidden()
})
test('both tree renderers exercise lazy loading and virtual rows',async({page})=>{
  for(const renderer of ['vue','vanilla']){
    await page.goto('/?renderer='+renderer+'&lazyLoad=true&virtualized=true#tree-view')
    const tree=page.locator('.preview-example [role="tree"]')
    await expect(tree).toHaveAttribute('data-virtual')
    expect(await tree.getByRole('treeitem').count()).toBeLessThan(40)
    const branch=tree.getByRole('treeitem',{name:'Дополнительные файлы',exact:true})
    await branch.focus();await page.keyboard.press('ArrowRight')
    await expect(tree.getByRole('treeitem',{name:'Руководство',exact:true})).toBeAttached()
    await branch.focus();await page.keyboard.press('End')
    await expect(tree.getByRole('treeitem',{name:'Файл 250',exact:true})).toBeFocused()
    await page.getByRole('tab',{name:'Код',exact:true}).click()
    await expect(page.locator('.playground-code')).toContainText('loadChildren')
    await expect(page.locator('.playground-code')).toContainText('320')
  }
})

test('native compound forms generate independent runnable examples',async({page})=>{
  for(const [id,api] of [
    ['otp-input','mountOtpField'],['email-input','mountEmailInput'],['phone-input','mountPhoneInput'],['currency','mountCurrencyInput'],['password-input','mountPasswordField'],
  ]){
    await page.goto('/?renderer=vanilla#'+id)
    const preview=page.locator('.preview-example [data-renderer="vanilla"]')
    await expect(preview.locator('input:not([type=hidden]):visible').first()).toBeVisible()
    await page.getByRole('tab',{name:'Код',exact:true}).click()
    await expect(page.locator('.playground-code')).toContainText('@palmui/forms')
    await expect(page.locator('.playground-code')).toContainText(api)
    await expect(page.locator('.playground-code')).not.toContainText('@palmui/vue-')
  }
})
test('native form playgrounds are operable, and password is never copied into URL or source',async({page})=>{
  const preview=page.locator('.preview-example [data-renderer="vanilla"]')
  await page.goto('/?renderer=vanilla&length=4#otp-input')
  await preview.locator('input.palm-ui-otp-input__native[data-index="0"]').fill('１２٣۴')
  await expect(preview.locator('input[type=hidden]')).toHaveValue('1234')
  await page.goto('/?renderer=vanilla&variant=combined#email-input')
  await preview.locator('[data-demo="input"]').fill('Case@EXAMPLE.com')
  await expect(preview.locator('input[type=hidden]')).toHaveValue('Case@example.com')
  await page.goto('/?renderer=vanilla&variant=plain&country=US&value=%2B14155552671#phone-input')
  await expect(preview.locator('input[type=hidden]')).toHaveValue('+14155552671')
  await page.goto('/?renderer=vanilla&locale=en-US&currency=USD&value=1&step=0.1&steppers=end#currency')
  const amount=preview.getByRole('spinbutton')
  await amount.focus();await page.keyboard.press('ArrowUp')
  await expect(preview.locator('input[type=hidden]')).toHaveValue('1.1')
  await page.goto('/?renderer=vanilla&showStrength=false#password-input')
  const password='local-preview-password-123'
  await preview.locator('input[type=password]').fill(password)
  await preview.locator('button.palm-ui-password-input__toggle').click()
  const revealed = preview.locator('.palm-ui-password-input .palm-ui-input')
  await expect(revealed).toHaveAttribute('type','text')
  await expect(revealed).toHaveValue(password)
  expect(page.url()).not.toContain(password)
  await page.getByRole('tab',{name:'Код',exact:true}).click()
  await expect(page.locator('.playground-code')).not.toContainText(password)
})

test('native navigation restores current-path highlighting and the shared pill indicator',async({page})=>{
  await page.goto('/?renderer=vanilla&mobileBreakpoint=0&currentPath=%23buttons&indicator=pill#top-menu')
  const preview=page.locator('.preview-example [data-renderer="vanilla"]'),root=preview.locator('[data-demo="nav"]')
  await expect(root).toHaveAttribute('data-indicator','pill')
  await expect(root.locator('[data-demo="trigger-0"]')).toHaveAttribute('data-active')
  await expect(root.locator('[data-nav-href="#buttons"]')).toHaveAttribute('aria-current','page')
  await expect(root.locator('[data-demo="indicator"]')).toBeVisible()
  expect(await root.locator('[data-demo="indicator"]').evaluate(el=>parseFloat(el.style.getPropertyValue('--palm-nav-width')))).toBeGreaterThan(0)
  await page.getByRole('tab',{name:'Код',exact:true}).click()
  await expect(page.locator('.playground-code')).toContainText('currentPath')
  await expect(page.locator('.playground-code')).toContainText('indicatorElement')
})

test('native typeahead select renders custom option content and aligns the selected row',async({page})=>{
  await page.goto('/?renderer=vanilla&variant=typeahead&optionIcon=true#select')
  const preview=page.locator('.preview-example [data-renderer="vanilla"]'),combo=preview.getByRole('combobox',{name:'Выберите раздел',exact:true})
  await combo.click();const row=preview.locator('[role="option"]:not([data-empty-option])').first();await expect(row).toContainText('◇')
  await row.click();await combo.click()
  const selected=preview.locator('[role="option"][aria-selected="true"]')
  await expect(selected).toBeVisible()
  await expect.poll(async()=>{const a=await combo.boundingBox(),b=await selected.boundingBox();return a&&b?Math.abs(a.y+a.height/2-b.y-b.height/2):Infinity;}).toBeLessThan(3)
  await page.keyboard.press('Escape')
})

test('Vue selection playgrounds import the independent package and keep accessible inputs', async ({ page }) => {
  for (const [id, selector] of [
    ['checkbox', '.palm-ui-checkbox__input'],
    ['radio', '.palm-ui-radio__input'],
    ['switcher', '.palm-ui-switch__input'],
  ]) {
    await page.goto('/#' + id)
    await expect(page.locator('.sidebar-link[aria-current="location"]')).toHaveAttribute('href', '#' + id)
    const control = page.locator('.preview-example ' + selector).first()
    await expect(control).toBeAttached()
    expect(await control.evaluate(el => (el as HTMLInputElement).type)).toBe(id === 'radio' ? 'radio' : 'checkbox')
    await page.getByRole('tab', { name: 'Код', exact: true }).click()
    await expect(page.locator('.playground-code')).toContainText('@palmui/vue-primitives')
    await expect(page.locator('.playground-code')).not.toContainText('@/components/ui')
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/?variant=bounce#checkbox')
  const box = page.locator('.preview-example .palm-ui-checkbox')
  await expect(box).toHaveAttribute('data-variant', 'bounce')
  await expect(box.locator('.palm-ui-checkbox__cover')).toHaveCSS('transition-property', 'scale')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(box.locator('.palm-ui-checkbox__cover')).toHaveCSS('transition-duration', '0s')
})


test('TagInput uses the extracted Vue adapter and the shared suggestions model', async ({page}) => {
  await page.goto('/#tag-input')
  const preview=page.locator('.preview-example .palm-ui-tag-input')
  const input=preview.locator('input.palm-ui-tag-input__draft')
  await expect(input).toBeVisible()
  await input.fill('vue')
  await input.press('Enter')
  await expect(preview.locator('.palm-ui-tag-input__chip')).toHaveCount(2)
  await input.fill('Pin')
  await preview.getByRole('option',{name:'Pinia'}).click()
  await expect(preview.locator('.palm-ui-tag-input__chip')).toHaveCount(3)
  await expect(preview.locator('.palm-ui-tag-input__label').last()).toHaveText('Pinia')
  await page.getByRole('tab',{name:'Код',exact:true}).click()
  await expect(page.locator('.playground-code')).toContainText('@palmui/vue-forms')
  await expect(page.locator('.playground-code')).toContainText('@palmui/forms/styles.css')
  await expect(page.locator('.playground-code')).not.toContainText('@/components/ui')
})

test('native inspector receives slider and disclosure updates without remounting the active controls',async({page})=>{
  await page.goto('/?renderer=vanilla&variant=elastic&value=40#slider')
  const preview=page.locator('.preview-example [data-renderer="vanilla"]'),input=preview.getByRole('slider')
  await expect(input).toHaveValue('40');await input.evaluate(el=>el.dataset.identity='retained')
  await input.focus();await page.keyboard.press('ArrowRight')
  await expect(input).toHaveValue('41');await expect(input).toBeFocused();await expect(input).toHaveAttribute('data-identity','retained')
  await expect.poll(()=>new URL(page.url()).searchParams.get('value')).toBe('41')
  await page.goto('/?renderer=vanilla#collapsible')
  const trigger=preview.getByRole('button').first()
  await trigger.evaluate(el=>el.dataset.identity='retained');await trigger.click()
  await expect(trigger).toHaveAttribute('aria-expanded','true');await expect(trigger).toHaveAttribute('data-identity','retained')
  await expect.poll(()=>new URL(page.url()).searchParams.get('open')).toBe('true')
})

test('native TagInput edits values without remounting and generates standalone imports', async ({page}) => {
  await page.goto('/?renderer=vanilla#tag-input')
  const preview=page.locator('.preview-example [data-renderer="vanilla"]')
  const field=preview.locator('.palm-ui-tag-input'), input=field.getByRole('combobox')
  await expect(input).toBeVisible()
  await expect(field.locator('.palm-ui-tag-input__chip')).toHaveCount(2)
  await input.evaluate(el=>el.dataset.identity='stable')
  await input.fill('Pin')
  await field.getByRole('option',{name:'Pinia'}).click()
  await expect(field.locator('.palm-ui-tag-input__chip')).toHaveCount(3)
  await expect(input).toHaveAttribute('data-identity','stable')
  await expect.poll(()=>new URL(page.url()).searchParams.getAll('value')).toEqual(['Vue','TypeScript','Pinia'])
  await input.fill('vue');await input.press('Enter')
  await expect(field.locator('.palm-ui-tag-input__chip')).toHaveCount(3)
  await input.fill('');await input.press('ArrowLeft');await page.keyboard.press('F2')
  const editor=field.locator('input.palm-ui-tag-input__editor:not(.palm-ui-tag-input__draft)')
  await expect(editor).toBeFocused();await editor.fill('JS');await editor.press('Enter')
  await expect(field.locator('.palm-ui-tag-input__label').last()).toHaveText('JS')
  await page.getByRole('tab',{name:'Код',exact:true}).click()
  await expect(page.locator('.playground-code')).toContainText('mountTagInput')
  await expect(page.locator('.playground-code')).toContainText('@palmui/forms')
  await expect(page.locator('.playground-code')).not.toContainText('@palmui/vue-')
})

test('native navigation previews retain content, motion controls and compact pagination icons',async({page})=>{
  await page.goto('/?renderer=vanilla&value=settings#tabs')
  const preview=page.locator('.preview-example [data-renderer="vanilla"]')
  const notifications=preview.getByRole('switch',{name:'Уведомления'})
  await expect(notifications).toBeChecked();await notifications.uncheck()
  await preview.getByRole('tab',{name:'Обзор',exact:true}).click()
  await expect(preview.getByRole('heading',{name:'Обзор проекта'})).toBeVisible()
  await preview.getByRole('tab',{name:'Настройки',exact:true}).click()
  await expect(notifications).not.toBeChecked()
  await page.getByRole('tab',{name:'Код',exact:true}).click()
  await expect(page.locator('.playground-code')).toContainText('animateContent')
  await page.goto('/?renderer=vanilla&variant=compact#pagination')
  const next=preview.getByRole('button',{name:'Далее',exact:true})
  await expect(next.locator('svg')).toBeVisible();await expect(next.locator('span')).toBeHidden()
  await expect(preview.getByRole('status')).toHaveText('Страница 3 из 12')
  await next.click();await expect(preview.getByRole('status')).toHaveText('Страница 4 из 12')
  await page.getByRole('tab',{name:'Код',exact:true}).click()
  await expect(page.locator('.playground-code')).toContainText('animated')
})
test('native chip marks and elastic grid match interactive preview state',async({page})=>{
  await page.goto('/?renderer=vanilla&variant=soft#choice-chips')
  const preview=page.locator('.preview-example [data-renderer="vanilla"]')
  const chip=preview.getByRole('button',{name:'Spring'})
  const selected=chip.locator('g[data-choice-mark="selected"]'),unselected=chip.locator('g[data-choice-mark="unselected"]')
  await expect(unselected).toBeVisible();await expect(unselected.locator('path')).toHaveCount(2)
  await expect(selected).toBeHidden();await expect(chip).not.toHaveAttribute('data-selected')
  await chip.click()
  await expect(selected).toBeVisible();await expect(unselected).toBeHidden()
  await expect(chip).toHaveAttribute('data-selected','')
  await chip.click()
  await expect(unselected).toBeVisible();await expect(selected).toBeHidden()
  await page.goto('/?renderer=vanilla&variant=elastic&value=40#slider')
  const input=preview.getByRole('slider'),grid=preview.locator('.slider-preview__grid')
  // CSS repeats the last size across remaining background-image layers.
  // WebKit can serialize two identical layer sizes as one pair.
  const gridSize = () => grid.evaluate(element => {
    const css = getComputedStyle(element)
    const images = css.backgroundImage.match(/(?:^|,\s*)linear-gradient\(/g) ?? []
    const sizes = css.backgroundSize.split(',').map(value => value.trim())
    return { layers: images.length, sizes: Array.from({length:images.length}, (_,index) => sizes[index % sizes.length]) }
  })
  await expect.poll(gridSize).toEqual({layers:2,sizes:['40px 40px','40px 40px']})
  await input.focus();await page.keyboard.press('ArrowRight')
  await expect.poll(gridSize).toEqual({layers:2,sizes:['41px 41px','41px 41px']})
})

test('location selectors use independent packages in both renderers',async({page})=>{
  for(const [id,api,query,option,value] of [
    ['country-select','mountCountrySelect','+44',/Великобритания/,'GB'],
    ['time-zone-select','mountTimeZoneSelect','+05:45',/Катманду|Kathmandu|Katmandu/,'Asia/Kathmandu'],
  ] as const){
    await page.goto('/?renderer=vanilla&detect=false&date=2026-07-15#'+id)
    const preview=page.locator('.preview-example [data-renderer="vanilla"]')
    const combo=preview.getByRole('combobox').first();await expect(combo).toBeVisible()
    await combo.evaluate(el=>el.setAttribute('data-identity','stable'))
    await combo.click();await preview.getByRole('combobox').last().fill(query)
    await preview.getByRole('option',{name:option}).first().click()
    await expect(combo).toHaveAttribute('data-identity','stable')
    await expect.poll(()=>new URL(page.url()).searchParams.get('value')).toBe(value)
    await page.getByRole('tab',{name:'Код',exact:true}).click()
    await expect(page.locator('.playground-code')).toContainText(api)
    await expect(page.locator('.playground-code')).toContainText('@palmui/select')
    await expect(page.locator('.playground-code')).not.toContainText('@palmui/vue-')
    await page.goto('/#'+id)
    await expect(page.locator('.preview-example').getByRole('combobox').first()).toBeVisible()
    await page.getByRole('tab',{name:'Код',exact:true}).click()
    await expect(page.locator('.playground-code')).toContainText('@palmui/vue-select')
    await expect(page.locator('.playground-code')).not.toContainText('@/components/ui')
  }
})

test('native tree search has the same field size, empty state and keyboard entry as Vue',async({page})=>{
  for(const renderer of ['vue','vanilla']){
    await page.goto('/?renderer='+renderer+'#tree-view')
    const preview=page.locator('.preview-example')
    const search=preview.getByRole('searchbox',{name:'Поиск по дереву'})
    await expect(search).toHaveClass(/palm-ui-field-size--sm/)
    await search.fill('xyz_no_result')
    await expect(preview.getByRole('status')).toHaveText('Ничего не найдено')
    await search.fill('Документация')
    await expect(preview.getByRole('treeitem',{name:'Документация'})).toBeVisible()
    await search.press('ArrowDown');await expect(preview.getByRole('treeitem',{name:'Документация'})).toBeFocused()
    await search.fill('xyz_no_result')
    await preview.getByRole('button',{name:'Очистить поиск'}).click()
    await expect(search).toHaveValue('')
    await expect(search).toBeFocused()
  }
})
test('packaged Vue country flag loads in the production gallery',async({page})=>{
  await page.goto('/?renderer=vue&value=ES&prefix=flag#country-select')
  const flag=page.locator('.preview-example .palm-ui-selectbox-prefix img')
  await expect(flag).toBeVisible()
  await expect.poll(()=>flag.evaluate(el=>(el as HTMLImageElement).complete&&(el as HTMLImageElement).naturalWidth>0)).toBe(true)
})

test('extracted upload, table and feedback demos use standalone Vue packages',async({page})=>{
  for(const [id,pkg] of [
    ['file-upload','upload'],['file-dropzone','upload'],['image-upload','upload'],
    ['table','table'],['timeline','feedback'],['route-progress','feedback'],['tour','feedback'],
    ['cookie-consent','feedback'],['setup-checklist','feedback'],['notification-bell','feedback'],['comment-subscription-button','feedback'],
  ] as const){
    await page.goto('/#'+id)
    await expect(page.locator('.preview-example > *').first()).toBeAttached()
    await page.getByRole('tab',{name:'Код',exact:true}).click()
    await expect(page.locator('.playground-code')).toContainText('@palmui/vue-'+pkg)
  }
  await page.goto('/#data-filters')
  await page.getByRole('tab',{name:'Код',exact:true}).click()
  await expect(page.locator('.playground-code')).toContainText('@palmui/filters')
  await expect(page.locator('.playground-code')).toContainText('@palmui/vue-filters')
  await expect(page.locator('.playground-code')).not.toContainText('@/components/ui')
})

test('native navigation toggle renders exactly one decorative icon per expanded state',async({page})=>{
  await page.goto('/?renderer=vanilla&modal=false&mobileBreakpoint=10000#top-menu')
  const toggle=page.locator('.preview-example .palm-ui-nav-menu__toggle')
  const open=toggle.locator('.native-nav-open-glyph'),close=toggle.locator('.native-nav-close-glyph')
  await expect(toggle).toHaveAttribute('aria-expanded','false')
  await expect(open).toBeVisible();await expect(close).toBeHidden()
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded','true')
  await expect(open).toBeHidden();await expect(close).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(toggle).toHaveAttribute('aria-expanded','false')
  await expect(open).toBeVisible();await expect(close).toBeHidden()
})


test('native upload playgrounds preserve selected files across inspector changes and generate standalone code',async({page})=>{
  test.setTimeout(45000)
  for(const [id,api,filename,mime] of [
    ['file-upload','mountFileUpload','document.txt','text/plain'],
    ['file-dropzone','mountFileDropzone','document.txt','text/plain'],
    ['image-upload','mountImageUpload','photo.png','image/png'],
  ] as const){
    await page.goto('/?renderer=vanilla&autoUpload=false#'+id)
    const preview=page.locator('.preview-example [data-renderer="vanilla"]')
    const input=preview.locator('input[type=file]')
    const body=mime==='image/png'?Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=','base64'):Buffer.from('demo')
    await input.setInputFiles({name:filename,mimeType:mime,buffer:body})
    const row=preview.locator('[data-upload-id]')
    await expect(row).toHaveCount(1)
    if (mime==='image/png') await row.locator('img').evaluate(image=>(image as HTMLImageElement).decode())
    await row.evaluate(el=>el.setAttribute('data-identity','stable'))
    // A hash navigation may notify the new component after popstate mounted it.
    await page.evaluate(()=>window.dispatchEvent(new HashChangeEvent('hashchange',{newURL:location.href})))
    await expect(row).toHaveAttribute('data-identity','stable')
    await page.getByRole('switch',{name:'Загружать сразу',exact:true}).click()
    await expect(row).toHaveAttribute('data-identity','stable')
    await page.getByRole('switch',{name:'Загружать сразу',exact:true}).click()
    await preview.getByRole('button',{name:'Загрузить',exact:true}).click()
    await expect(preview.getByRole('progressbar')).toBeVisible()
    await expect(preview.getByRole('progressbar')).toHaveCount(0,{timeout:10000})
    await expect(row).toHaveAttribute('data-identity','stable')
    await page.getByRole('tab',{name:'Код',exact:true}).click()
    await expect(page.locator('.playground-code')).toContainText(api)
    await expect(page.locator('.playground-code')).toContainText('@palmui/upload')
    await expect(page.locator('.playground-code')).not.toContainText('@palmui/vue-')
  }
})


test('native staff table sorts, filters, edits and performs bulk actions without remounting',async({page})=>{
  test.setTimeout(45000)
  await page.goto('/?renderer=vanilla&bulkActionsPosition=inline#table')
  const preview=page.locator('.preview-example [data-renderer="vanilla"]'),table=preview.getByRole('table')
  await expect(table.locator('tbody tr[data-table-row-key]')).toHaveCount(6)
  const first=table.locator('tbody tr[data-table-row-key="string:liam"]')
  await first.evaluate(el=>el.setAttribute('data-identity','stable'))
  await table.getByRole('button',{name:'Зарплата',exact:true}).click()
  await expect(table.locator('th[aria-sort]')).toHaveAttribute('aria-sort','ascending')
  await expect(first).toHaveAttribute('data-identity','stable')
  await first.getByRole('checkbox').check()
  await expect(table.getByRole('checkbox',{name:'Выбрать все видимые строки'})).toHaveJSProperty('indeterminate',true)
  await preview.getByRole('button',{name:'Скрыть',exact:true}).click()
  await expect(table.locator('tbody tr[data-table-row-key]')).toHaveCount(5)
  await preview.getByRole('button',{name:'Вернуть скрытых'}).click()
  await expect(table.locator('tbody tr[data-table-row-key]')).toHaveCount(6)
  const search=preview.getByRole('searchbox',{name:'Поиск сотрудников'})
  await search.fill('smith@example.com');await expect(table.locator('tbody tr[data-table-row-key]')).toHaveCount(1)
  await table.getByRole('button',{name:/Редактировать Лиам/}).click()
  const editor=page.getByRole('dialog',{name:'Редактировать сотрудника'})
  await expect(editor).toBeVisible();await editor.getByRole('textbox',{name:'Имя сотрудника'}).fill('Изменённый сотрудник')
  await editor.getByRole('button',{name:'Сохранить'}).click()
  await expect(table).toContainText('Изменённый сотрудник')
  await table.getByRole('button',{name:/Удалить Изменённый/}).click()
  const confirmation=page.getByRole('dialog',{name:'Удалить сотрудника'})
  await confirmation.getByRole('button',{name:'Удалить',exact:true}).click()
  await expect(table).toContainText('Сотрудники не найдены')
  await page.getByRole('tab',{name:'Код',exact:true}).click()
  await expect(page.locator('.playground-code')).toContainText('mountTable')
  await expect(page.locator('.playground-code')).toContainText('@palmui/table')
  await expect(page.locator('.playground-code')).not.toContainText('@palmui/vue-')
})

test('narrow tabs reveal History without scrolling the surrounding gallery',async({page})=>{
  for(const renderer of ['vue','vanilla']){
    await page.goto('/?renderer='+renderer+'&value=history#tabs')
    const preview=page.locator('.preview-example'),tab=preview.getByRole('tab',{name:'История',exact:true})
    await expect(tab).toHaveAttribute('aria-selected','true')
    const viewport=preview.locator('.palm-ui-tabs-scroll')
    await viewport.evaluate(el=>{
      el.style.width=(Math.max(...[...el.querySelectorAll('[role="tab"]')].map(button=>(button as HTMLElement).offsetWidth))+8)+'px'
    })
    await expect.poll(()=>tab.evaluate(el=>{
      const host=el.closest('.palm-ui-tabs-scroll') as HTMLElement
      const outer=host.getBoundingClientRect(),rect=el.getBoundingClientRect()
      const left=outer.left+host.clientLeft
      return rect.left>=left-1.1&&rect.right<=left+host.clientWidth+1.1
    })).toBe(true)
    await expect.poll(()=>viewport.evaluate(el=>Math.abs(el.scrollLeft))).toBeGreaterThan(1)
    expect(await page.evaluate(()=>window.scrollX)).toBe(0)
    await preview.getByRole('tab',{name:'Обзор',exact:true}).focus()
    await page.keyboard.press('Home')
    await expect(preview.getByRole('tab',{name:'Обзор',exact:true})).toHaveAttribute('aria-selected','true')
    await expect.poll(()=>viewport.evaluate(el=>Math.abs(el.scrollLeft))).toBeLessThanOrEqual(1)
  }
})

test('extracted DataFilters retains inline calendar editing and draft range validation',async({page})=>{
  await page.goto('/?responsive=false#data-filters')
  const demo=page.locator('.preview-example .data-filters-demo')
  await expect(demo.locator('.palm-ui-data-filters__chip-edit')).toHaveCount(2)
  await demo.getByRole('button',{name:'Добавить',exact:true}).click()
  const popup=demo.locator('.palm-ui-data-filters__popup')
  await popup.getByRole('button',{name:'Дата публикации',exact:true}).click()
  await popup.getByRole('button',{name:/Условие:/}).click()
  await page.getByRole('menuitemradio',{name:'в диапазоне',exact:true}).click()
  const days=popup.locator('.sdp-calendar__day:not([disabled]):not([aria-disabled="true"])')
  await expect(days.first()).toBeVisible()
  await days.nth(8).click()
  await expect(popup.getByRole('button',{name:'Готово',exact:true})).toBeDisabled()
  await days.nth(12).click()
  await popup.getByRole('button',{name:'Готово',exact:true}).click()
  await expect(demo.locator('.palm-ui-data-filters__chip-edit')).toHaveCount(3)
  await expect(demo.locator('.palm-ui-filter-calendar-host')).toHaveCount(0)
})


test('native DataFilters shares the expression model, preserves applied values and emits standalone code',async({page})=>{
  test.setTimeout(45000)
  await page.goto('/?renderer=vanilla&responsive=false#data-filters')
  const demo=page.locator('.preview-example [data-renderer="vanilla"] .data-filters-demo')
  await expect(demo.locator('.palm-ui-data-filters__chip-edit')).toHaveCount(2)
  await expect(demo.locator('tbody tr')).toHaveCount(3)
  await demo.getByRole('button',{name:'Добавить',exact:true}).click()
  const popup=demo.locator('.palm-ui-data-filters__popup')
  await popup.getByRole('button',{name:'Заголовок',exact:true}).click()
  await popup.getByRole('textbox',{name:'Значение',exact:true}).fill('Vue')
  await popup.getByRole('button',{name:'Готово',exact:true}).click()
  await expect(demo.locator('.palm-ui-data-filters__chip-edit')).toHaveCount(3)
  await expect(demo.locator('tbody tr')).toHaveCount(1)
  await page.getByRole('switch',{name:'Счётчик результатов',exact:true}).click()
  await expect(demo.locator('.palm-ui-data-filters__chip-edit')).toHaveCount(3)
  await expect(demo.locator('tbody tr')).toHaveCount(1)
  await page.getByRole('tab',{name:'Код',exact:true}).click()
  await expect(page.locator('.playground-code')).toContainText('mountDataFilters')
  await expect(page.locator('.playground-code')).toContainText('@palmui/filters/dom')
  await expect(page.locator('.playground-code')).not.toContainText('@palmui/vue-')
})

test('native location flag uses a loaded image and keeps the prefix on keyboard clear',async({page})=>{
  await page.goto('/?renderer=vanilla&value=ES&prefix=flag&clearable=true#country-select')
  const preview=page.locator('.preview-example [data-renderer="vanilla"]')
  const flag=preview.locator('.palm-ui-selectbox-prefix img')
  await expect(flag).toBeVisible()
  await expect.poll(()=>flag.evaluate(el=>(el as HTMLImageElement).complete&&(el as HTMLImageElement).naturalWidth>0)).toBe(true)
  const clear=preview.getByRole('button',{name:'Очистить страну'})
  await clear.focus();await page.keyboard.press('Enter')
  await expect(preview.getByRole('combobox').first()).toHaveAttribute('aria-expanded','false')
  await expect(preview.locator('.palm-ui-selectbox-prefix svg')).toBeVisible()
  await expect(flag).toHaveCount(0)
  await page.getByRole('tab',{name:'Код',exact:true}).click()
  await expect(page.locator('.playground-code')).toContainText('flagNode')
  await expect(page.locator('.playground-code')).not.toContainText('@palmui/vue-')
})
test('staff table search text clears its leading icon and both renderers use loaded flag images',async({page})=>{
  for(const renderer of ['vue','vanilla']){
    await page.goto('/?renderer='+renderer+'#table')
    const preview=page.locator('.preview-example'),search=preview.getByRole('searchbox',{name:'Поиск сотрудников'})
    await expect(search).toBeVisible()
    await expect.poll(()=>search.evaluate(el=>{
      const input=el as HTMLInputElement
      const icon=input.closest('.palm-ui-input-shell')?.querySelector('.palm-ui-input-adornment--leading svg')
      if(!icon)return false
      const css=getComputedStyle(input)
      return input.getBoundingClientRect().left+parseFloat(css.borderLeftWidth)+parseFloat(css.paddingLeft)>=icon.getBoundingClientRect().right+2
    })).toBe(true)
    const images=preview.locator('.staff-table-preview__location img')
    await expect(images).toHaveCount(6)
    await expect.poll(()=>images.evaluateAll(nodes=>nodes.every(el=>(el as HTMLImageElement).complete&&(el as HTMLImageElement).naturalWidth>0))).toBe(true)
    await search.fill('smith@example.com')
    await expect(preview.getByRole('table').locator('tbody tr')).toHaveCount(1)
    await preview.getByRole('button',{name:'Очистить поиск'}).click()
    await expect(search).toHaveValue('')
    await expect(search).toBeFocused()
    await expect(images).toHaveCount(6)
  }
})

test('filter toolbar and opened editor use the same decorative field icons in both renderers',async({page})=>{
  for(const renderer of ['vue','vanilla']){
    await page.goto('/?renderer='+renderer+'&responsive=false#data-filters')
    const demo=page.locator('.preview-example .data-filters-demo')
    const chips=demo.locator('.palm-ui-data-filters__chip-edit')
    await expect(chips).toHaveCount(2)
    const status=chips.first().locator('svg')
    await expect(status).toHaveAttribute('width','15')
    expect(await status.locator('path').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('d')))).toEqual(["M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0","M9 12l2 2l4 -4"])
    await expect(demo.locator('.palm-ui-data-filters__remove svg').first().locator('path')).toHaveCount(2)
    await demo.getByRole('button',{name:'Добавить',exact:true}).click()
    const popup=demo.locator('.palm-ui-data-filters__popup')
    const title=popup.getByRole('button',{name:'Заголовок',exact:true})
    await expect(title.locator('svg').first()).toHaveAttribute('width','16')
    await title.click()
    await expect(popup.locator('.palm-ui-data-filters__heading svg')).toHaveAttribute('width','16')
    await popup.getByRole('textbox',{name:'Значение',exact:true}).fill('Vue')
    await popup.getByRole('button',{name:'Готово',exact:true}).click()
    await expect(chips).toHaveCount(3)
    await expect(demo.locator('tbody tr')).toHaveCount(1)
    await expect(chips.last().locator('svg')).toHaveAttribute('width','15')
    await demo.locator('.palm-ui-data-filters__remove').last().click()
    await expect(chips).toHaveCount(2)
    await expect(demo.locator('tbody tr')).toHaveCount(3)
    await page.goto('/?renderer='+renderer+'&variant=fields&responsive=false#data-filters')
    await expect(demo.locator('.palm-ui-data-filters__chip-edit svg')).toHaveCount(0)
    const filter=demo.locator('.palm-ui-data-filters__trigger svg')
    await expect(filter).toHaveAttribute('width','18')
  }
})


test('native timeline preserves expansion through inspector changes and generates public imports',async({page})=>{
  await page.goto('/?renderer=vanilla#timeline')
  const preview=page.locator('.preview-example [data-renderer="vanilla"]'),timeline=preview.locator('.palm-ui-timeline')
  const row=timeline.locator('[data-event-id="design"]'),trigger=row.getByRole('button',{name:'Проверка макетов'})
  await expect(timeline.locator('.palm-ui-timeline__event')).toHaveCount(3)
  await trigger.click();await expect(trigger).toHaveAttribute('aria-expanded','true')
  await expect(row.locator('.palm-ui-timeline__details')).toBeVisible()
  await row.evaluate(el=>el.setAttribute('data-identity','stable'))
  await page.getByRole('switch',{name:'Группировать по дням',exact:true}).click()
  await expect(row).toHaveAttribute('data-identity','stable')
  await expect(trigger).toHaveAttribute('aria-expanded','true')
  await page.getByRole('tab',{name:'Код',exact:true}).click()
  await expect(page.locator('.playground-code')).toContainText('mountTimeline')
  await expect(page.locator('.playground-code')).not.toContainText('@palmui/vue-')
})
test('native checklist actions advance shared required progress and survive inspector changes',async({page})=>{
  await page.goto('/?renderer=vanilla#setup-checklist')
  const preview=page.locator('.preview-example [data-renderer="vanilla"]'),checklist=preview.locator('.palm-ui-setup-checklist')
  const progress=checklist.getByRole('progressbar')
  await expect(progress).toHaveAttribute('aria-valuenow','1')
  await checklist.getByRole('button',{name:'Пригласить',exact:true}).click()
  await expect(progress).toHaveAttribute('aria-valuenow','2')
  await checklist.getByRole('button',{name:'Создать проект',exact:true}).click()
  await expect(progress).toHaveAttribute('aria-valuenow','3')
  await page.getByRole('region',{name:'Параметры компонента'}).getByRole('switch').first().click()
  await expect(progress).toHaveAttribute('aria-valuenow','3')
  await page.getByRole('tab',{name:'Код',exact:true}).click()
  await expect(page.locator('.playground-code')).toContainText('mountSetupChecklist')
  await expect(page.locator('.playground-code')).not.toContainText('@palmui/vue-')
})

for (const renderer of ['vue', 'vanilla']) {
  test('legacy select route resolves to the typeahead variant in ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&variant=alternative#select')
    const select = page.locator('.preview-example .palm-ui-selectbox').first()
    await expect(select).toHaveAttribute('data-variant', 'typeahead')
  })
}

for (const renderer of ['vue', 'vanilla']) {
  test('legacy category route resolves to CategoryPicker in ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&example=short#category-scroller')
    const picker = page.locator('.preview-example .palm-ui-category-picker')
    await expect(picker).toBeVisible()
    await expect(picker.getByRole('radio')).toHaveCount(2)
    await expect(page).toHaveURL(/#category-picker$/)
    await picker.getByRole('radio').last().click()
    await expect(picker.getByRole('radio').last()).toHaveAttribute('aria-checked', 'true')
  })
}
