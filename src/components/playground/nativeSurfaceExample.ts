import { escape, json, type NativeExample } from './nativeExampleFactory'
import { glyph } from './nativeGlyphs'
import type { PlaygroundValues } from './types'

export function nativeSurfaceExample(values: PlaygroundValues): NativeExample {
  const tones = ['white', 'accent', 'green', 'yellow', 'red', 'blue'] as const
  const tone = tones.find(value => value === values.tone) ?? 'accent'
  const color = ' palm-ui-tone--' + tone
  const markup = values.control === 'alert'
    ? '<div class="palm-ui-alert palm-ui-alert--tone' + color + '" role="status">' +
      (values.icon === true ? glyph('bell', 20) : '') +
      '<div><strong>' + escape(values.title) + '</strong><p>' + escape(values.text) + '</p></div></div>'
    : '<span class="palm-ui-badge palm-ui-badge--tone' + color + '">' +
      (values.icon === true ? glyph('check', 14) : '') + escape(values.text) + '</span>'
  return {
    source: [
      "import '@palmui/tokens/palm.css'",
      "import '@palmui/styles/index.css'",
      '',
      '// HTML: <div id="palm-example"></div>',
      "const root = document.querySelector('#palm-example')",
      'root.innerHTML = ' + json(markup),
    ].join('\n'),
    mount(root) { root.innerHTML = markup; return () => {} },
  }
}
