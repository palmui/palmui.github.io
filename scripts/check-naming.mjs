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
console.log('Public UI naming contract verified')
