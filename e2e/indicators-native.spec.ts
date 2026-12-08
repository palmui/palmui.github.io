import {test,expect} from '@playwright/test'
test('native progress exposes shared bounds and standalone examples',async({page})=>{
  await page.goto('/?renderer=vanilla&variant=segmented&value=42&segments=8#progress')
  const preview=page.locator('.preview-example [data-renderer="vanilla"]'),bar=preview.getByRole('progressbar')
  await expect(bar).toHaveAttribute('aria-valuenow','42')
  await expect(bar.locator('.palm-ui-progress__segment')).toHaveCount(8)
  await expect(bar.locator('[data-filled]')).toHaveCount(4)
  await page.getByRole('tab',{name:'Код',exact:true}).click()
  await expect(page.locator('.playground-code')).toContainText('mountProgress')
  await expect(page.locator('.playground-code')).not.toContainText('@palmui/vue-')
})
test('native spinner replays its delayed activation without remounting the demo',async({page})=>{
  await page.goto('/?renderer=vanilla&variant=spokes&delay=400&active=true#spinner')
  const preview=page.locator('.preview-example [data-renderer="vanilla"]'),spinner=preview.getByRole('status',{name:'Загрузка'})
  await expect(spinner).toBeVisible()
  await expect(spinner.locator('.palm-ui-spinner__part')).toHaveCount(8)
  await page.clock.install({time:new Date('2026-01-01T00:00:00Z')})
  await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
  await preview.getByRole('button',{name:'Повторить',exact:true}).click()
  await expect(spinner).toHaveCount(0)
  await page.clock.runFor(400);await expect(spinner).toBeVisible()
  await page.getByRole('tab',{name:'Код',exact:true}).click()
  await expect(page.locator('.playground-code')).toContainText('mountSpinner')
  await expect(page.locator('.playground-code')).not.toContainText('@palmui/vue-')
})

for (const renderer of ['vue', 'vanilla']) {
  test('sweeping arc uses the descriptive variant in ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&variant=sweeping-arc&delay=0&active=true#spinner')
    const spinner = page.locator('.preview-example .palm-ui-spinner')
    await expect(spinner).toHaveAttribute('data-variant', 'sweeping-arc')
    await expect(spinner.locator('.palm-ui-spinner__arc')).toHaveCount(1)
    await expect(spinner.locator('.palm-ui-spinner__track')).toHaveCount(0)
  })
}
