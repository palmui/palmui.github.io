import { test, expect } from '@playwright/test'

const cases = [
  ['buttons', []],
  ['checkbox', []],
  ['fields', ['@palmui/forms/styles.css']],
  ['input-group', ['@palmui/forms/styles.css']],
  ['select', ['@palmui/select/styles.css']],
  ['dropdown-menu', ['@palmui/popover/styles.css']],
  ['search-input', ['@palmui/forms/styles.css', '@palmui/select/styles.css']],
  ['date-picker', ['@palmui/forms/styles.css', '@palmui/date-picker/styles.css', '@palmui/popover/dropdown-menu.css']],
  ['appointment-booking', ['@palmui/booking/styles.css', '@palmui/date-picker/styles.css']],
  ['video-card', ['@palmui/media/styles.css', '@palmui/modal/styles.css']],
  ['overlays', ['@palmui/modal/styles.css']],
  ['top-menu', ['@palmui/navigation/styles.css', '@palmui/modal/styles.css']],
] as const

for (const [id, required] of cases) {
  test('standalone Vue source imports styles for ' + id, async ({ page }) => {
    await page.goto('/?renderer=vue#' + id)
    await page.getByRole('tab', { name: 'Код', exact: true }).click()
    const source = page.locator('.playground-code')
    for (const path of ['@palmui/tokens/palm.css', '@palmui/styles/index.css', ...required]) {
      await expect(source).toContainText(path)
    }
    await expect(source).not.toContainText('@/components/ui')
    const imports = [...(await source.innerText()).matchAll(/import\s+['"]([^'"]+\.css)['"]/g)].map(match => match[1])
    expect(imports.length).toBeGreaterThanOrEqual(2)
    expect(new Set(imports).size).toBe(imports.length)
  })
}
