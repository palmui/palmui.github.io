import { test, expect } from '@playwright/test'

for (const renderer of ['vue','vanilla']) {
  test('route progress has identical lifecycle controls in '+renderer, async ({page})=>{
    await page.goto('/?renderer='+renderer+'&value=35&delay=0&finishDelay=0#route-progress')
    const preview=page.locator('.preview-example')
    const start=preview.getByRole('button',{name:'Начать загрузку'}),finish=preview.getByRole('button',{name:'Завершить загрузку'})
    const progress=preview.getByRole('progressbar')
    await expect(progress).toHaveCount(0)
    await start.click()
    await expect(progress).toHaveAttribute('aria-valuenow','35')
    await expect(start).toBeDisabled();await expect(finish).toBeEnabled()
    await finish.click()
    await expect(progress).toHaveCount(0)
    await expect(start).toBeEnabled()
  })
  test('notification counter and subscription retain native semantics in '+renderer, async ({page})=>{
    await page.goto('/?renderer='+renderer+'&count=3&max=3&animate=false#notification-bell')
    const preview=page.locator('.preview-example')
    const bell=preview.locator('.palm-ui-notification-bell')
    await expect(bell).toHaveAccessibleName(/3$/)
    await bell.click()
    await expect(bell).toHaveAccessibleName(/4$/)
    await expect(bell.locator('.palm-ui-notification-bell__digit').last()).toHaveText('3+')
    await preview.getByRole('button',{name:'Новое уведомление'}).click()
    await expect(bell).toHaveAccessibleName(/5$/)
    await page.goto('/?renderer='+renderer+'&animate=false#comment-subscription-button')
    const subscription=preview.locator('.palm-ui-comment-subscription')
    await expect(subscription).toHaveAttribute('aria-pressed','false')
    await subscription.focus();await page.keyboard.press('Space')
    await expect(subscription).toHaveAttribute('aria-pressed','true')
    await page.keyboard.press('Enter')
    await expect(subscription).toHaveAttribute('aria-pressed','false')
  })
}
test('Vanilla feedback examples use independent packages',async({page})=>{
  for(const id of ['route-progress','notification-bell','comment-subscription-button']){
    await page.goto('/?renderer=vanilla#'+id)
    await expect(page.locator('.preview-example [data-renderer="vanilla"]')).toBeAttached()
  }
})
