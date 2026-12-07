import { test, expect } from '@playwright/test'
for (const renderer of ['vue','vanilla']) {
  test('Link keeps independent local URL preview in '+renderer,async({page})=>{
    await page.goto('/?renderer='+renderer+'&preview=true&external=true&newTab=true#link')
    const preview=page.locator('.preview-example'),anchor=preview.locator('a.palm-ui-link')
    await expect(anchor).toHaveAttribute('target','_blank');await expect(anchor).toHaveAttribute('rel','noopener')
    await page.keyboard.press('Tab');await anchor.focus()
    const touch=await preview.locator('.palm-ui-link-preview__trigger').isVisible()
    if(touch)await preview.locator('.palm-ui-link-preview__trigger').click()
    else await anchor.hover()
    const popup=preview.locator('.palm-ui-link-preview__popup')
    await expect(popup).toBeVisible()
    await expect(popup.locator('.palm-ui-link-preview__address')).toHaveAttribute('href',/#typography$/)
    await popup.locator('.palm-ui-link-preview__copy').focus();await page.keyboard.press('Escape')
    await expect(popup).toHaveCount(0)
  })
}
test('ProfileCard is rendered by the extracted Vue primitive',async({page})=>{
  await page.goto('/#profile-card')
  const profile=page.locator('.preview-example .palm-ui-profile-card')
  await expect(profile.getByRole('heading')).toHaveText('Tausif')
  const save=profile.getByRole('button',{name:'Сохранить профиль'})
  await expect(save).toHaveAttribute('aria-pressed','false')
  await save.click();await expect(save).toHaveAttribute('aria-pressed','true')
  await expect(profile.getByRole('img',{name:'Подтверждённый профиль'})).toBeVisible()
})
