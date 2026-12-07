import {test,expect} from '@playwright/test'
for(const renderer of ['vue','vanilla']){
 test('masked input and clear preserve the editor in '+renderer,async({page})=>{
   await page.goto('/?renderer='+renderer+'&masked=true&unmask=true&mask=0000%200000&value=1234&leading=none&trailing=clear#fields')
   const preview=page.locator('.preview-example'),input=preview.getByRole('textbox',{name:'Название'})
   await expect(input).toHaveValue('1234');await input.focus();await input.fill('5678 9012');await expect(input).toHaveValue('5678 9012')
   await preview.getByRole('button',{name:'Очистить поле'}).click();await expect(input).toHaveValue('');await expect(input).toBeFocused()
 })
 test('input group uses editor and clear control in '+renderer,async({page})=>{
   await page.goto('/?renderer='+renderer+'&start=text&end=clear#input-group')
   const preview=page.locator('.preview-example'),input=preview.getByRole('textbox',{name:'Адрес сайта'})
   await input.fill('example.org');await preview.getByRole('button',{name:'Очистить',exact:true}).click();await expect(input).toHaveValue('');await expect(input).toBeFocused()
 })
}
