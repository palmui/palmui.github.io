import { mountAvatar } from '@palmui/cards'
import { bindCardDemo } from './nativeCardBinding.mjs'
import bindingSource from './nativeCardBinding.mjs?raw'
import { escape, json, type NativeExample } from './nativeExampleFactory'
import type { PlaygroundValues, PropValue } from './types'

export function nativeCardExample(values: PlaygroundValues, t: (message: string) => string, onUpdate: (key: string, value: PropValue) => void): NativeExample {
  const tones = ['white', 'accent', 'green', 'yellow', 'red', 'blue'] as const
  const tone = tones.find(value => value === values.tone) ?? 'accent'
  const showAvatar = values.showAvatar === true
  const options = { following: values.following === true, followingLabel: t('Отслеживается'), action: String(values.action ?? '') }
  const markup = '<article class="palm-ui-card playground-card"><div class="preview-card-heading"><span class="palm-ui-badge palm-ui-badge--tone palm-ui-tone--' + tone + '">' + escape(values.badge) +
    '</span></div><h2>' + escape(values.title) + '</h2><p>' + escape(values.description) + '</p><button type="button" class="palm-ui-button"><span class="palm-ui-button__content"></span></button></article>'
  return {
    source: [
      "import '@palmui/tokens/palm.css'",
      "import '@palmui/styles/index.css'",
      ...(showAvatar ? ["import { mountAvatar } from '@palmui/cards'"] : []),
      '',
      bindingSource,
      '// HTML: <div id="palm-example"></div>',
      "const root = document.querySelector('#palm-example')",
      'root.innerHTML = ' + json(markup),
      ...(showAvatar ? ["const heading = root.querySelector('.preview-card-heading')", "const avatar = mountAvatar(heading, {name: 'Palm UI'})", "avatar.element.setAttribute('aria-hidden', 'true')", "heading.prepend(avatar.element)"] : []),
      "const dispose = bindCardDemo(root.querySelector('button'), " + json(options) + ', value => console.log(value))',
      '// dispose()' + (showAvatar ? '; avatar.destroy()' : '') + ' on unmount',
    ].join('\n'),
    mount(root) {
      root.innerHTML = markup
      const heading = root.querySelector<HTMLElement>('.preview-card-heading')!
      const avatar = showAvatar ? mountAvatar(heading, {name: 'Palm UI'}) : undefined
      if (avatar) { avatar.element.setAttribute('aria-hidden', 'true'); heading.prepend(avatar.element) }
      const dispose = bindCardDemo(root.querySelector('button')!, options, value => onUpdate('following', value))
      return () => { dispose(); avatar?.destroy() }
    },
  }
}
