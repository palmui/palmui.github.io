import {test,expect} from '@playwright/test'
for(const renderer of ['vue','vanilla']){
 test('number input exact steps, keyboard bounds and invalid drafts in '+renderer,async({page})=>{
   await page.goto('/?renderer='+renderer+'&value=0.1&step=0.2&largeStep=2&min=0&max=10#numbers')
   const input=page.locator('.preview-example').getByRole('spinbutton',{name:'Количество'})
   await expect(input).toHaveValue('0.1')
   await input.focus();await input.press('ArrowUp');await expect(input).toHaveValue('0.3')
   await input.press('PageUp');await expect(input).toHaveValue('2.3')
   await input.press('End');await expect(input).toHaveValue('10')
   await expect(page.locator('.preview-example').getByRole('button',{name:'Увеличить значение'})).toBeDisabled()
   await input.fill('broken');expect(await input.evaluate(el=>(el as HTMLInputElement).validity.valid)).toBe(false)
   await input.press('Enter');await expect(input).toHaveValue('10')
   await input.press('Home');await expect(input).toHaveValue('0')
 })
}
test('native number example exports public bindings',async({page})=>{
 await page.goto('/?renderer=vanilla#numbers')
 await page.getByRole('tab',{name:'Код',exact:true}).click()
 await expect(page.locator('.playground-code')).toContainText('mountNumberField')
 await expect(page.locator('.playground-code')).toContainText('@palmui/forms')
 await expect(page.locator('.playground-code')).not.toContainText('@/components/ui')
})
