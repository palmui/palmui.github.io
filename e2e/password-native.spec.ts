import {test,expect} from '@playwright/test'
for(const renderer of ['vue','vanilla']){
 test('password retains secret locally with visibility and character counter in '+renderer,async({page})=>{
   await page.goto('/?renderer='+renderer+'&variant=underline&showIcon=false&showStrength=false&limitLength=true&maxlength=32&counter=progress#password-input')
   const root=page.locator('.preview-example .palm-ui-password-input'),input=root.getByLabel('Пароль',{exact:true})
   const secret='local-preview-password-123'
   await input.fill(secret);await expect(root.locator('.palm-ui-field-counter__text')).toHaveText(secret.length+' / 32')
   await root.getByRole('button',{name:'Показать пароль'}).click();await expect(input).toHaveValue(secret);await expect(input).toHaveAttribute('type','text');await expect(input).toBeFocused()
   expect(page.url()).not.toContain(secret)
   await page.getByRole('tab',{name:'Код',exact:true}).click();await expect(page.locator('.playground-code')).not.toContainText(secret)
 })
}
