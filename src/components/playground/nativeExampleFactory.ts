import type { PlaygroundValues } from './types'

export interface NativeExample {
  source: string
  mount(root: HTMLElement): () => void
  update?(values: PlaygroundValues, t: (message: string) => string, locale: string): void
}

type Cleanup = () => void
export type Lookup = <T extends HTMLElement = HTMLElement>(key: string) => T
type Mount = (root: HTMLElement, el: Lookup) => Cleanup
export const escape = (value: unknown) => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]!))
export const json = (value: unknown) => JSON.stringify(value)
export const attr = (name: string, value: boolean) => value ? ' ' + name : ''
export function example(family: string, imports: string[], markup: string, setup: string, mount: Mount, extraCss: readonly string[] = []): NativeExample {
  const source = [
    "import '@palmui/tokens/palm.css'",
    "import '@palmui/styles/index.css'",
    "import '@palmui/" + family + "/styles.css'",
    ...extraCss.map(path => "import '" + path + "'"),
    "import { " + imports.join(', ') + " } from '@palmui/" + family + "'",
    '',
    '// HTML: <div id="palm-example"></div>',
    "const root = document.querySelector('#palm-example')",
    'root.innerHTML = ' + json(markup),
    "const el = key => root.querySelector('[data-demo=\"' + key + '\"]')",
    setup,
  ].join('\n')
  return {
    source,
    mount(root: HTMLElement) {
      root.innerHTML = markup
      const el: Lookup = <T extends HTMLElement = HTMLElement>(key: string) => {
        const node = root.querySelector<T>('[data-demo="' + key + '"]')
        if (!node) throw new Error('Missing native demo element: ' + key)
        return node
      }
      return mount(root, el)
    },
  }
}
