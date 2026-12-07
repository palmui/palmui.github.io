import { bindSelection } from './nativeSelectionBinding.mjs'
import bindingSource from './nativeSelectionBinding.mjs?raw'
import { escape, attr, json, type NativeExample } from './nativeExampleFactory'
import type { PlaygroundValues, PropValue } from './types'

// The outline path matches the Vue primitive and the MIT-licensed source
// credited in @palmui/vue-primitives and @palmui/styles.
const outlinePath = 'M5,10.75 L8.5,14.25 L19.4,2.3 C18.8333333,1.43333333 18.0333333,1 17,1 L4,1 C2.35,1 1,2.35 1,4 L1,17 C1,18.65 2.35,20 4,20 L17,20 C18.65,20 20,18.65 20,17 L20,7.99769186'
const tickPath = 'm5.5 10.5 3.4 3.4 6.6-6.8'

export function nativeSelectionExample(id: string, values: PlaygroundValues, t: (message: string) => string, onUpdate: (key: string, value: PropValue) => void): NativeExample | undefined {
  const label = escape(values.label)
  const disabled = attr('disabled', values.disabled === true)
  const checked = attr('checked', values.value === true)
  let markup: string
  if (id === 'checkbox') {
    const variant = values.variant === 'bounce' ? 'bounce' : 'outline'
    const bounce = variant === 'bounce'
    markup = '<label class="palm-ui-checkbox" data-variant="' + variant + '"><span class="palm-ui-checkbox__box"><input type="checkbox" class="palm-ui-checkbox__input"' + checked + disabled + '><svg viewBox="0 0 21 21" class="palm-ui-checkbox__mark' + (bounce ? ' palm-ui-checkbox__tick' : '') + '" aria-hidden="true" focusable="false"><path d="' + (bounce ? tickPath : outlinePath) + '"></path></svg>' + (bounce ? '<span class="palm-ui-checkbox__cover" aria-hidden="true"></span>' : '') + '</span>' + (label ? '<span class="palm-ui-checkbox__label">' + label + '</span>' : '') + '</label>'
  } else if (id === 'switcher') {
    markup = '<label class="palm-ui-switch"><input type="checkbox" role="switch" class="palm-ui-switch__input"' + checked + disabled + '><span>' + label + '</span></label>'
  } else if (id === 'radio') {
    const options = [['email', 'Email'], ['push', 'Push'], ['none', 'Не получать']] as const
    markup = '<fieldset class="radio-preview"><legend>' + label + '</legend>' + options.map(([value, name]) =>
      '<label class="palm-ui-radio"><input type="radio" class="palm-ui-radio__input" name="palm-demo-radio" value="' + value + '"' + attr('checked', values.value === value) + disabled + '><span class="palm-ui-radio__indicator" aria-hidden="true"><span class="palm-ui-radio__dot"></span></span><span class="palm-ui-radio__label">' + escape(t(name)) + '</span></label>'
    ).join('') + '</fieldset>'
  } else {
    return undefined
  }
  return {
    source: [
      "import '@palmui/tokens/palm.css'",
      "import '@palmui/styles/index.css'",
      '',
      bindingSource,
      '// HTML: <div id="palm-example"></div>',
      "const root = document.querySelector('#palm-example')",
      'root.innerHTML = ' + json(markup),
      'const destroy = bindSelection(root, value => console.log(value))',
      '// destroy() when unmounting',
    ].join('\n'),
    mount(root) {
      root.innerHTML = markup
      return bindSelection(root, value => onUpdate('value', value))
    },
  }
}
