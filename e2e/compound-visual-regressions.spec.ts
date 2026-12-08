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
