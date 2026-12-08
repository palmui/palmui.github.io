import {test,expect} from '@playwright/test'
for(const renderer of ['vue','vanilla']){
 test('OTP completion and masked status use the shared presentation in '+renderer,async({page})=>{
   await page.goto('/?renderer='+renderer+'&length=6&value=&status=idle#otp-input')
   const group=page.locator('.preview-example .palm-ui-otp-input'),inputs=group.locator('.palm-ui-otp-input__native')
   await expect(inputs).toHaveCount(6)
   await inputs.first().fill('１２٣۴56');await expect(group).toHaveAttribute('data-status','success')
   await expect(group.locator('.palm-ui-otp-input__ring')).toHaveCount(6);await expect(inputs.last()).toBeFocused()
   await inputs.first().fill('654321');await expect(group).toHaveAttribute('data-status','error')
   await expect(inputs.first()).toHaveAttribute('aria-invalid','true')
 })
 test('currency holds repeat and stops on release in '+renderer,async({page})=>{
   await page.goto('/?renderer='+renderer+'&locale=en-US&currency=USD&value=1&step=0.1&steppers=end&holdToRepeat=true#currency')
   const preview=page.locator('.preview-example'),input=preview.getByRole('spinbutton')
   await input.focus()
   const plus=preview.getByRole('button',{name:/Увеличить/})
   await page.clock.install();await plus.hover();await page.mouse.down();await page.clock.runFor(450);await page.mouse.up()
   expect(Number(await input.inputValue())).toBeGreaterThan(1.1)
   const released=await input.inputValue();await page.clock.runFor(1000);await expect(input).toHaveValue(released)
 })
}
