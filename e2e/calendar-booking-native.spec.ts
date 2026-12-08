import {test,expect} from '@playwright/test'
for(const renderer of ['vue','vanilla']){
 test('editable date and time commit in '+renderer,async({page})=>{
   const preview=page.locator('.preview-example')
   await page.goto('/?renderer='+renderer+'&format=iso&value=2026-11-12#date-picker')
   const date=preview.getByRole('combobox',{name:'Дата'})
   await date.focus();await date.fill('2026-02-31');await date.press('Enter');await expect(date).toHaveAttribute('aria-invalid','true')
   await date.fill('2026-11-20');await date.press('Enter');await expect(date).toHaveValue('2026-11-20')
   await page.goto('/?renderer='+renderer+'&value=13%3A25&minuteStep=5#time-picker')
   const time=preview.getByRole('combobox',{name:'Время'})
   await time.focus();await time.fill('13:26');await time.press('Enter');await expect(time).toHaveAttribute('aria-invalid','true')
   await time.fill('14:30');await time.press('Enter');await expect(time).toHaveValue('14:30')
 })
 test('appointment confirmation follows selection in '+renderer,async({page})=>{
   await page.goto('/?renderer='+renderer+'&view=week#appointment-booking')
   const preview=page.locator('.preview-example'),confirm=preview.getByRole('button',{name:'Подтвердить запись'})
   await expect(confirm).toBeDisabled()
   await preview.getByRole('radio',{name:'09:30',exact:true}).check()
   await expect(confirm).toBeEnabled();await confirm.click()
   await expect(preview.locator('.booking-preview__result')).toContainText('2026-11-16 · 09:30')
 })
}

for(const renderer of ['vue','vanilla']) {
 test('canonical time slot picker and legacy bookmark in '+renderer,async({page})=>{
   await page.goto('/?renderer='+renderer+'#time-slots')
   const picker=page.locator('.preview-example .palm-ui-time-slot-picker')
   await expect(picker).toBeVisible()
   await expect(picker.getByRole('radio').first()).toBeVisible()
   await expect(page).toHaveURL(/#time-slot-picker$/)
 })
}
