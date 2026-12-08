import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const patterns = [
  /(['"`])(?:fill-x|fill-y|underline-left|underline-right|underline-center|border-draw)\1/,
  /\b(?:CategoryScroller|CategoryScrollerProps|CategoryScrollBinding|mountCategoryScroller)\b/,
  /\bpalm-ui-category-scroller\b/,
  /(['"`])category-scroller\1/,
  /\b(?:TimeSlots|NativeTimeSlotsOptions|TimeSlotsProps|TimeSlotsBinding|mountTimeSlots)\b/,
  /\bpalm-ui-time-slots\b/,
  /(['"`])time-slots\1/,
  /(['"`])(?:bloom|volt|phenomenon|brutalist|alternative|shadow-grow|hard-shadow)\1/i,
  /\beffect\s*=\s*['"]pulse['"]/,
  /\bAlternativeSelect(?:ModeProps|Props|Option|Group)\b/,
  /\b(?:alternative-select|selectbox-alternative-)\b/,
  /\b(?:effect=(?:bloom|volt|phenomenon|brutalist|shadow-grow|hard-shadow|pulse)|variant=alternative)\b/,
]
const violations = []
function scan(dir) {
  if (!existsSync(dir)) return
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) { if (!['node_modules', 'licenses', '.git'].includes(entry.name)) scan(path); continue }
    if (!entry.isFile() || !/\.(?:[cm]?[jt]s|mts|vue|css|md)$/.test(entry.name)) continue
    const name = relative(root, path).replaceAll('\\', '/')
    // Old bookmark values are only accepted at this migration boundary.
    if (name === 'src/data/playgroundRoutes.ts') continue
    const source = readFileSync(path, 'utf8')
    for (const pattern of patterns) {
      const match = pattern.exec(source)
      if (match) violations.push(name + ':' + (source.slice(0, match.index).split('\n').length) + ': ' + match[0])
    }
    // YouTube remains a legitimate video provider, but never a spinner preset.
    if (/(?:spinner|indicator|progress)/i.test(entry.name) && /(['"`])youtube\1/.test(source))
      violations.push(name + ': reference-derived spinner variant')
  }
}
scan(join(root, 'src'))
scan(join(root, 'styles'))
scan(join(root, 'docs', 'components'))
const scope = join(root, 'node_modules', '@palmui')
for (const name of readdirSync(scope)) {
  for (const part of ['src', 'dist', 'styles']) scan(join(scope, name, part))
}
assert.deepEqual(violations, [], 'Legacy public UI names found outside the bookmark migration boundary')

// Catalog entries representing real Vue components must match the public bridge exports.
// CSS primitives, foundation pages and engine adapters deliberately have no component export.
const catalogSource = readFileSync(join(root, 'src/data/catalog.ts'), 'utf8')
const bridgeSource = readFileSync(join(root, 'src/components/ui/index.ts'), 'utf8')
const entries = [...catalogSource.matchAll(/\bid:\s*'([^']+)',\s*title:\s*'([^']+)'/g)]
const exceptions = new Map([
  ['colors', 'Color system'], ['typography', 'Typography'],
  ['feedback', 'Badge / Alert'], ['cards', 'Card'],
  ['mention-input', 'MentionInput'], ['audio-player', 'AudioPlayer'],
  ['notifications', 'ToastNotifications'],
])
const publicNames = new Set([...bridgeSource.matchAll(/^export\s*\{([^}]+)\}\s*from\s*['"]@palmui\/vue-[^'"]+['"]/gm)]
  .flatMap(match => match[1].split(',').map(name => name.trim().split(/\s+as\s+/).at(-1))))
assert.ok(entries.length > 50, 'Catalog naming audit must include the complete catalog')
assert.equal(new Set(entries.map(match => match[1])).size, entries.length, 'Duplicate catalog routes')
assert.equal(new Set(entries.map(match => match[2])).size, entries.length, 'Duplicate catalog names')
for (const [, id, title] of entries) {
  if (exceptions.has(id)) assert.equal(title, exceptions.get(id), id)
  else assert.ok(publicNames.has(title), id + ': ' + title + ' is not a public Vue component export')
}
console.log('Public UI naming contract verified')
