import { expect, test } from '@playwright/test'

test('English Vanilla Select localizes pagination and required-field validation', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('palmui.gallery-preferences', JSON.stringify({ language: 'en' })))
  await page.goto('/?renderer=vanilla&scenario=async&required=true#select')
  const preview = page.locator('.preview-example')
  const control = preview.locator('select[required]')
  await expect.soft(control).toHaveJSProperty('validationMessage', 'Choose a value.')
  await preview.getByRole('combobox').click()
  await expect(page.getByRole('button', { name: 'Load more', exact: true })).toBeVisible()
  await page.getByRole('option', { name: 'Member 3', exact: true }).click()
  await expect(control).toHaveJSProperty('validationMessage', '')
})

test('async Select restores a numeric selection from the URL in Vue', async ({ page }) => {
  await page.goto('/?scenario=async&value=2#select')
  const preview = page.locator('.preview-example')
  await preview.getByRole('combobox').click()
  await expect(page.getByRole('option', { name: 'Участник 2', exact: true })).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('Escape')
  await expect(preview).toContainText('Участник 2')
  await page.getByRole('tab', { name: 'Код', exact: true }).click()
  await expect(page.locator('.playground-code')).toContainText('shallowRef<SelectModelValue>(2)')
})

for (const renderer of ['vue', 'vanilla']) {
  test('async Select consumes failNext once and allows retry in ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&scenario=async&failNext=true#select')
    const combo = page.locator('.preview-example').getByRole('combobox')
    await combo.click()
    const retry = page.getByRole('button', { name: 'Повторить загрузку' })
    await expect(retry).toBeVisible()
    await expect.poll(() => new URL(page.url()).searchParams.has('failNext')).toBe(false)
    await retry.click()
    await page.getByRole('option', { name: 'Участник 3', exact: true }).click()
    await expect(combo).toContainText('Участник 3')
  })

  test('async Select shows the saved label before its page loads in ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&scenario=async&value=43#select')
    const combo = page.locator('.preview-example').getByRole('combobox')
    await expect(combo).toContainText('Участник 43')
    await combo.click()
    await expect(page.getByRole('option', { name: 'Участник 1', exact: true })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(combo).toContainText('Участник 43')
    await page.getByRole('tab', { name: 'Код', exact: true }).click()
    const code = page.locator('.playground-code')
    await expect(code).toContainText('Участник 43')
    await expect(code).toContainText(renderer === 'vue' ? ':selected-options="selectedOptions"' : '"selectedOptions"')
  })

  test('clearing Select removes the selection from the URL in ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&value=design#select')
    const preview = page.locator('.preview-example')
    const combo = preview.getByRole('combobox')
    await expect(combo).toContainText('Дизайн')
    const clear = preview.getByRole('button', { name: 'Очистить выбор' })
    await clear.press('Enter')
    await expect.poll(() => new URL(page.url()).searchParams.has('value')).toBe(false)
    await expect(combo).toContainText('Выберите опцию')
    await expect(clear).toHaveCount(0)
    await expect(combo).toBeFocused()
  })

  test('async Select retains the selected label and focus in ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&scenario=async#select')
    const combo = page.locator('.preview-example').getByRole('combobox')
    await combo.click()
    await page.getByRole('option', { name: 'Участник 3', exact: true }).click()
    await expect.poll(() => new URL(page.url()).searchParams.get('value')).toBe('3')
    await expect(combo).toContainText('Участник 3')
    await expect(combo).toBeFocused()
    await combo.click()
    await expect(page.getByRole('option', { name: 'Участник 3', exact: true })).toHaveAttribute('aria-selected', 'true')
  })
}
