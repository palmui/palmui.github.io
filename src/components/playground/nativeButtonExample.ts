import { buttonEffects, iconButtonEffects, isUnderlineButtonEffect } from '../ui/button.types'
import { escape, attr, json, type NativeExample } from './nativeExampleFactory'
import { glyph, type DemoGlyph } from './nativeGlyphs'
import type { PlaygroundValues } from './types'

export function nativeButtonExample(id: string, values: PlaygroundValues, notify: (message: string) => void): NativeExample | undefined {
  if (id !== 'buttons' && id !== 'icon-buttons') return
  const iconOnly = id === 'icon-buttons'
  const choice = <const T extends string>(key: string, options: readonly T[], fallback: T): T =>
    options.find(option => option === values[key]) ?? fallback
  const variant = iconOnly
    ? choice('variant', ['primary', 'secondary', 'outline', 'ghost', 'danger'], 'ghost')
    : choice('variant', ['primary', 'secondary', 'outline', 'ghost', 'danger', 'text'], 'primary')
  const tone = variant === 'primary' ? choice('tone', ['white', 'accent', 'green', 'yellow', 'red', 'blue', ''], '') : ''
  const size = choice('size', ['sm', 'md', 'lg'], 'md')
  const effect = choice('effect', iconOnly ? iconButtonEffects : buttonEffects, 'none')
  const activeEffect = effect !== 'none' && (!isUnderlineButtonEffect(effect) || (variant === 'text' && !tone)) ? effect : ''
  const loading = values.loading === true
  const disabled = values.disabled === true || loading
  const full = values.fullWidth === true && !iconOnly
  const classes = ['palm-ui-button', ...(tone ? ['palm-ui-button--tone', 'palm-ui-tone--' + tone] : ['palm-ui-button--' + variant]),
    ...(size === 'md' ? [] : ['palm-ui-button--' + size]), ...(iconOnly ? ['palm-ui-button--icon'] : []), ...(full ? ['palm-ui-button--block'] : [])]
  const icon = (name: DemoGlyph) => '<span class="palm-ui-button__icon" aria-hidden="true">' + glyph(name, 18) + '</span>'
  const selected = choice('icon', ['plus', 'search', 'close', 'settings', 'download', 'arrow', 'both', 'none'], iconOnly ? 'plus' : 'none')
  const leading = selected === 'download' ? icon('download') : selected === 'plus' || selected === 'both' ? icon('plus') : ''
  const trailing = selected === 'arrow' || selected === 'both' ? icon('arrow-right') : ''
  const iconName = choice('icon', ['plus', 'search', 'close', 'settings', 'download'], 'plus')
  const label = escape(typeof values.text === 'string' ? values.text : '')
  const content = iconOnly ? icon(iconName === 'close' ? 'x' : iconName)
    : leading + (isUnderlineButtonEffect(activeEffect) ? '<span class="palm-ui-button__label">' + label + '</span>' : label) + trailing
  const button = '<button type="button" class="' + classes.join(' ') + '"' +
    (activeEffect ? ' data-effect="' + activeEffect + '"' : '') +
    (iconOnly ? ' aria-label="' + escape(values.label) + '"' : '') +
    attr('disabled', disabled) + (loading ? ' aria-busy="true"' : '') + '><span class="palm-ui-button__content">' + content + '</span>' +
    (loading ? glyph('loader-2', 16, 'palm-ui-button__loader') : '') + '</button>'
  const markup = '<div class="button-preview' + (full ? ' is-full" style="width:100%;max-width:100%' : '') + '">' + button + '</div>'
  return {
    source: [
      "import '@palmui/tokens/palm.css'",
      "import '@palmui/styles/index.css'",
      '',
      '// HTML: <div id="palm-example"></div>',
      "const root = document.querySelector('#palm-example')",
      'root.innerHTML = ' + json(markup),
      "const button = root.querySelector('button')",
      "const activate = () => console.log('Action completed')",
      "button.addEventListener('click', activate)",
      "const destroy = () => button.removeEventListener('click', activate)",
    ].join('\n'),
    mount(root) {
      root.innerHTML = markup
      const control = root.querySelector('button')!
      const activate = () => { if (!control.disabled) notify('Действие выполнено') }
      control.addEventListener('click', activate)
      return () => control.removeEventListener('click', activate)
    },
  }
}
