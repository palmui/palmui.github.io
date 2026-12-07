import { bindBreadcrumbDisclosure } from './nativeBreadcrumbBinding.mjs'
import bindingSource from './nativeBreadcrumbBinding.mjs?raw'
import { escape, json, type NativeExample } from './nativeExampleFactory'
import { glyph } from './nativeGlyphs'
import type { PlaygroundValues } from './types'

export function nativeBreadcrumbExample(values: PlaygroundValues, t: (message: string) => string): NativeExample {
  const separator = '<li class="palm-ui-breadcrumb-separator" role="presentation" aria-hidden="true">' +
    glyph(values.separator === 'slash' ? 'slash' : values.separator === 'dot' ? 'point' : 'chevron-right', 16) + '</li>'
  const item = (content: string) => '<li class="palm-ui-breadcrumb-item">' + content + '</li>'
  const link = (href: string, label: unknown) => '<a class="palm-ui-breadcrumb-link" href="' + href + '">' + escape(label) + '</a>'
  const ellipsis = '<span class="palm-ui-breadcrumb-ellipsis" aria-hidden="true">' + glyph('dots', 16) + '</span>'
  const disclosure = '<details class="palm-ui-breadcrumb-disclosure"><summary role="button" aria-label="' + escape(t('Показать скрытые разделы')) +
    '" aria-expanded="false">' + ellipsis + '</summary><ul><li>' + link('#docs', t('Документация')) + '</li><li>' + link('#buttons', t('Кнопки')) + '</li></ul></details>'
  const middle = values.variant === 'collapsed' ? item(ellipsis) + separator : values.variant === 'dropdown' ? item(disclosure) + separator : ''
  const markup = '<div class="breadcrumb-preview"><nav class="palm-ui-breadcrumb" aria-label="' + escape(values.label) + '" dir="ltr"><ol class="palm-ui-breadcrumb-list">' +
    item(link('#home', values.home)) + separator + middle + item(link('#buttons', values.section)) + separator +
    item('<span class="palm-ui-breadcrumb-page" aria-current="page">' + escape(values.page) + '</span>') + '</ol></nav></div>'
  return {
    source: [
      "import '@palmui/tokens/palm.css'",
      "import '@palmui/styles/index.css'",
      '',
      bindingSource,
      '// HTML: <div id="palm-example"></div>',
      "const root = document.querySelector('#palm-example')",
      'root.innerHTML = ' + json(markup),
      'const destroy = bindBreadcrumbDisclosure(root)',
      '// destroy() when unmounting',
    ].join('\n'),
    mount(root) {
      root.innerHTML = markup
      return bindBreadcrumbDisclosure(root)
    },
  }
}
