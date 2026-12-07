import { test, expect } from '@playwright/test'

for(const renderer of ['vue','vanilla']){
  test('poll voting and exact percentages in '+renderer,async({page})=>{
    await page.goto('/?renderer='+renderer+'&animate=false#poll')
    const preview=page.locator('.preview-example')
    const vote=preview.getByRole('button',{name:'Горячие клавиши'})
    await vote.focus();await page.keyboard.press('Enter')
    await expect(preview.locator('.palm-ui-poll__percent')).toHaveText([/^62\s*%$/,/^24\s*%$/,/^9\s*%$/,/^5\s*%$/])
    await expect(preview.locator('.palm-ui-poll__footer strong')).toHaveText('21')
    await expect(preview.locator('.palm-ui-poll__results')).toBeFocused()
    await expect(preview.locator('.palm-ui-poll__vote')).toHaveCount(0)
  })
  test('swap panel preserves currency fields and values in '+renderer,async({page})=>{
    await page.goto('/?renderer='+renderer+'&animate=false#swap-panel')
    const preview=page.locator('.preview-example'),root=preview.locator('.palm-ui-swap-panel')
    const euros=preview.getByLabel('Евро',{exact:true}),dollars=preview.getByLabel('Доллар США',{exact:true})
    await euros.focus();await expect(euros).toBeFocused();await euros.fill('234');await expect(euros).toHaveValue(/^234(?:[,.]00)?$/);await euros.evaluate(node=>node.dataset.identity='stable')
    const trigger=preview.getByRole('button',{name:'Поменять поля местами'})
    await trigger.click()
    await expect(trigger).toHaveAttribute('aria-pressed','true')
    await expect(root.locator('.palm-ui-swap-panel__row').first().locator('label')).toHaveText('Доллар США')
    await expect(euros).toHaveValue(/^234(?:[,.]00)?$/)
    await expect(euros).toHaveAttribute('data-identity','stable')
    await expect(dollars).toHaveValue(/^125(?:[,.]00)?$/)
    await trigger.focus();await page.keyboard.press('Enter')
    await expect(trigger).toHaveAttribute('aria-pressed','false')
    await expect(root.locator('.palm-ui-swap-panel__row').first().locator('label')).toHaveText('Евро')
  })
}
