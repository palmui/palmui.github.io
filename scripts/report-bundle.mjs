import assert from 'node:assert/strict'
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const dist = resolve(root, 'dist')
const manifest = JSON.parse(readFileSync(join(dist, '.vite/manifest.json'), 'utf8'))
const entries = Object.keys(manifest).filter(key => manifest[key].isEntry)
assert.ok(entries.length, 'Production build has no entry')

function closure(roots) {
  const keys = new Set()
  const visit = key => {
    if (keys.has(key)) return
    const entry = manifest[key]
    assert.ok(entry, 'Missing manifest dependency: ' + key)
    keys.add(key)
    for (const dep of entry.imports ?? []) visit(dep)
  }
  for (const key of roots) visit(key)
  return keys
}
function files(keys) {
  const paths = new Set()
  for (const key of keys) {
    const entry = manifest[key]
    if (/\.(js|css)$/.test(entry.file)) paths.add(entry.file)
    for (const css of entry.css ?? []) paths.add(css)
  }
  return paths
}
const measured = new Map()
function measure(file) {
  if (!measured.has(file)) {
    const data = readFileSync(join(dist, file))
    measured.set(file, {file, bytes:data.byteLength, gzipBytes:gzipSync(data).byteLength})
  }
  return measured.get(file)
}
function total(paths) {
  const sizes = [...paths].map(measure)
  return {files:sizes.length, bytes:sizes.reduce((n,x)=>n+x.bytes,0), gzipBytes:sizes.reduce((n,x)=>n+x.gzipBytes,0)}
}
function sorted(paths) { return [...paths].map(measure).sort((a,b)=>b.bytes-a.bytes) }

const initialKeys = closure(entries)
const initialFiles = files(initialKeys)
const initialScripts = new Set([...initialFiles].filter(file=>file.endsWith('.js')))
const initialStyles = new Set([...initialFiles].filter(file=>file.endsWith('.css')))
const deferred = [
  'src/components/gallery/DocumentationPage.vue',
  'src/components/playground/ComponentPlayground.vue',
  'src/components/playground/NativeComponentPreview.vue',
  'src/components/playground/PlaygroundSource.vue',
  'src/components/playground/nativePasswordExample.ts',
  'src/components/playground/nativeVideoExample.ts',
  'src/components/playground/nativeInlineExample.ts',
  'src/components/playground/highlightVue.ts',
]
for (const key of deferred) {
  const entry = manifest[key]
  assert.ok(entry, 'Expected lazy entry missing: '+key)
  assert.ok(!initialFiles.has(entry.file), 'Lazy entry loaded by initial shell: '+key)
}
// Component-only styles must not be loaded with the landing page. Verify
// both absence from the entry and presence in the lazy playground closure.
const playgroundFiles = files(closure(['src/components/playground/ComponentPlayground.vue']))
const cssText = paths => [...paths].filter(file => file.endsWith('.css')).map(file => readFileSync(join(dist,file),'utf8')).join('\n')
const shellCSS = cssText(initialStyles)
const playgroundCSS = cssText(playgroundFiles)
for (const selector of ['.palm-ui-table__sort','.palm-ui-video-playlist__row','.palm-ui-tone-picker__swatch']) {
  assert.ok(!shellCSS.includes(selector), 'Component-only CSS loaded by initial shell: '+selector)
  assert.ok(playgroundCSS.includes(selector), 'Missing lazy component CSS: '+selector)
}
const allAssets = new Set(readdirSync(dist,{recursive:true}).map(path=>String(path)).filter(path=>/\.(js|css)$/.test(path)).map(path=>relative(dist,join(dist,path)).split('\\').join('/')))
const dynamicEntries = Object.keys(manifest).filter(key=>manifest[key].isDynamicEntry).map(key=>{
  const additional = new Set([...files(closure([key]))].filter(file=>!initialFiles.has(file)))
  return {key,...total(additional)}
}).sort((a,b)=>b.bytes-a.bytes)
const moduleChunks = JSON.parse(readFileSync(join(root,'artifacts','bundle-modules.json'),'utf8'))
const initialModules = moduleChunks.filter(chunk => initialScripts.has(chunk.file)).flatMap(chunk => chunk.modules)
assert.ok(initialModules.length, 'Missing initial module attribution')
const moduleGroups = new Map()
for (const module of initialModules) {
  const match = module.id.match(/(?:^|\/)node_modules\/((?:@[^/]+\/)?[^/]+)/)
  const group = match?.[1] ?? (module.id.startsWith('src/') ? 'gallery' : 'generated/other')
  moduleGroups.set(group, (moduleGroups.get(group) ?? 0) + module.renderedLength)
}
// The landing page uses the focused navigation entry, not TreeView or its
// search/telephone/masking dependencies. Detect accidental eager imports.
for (const name of ['@palmui/vue-select','@palmui/vue-forms','libphonenumber-js','imask']) {
  assert.ok(!moduleGroups.has(name), 'Unexpected form dependency in initial JavaScript: '+name)
}
const attribution = {
  groups: [...moduleGroups].map(([name,renderedLength])=>({name,renderedLength})).sort((a,b)=>b.renderedLength-a.renderedLength),
  modules: initialModules.sort((a,b)=>b.renderedLength-a.renderedLength).slice(0,40),
}
const result = {
  initial: {scripts:total(initialScripts), styles:total(initialStyles), chunks:sorted(initialFiles)},
  attribution,
  all:total(allAssets),
  largest:sorted(allAssets).slice(0,20),
  dynamicEntries,
}
const output = join(root,'artifacts')
mkdirSync(output,{recursive:true})
writeFileSync(join(output,'bundle-report.json'),JSON.stringify(result,null,2)+'\n')
console.log('Bundle audit: initial JS '+result.initial.scripts.bytes+' bytes ('+result.initial.scripts.gzipBytes+' gzip); initial CSS '+result.initial.styles.bytes+' bytes ('+result.initial.styles.gzipBytes+' gzip); '+dynamicEntries.length+' dynamic entries.')
console.log('Largest assets: '+JSON.stringify(result.largest.slice(0,10)))
console.log('Initial module attribution: '+JSON.stringify(attribution.groups.slice(0,20)))
