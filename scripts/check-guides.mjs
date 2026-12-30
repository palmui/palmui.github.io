import { execFileSync } from 'node:child_process'
import { accessSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const guides = join(root, 'docs/components')
const output = join(root, 'artifacts')
mkdirSync(output, { recursive: true })
// Keep the consumer inside the checkout so imports resolve to the installed public packages.
const consumer = mkdtempSync(join(output, 'guide-examples-'))
const styles = new Set()
let examples = 0

try {
  for (const file of readdirSync(guides).filter(name => name.endsWith('.md'))) {
    const markdown = readFileSync(join(guides, file), 'utf8')
    if (/`(?:design-tokens\/)?(?:dist|styles)\/[^\s`]+\.css`|\/tree\/main\/vendor\b/.test(markdown)) {
      throw new Error(file + ' references a retired stylesheet or vendor directory')
    }
    for (const [specifier] of markdown.matchAll(/@palmui\/[\w-]+\/[\w./-]+\.css\b/g)) styles.add(specifier)
    let index = 0
    for (const [, source] of markdown.matchAll(/^```vue[ \t]*\r?\n([\s\S]*?)^```[ \t]*\r?$/gm)) {
      if (!source.includes('<script')) continue
      writeFileSync(join(consumer, file.slice(0, -3) + '-' + ++index + '.vue'), source)
      examples++
    }
  }
  if (!examples || !styles.size) throw new Error('No Vue examples or styles found in the component guides')
  for (const specifier of styles) accessSync(new URL(import.meta.resolve(specifier)))
  writeFileSync(join(consumer, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler',
      types: ['vite/client'], strict: true, exactOptionalPropertyTypes: true, skipLibCheck: true, noEmit: true,
    },
    vueCompilerOptions: { strictTemplates: true },
    include: ['*.vue'],
  }))
  execFileSync(process.execPath, [join(root, 'node_modules/vue-tsc/bin/vue-tsc.js'), '-p', consumer], { stdio: 'inherit' })
  console.log('Checked ' + examples + ' Vue examples and ' + styles.size + ' stylesheet imports')
} finally {
  rmSync(consumer, { recursive: true, force: true })
}
