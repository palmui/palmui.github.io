import { test, expect } from '@playwright/test'
for (const renderer of ['vue','vanilla']) {
  test('TagInput has the same desktop maximum width: '+renderer, async ({page})=>{
    await page.goto('/?renderer='+renderer+'#tag-input')
    const root=page.locator('.preview-example .tag-input-preview')
    await expect(root).toBeVisible()
    const size=await root.evaluate(node=>({width:node.getBoundingClientRect().width,available:node.closest('.preview-example')!.getBoundingClientRect().width}))
    expect(Math.abs(size.width-Math.min(size.available,448))).toBeLessThan(2)
  })
  test('email icon and phone country trigger are real controls: '+renderer, async ({page})=>{
    await page.goto('/?renderer='+renderer+'&showIcon=true#email-input')
    await expect(page.locator('.preview-example .palm-ui-email-input__prefix svg')).toBeVisible()
    await page.goto('/?renderer='+renderer+'&variant=combined&countryDisplay=flag#phone-input')
    const country=page.locator('.preview-example .palm-ui-phone-input__country')
    await expect(country.getByRole('combobox')).toBeVisible()
    await expect(country.locator('.palm-ui-phone-input__calling-code')).toHaveText('+34')
    await expect(country.locator('.palm-ui-phone-input__country-display img')).toBeVisible()
    await country.getByRole('combobox').click()
    await page.keyboard.press('Escape')
    await expect(country.getByRole('combobox')).toHaveAttribute('aria-expanded','false')
  })
  test('modal actions are outside the scrollable body: '+renderer,async({page})=>{
    await page.goto('/?renderer='+renderer+'#overlays')
    await page.locator('.preview-example').getByRole('button').first().click()
    const dialog=page.getByRole('dialog',{name:'Новый проект'})
    await expect(dialog.locator('.palm-ui-dialog__panel > .palm-ui-dialog__footer')).toBeVisible()
    await expect(dialog.locator('.palm-ui-dialog__body').getByRole('button',{name:'Сохранить'})).toHaveCount(0)
    await dialog.getByRole('button',{name:'Отмена'}).click()
    await expect(dialog).toBeHidden()
  })
}

for(const renderer of ['vue','vanilla']){
  test('combined email uses a themed select and preserves the local part: '+renderer,async({page})=>{
    await page.goto('/?renderer='+renderer+'&variant=combined&value=Case%40gmail.com#email-input')
    const root=page.locator('.preview-example .palm-ui-email-input'),input=root.locator('.palm-ui-email-input__text')
    const domain=root.locator('.palm-ui-email-input__domain').getByRole('combobox')
    await expect(input).toHaveValue('Case');await expect(domain).toContainText('@gmail.com')
    await domain.click()
    await page.getByRole('option',{name:'@outlook.com',exact:true}).click()
    await expect(domain).toContainText('@outlook.com');await expect(input).toHaveValue('Case')
    await input.fill('Other@example.org')
    await expect(input).toHaveValue('Other');await expect(domain).toContainText('@example.org')
  })
  test('country selector is vertically centered within the phone frame: '+renderer,async({page})=>{
    await page.goto('/?renderer='+renderer+'&variant=combined&countryDisplay=flag#phone-input')
    const root=page.locator('.preview-example .palm-ui-phone-input')
    const prefix=root.locator('.palm-ui-phone-input__country-value'),editor=root.locator('.palm-ui-phone-input__number')
    await expect(prefix).toBeVisible()
    const a=await prefix.boundingBox(),b=await editor.boundingBox()
    expect(Math.abs(a!.y+a!.height/2-b!.y-b!.height/2)).toBeLessThan(2)
  })
}

for (const renderer of ['vue','vanilla']) {
  test('plain email suggestions use the themed listbox and retain input focus: '+renderer,async({page})=>{
    await page.goto('/?renderer='+renderer+'&variant=plain&suggestDomains=true&value=#email-input')
    const root=page.locator('.preview-example .palm-ui-email-input')
    const editor=root.locator('.palm-ui-email-input__text')
    await editor.fill('Case@g')
    const popup=page.locator('.palm-ui-email-input__suggestions')
    await expect(popup).toBeVisible()
    await expect(popup.getByRole('option',{name:'Case@gmail.com',exact:true})).toBeVisible()
    await expect(editor).toHaveAttribute('aria-autocomplete','list')
    await expect(editor).toBeFocused()
    await editor.press('Enter')
    await expect(editor).toHaveValue('Case@gmail.com')
    await expect(popup).toHaveCount(0)
    await editor.fill('Another@out')
    await expect(popup).toBeVisible()
    await editor.press('Escape')
    await expect(popup).toHaveCount(0)
    await expect(editor).toHaveValue('Another@out')
    await editor.press('ArrowDown')
    await popup.getByRole('option',{name:'Another@outlook.com',exact:true}).click()
    await expect(editor).toHaveValue('Another@outlook.com')
    await expect(editor).toBeFocused()
  })
}
