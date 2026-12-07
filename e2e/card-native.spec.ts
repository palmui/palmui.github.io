import {test, expect} from '@playwright/test'

for (const renderer of ['vue', 'vanilla']) {
  test('card composes a badge and an optional decorative avatar in ' + renderer, async ({page}) => {
    await page.goto('/?renderer=' + renderer + '&title=%3Csafe%3E&badge=Ready&tone=green#cards')
    const card = page.locator('.preview-example article')
    await expect(card.getByRole('heading')).toHaveText('<safe>')
    await expect(card.locator('.palm-ui-badge')).toHaveText('Ready')
    await expect(card.locator('.palm-ui-badge')).toHaveClass(/palm-ui-tone--green/)
    await expect(card.locator('.palm-ui-avatar')).toHaveAttribute('aria-hidden', 'true')
    await page.goto('/?renderer=' + renderer + '&showAvatar=false#cards')
    await expect(card.locator('.palm-ui-avatar')).toHaveCount(0)
  })
  test('card action toggles and preserves keyboard focus in ' + renderer, async ({page}) => {
    await page.goto('/?renderer=' + renderer + '&action=Follow#cards')
    const button = page.locator('.preview-example article button')
    await expect(button).toHaveText('Follow')
    await button.focus()
    await button.press('Enter')
    await expect(button).toHaveClass(/palm-ui-button--secondary/)
    await expect(button).toBeFocused()
    await expect(page).toHaveURL(/following=true/)
    await button.press('Space')
    await expect(button).toHaveText('Follow')
    await expect(button).toHaveClass(/palm-ui-button--primary/)
  })
}
