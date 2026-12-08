import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const local = name => name.startsWith('@palmui/')
const adapter = name => name === '@palmui/vue' || name.startsWith('@palmui/vue-')
const vueRuntime = name => name === 'vue' || name.startsWith('@vue/') || adapter(name)
const dependencies = manifest => [...new Set(Object.keys({
  ...manifest.dependencies, ...manifest.optionalDependencies, ...manifest.peerDependencies,
}))]

// npm optionalDependencies override dependencies; required peers remain
// required even if a separate optional relationship names the same package.
function requiredDependency(manifest, name) {
  return (Object.hasOwn(manifest.dependencies ?? {}, name) &&
    !Object.hasOwn(manifest.optionalDependencies ?? {}, name)) ||
    (Object.hasOwn(manifest.peerDependencies ?? {}, name) &&
      manifest.peerDependenciesMeta?.[name]?.optional !== true)
}

/** Validate runtime/peer package relationships; dev-only tooling is not a runtime edge. */
export function checkGraph(manifests) {
  const edges = new Map(), requiredEdges = new Map()
  for (const [name, manifest] of manifests) {
    assert.equal(manifest.name, name, 'Unexpected package identity: ' + name)
    const deps = dependencies(manifest)
    if (!adapter(name)) {
      for (const dep of deps) assert.ok(!vueRuntime(dep), name + ' depends on Vue runtime: ' + dep)
    }
    const internal = deps.filter(local)
    for (const dep of internal) {
      if (requiredDependency(manifest, dep)) assert.ok(manifests.has(dep), name + ' has an undeclared package owner in the gallery: ' + dep)
    }
    const installed = internal.filter(dep => manifests.has(dep))
    edges.set(name, installed)
    requiredEdges.set(name, installed.filter(dep => requiredDependency(manifest, dep)))
  }
  const done = new Set(), active = new Set(), path = []
  function visit(name) {
    if (active.has(name)) throw new Error('Palm UI dependency cycle: ' + [...path.slice(path.indexOf(name)), name].join(' -> '))
    if (done.has(name)) return
    active.add(name)
    path.push(name)
    for (const dep of requiredEdges.get(name)) visit(dep)
    path.pop()
    active.delete(name)
    done.add(name)
  }
  for (const name of edges.keys()) visit(name)
  return edges
}

function* targets(value) {
  if (typeof value === 'string') yield value
  else if (value && typeof value === 'object') {
    for (const child of Object.values(value)) yield* targets(child)
  }
}

function inside(root, path) {
  const rel = relative(root, path)
  return rel !== '..' && !rel.startsWith('..' + sep) && !isAbsolute(rel)
}

/** Inspect the package as installed, including type and browser conditions. */
export function checkExports(root, manifest) {
  assert.ok(manifest.exports, 'Missing public exports: ' + manifest.name)
  const publicTargets = [...targets(manifest.exports)]
  assert.ok(publicTargets.length, 'Empty public exports: ' + manifest.name)
  const legacyTargets = ['main','module','types','typings'].flatMap(key => {
    const value = manifest[key]
    return typeof value === 'string' ? [value.startsWith('./') ? value : './' + value] : []
  })
  const files = [...new Set([...publicTargets, ...legacyTargets])]
  for (const target of files) {
    assert.ok(target.startsWith('./'), 'Invalid export target: ' + manifest.name + ' ' + target)
    const absolute = resolve(root, target)
    assert.ok(inside(root, absolute), 'Export escapes its package: ' + manifest.name + ' ' + target)
    if (!target.includes('*')) {
      assert.ok(existsSync(absolute) && statSync(absolute).isFile(), 'Missing export file: ' + manifest.name + ' ' + target)
      assert.ok(inside(realpathSync(root), realpathSync(absolute)), 'Export symlink escapes package: ' + manifest.name + ' ' + target)
      continue
    }
    const parts = target.slice(2).split('*')
    const escapePattern = value => value.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g, '\\    const parts = target.slice(2).split('*')
    const prefix = dirname(parts[0] + 'placeholder')')
    // Node substitutes the same captured subpath at every * in a target.
    const expression = new RegExp('^' + escapePattern(parts[0]) + '(.*)' +
      parts.slice(1).map((part, index) => escapePattern(part) + (index < parts.length - 2 ? '\\1' : '')).join('') + '
    const folder = resolve(root, prefix)
    assert.ok(inside(root, folder) && existsSync(folder), 'Missing export pattern directory: ' + manifest.name + ' ' + target)
    const candidates = readdirSync(folder, {recursive:true, withFileTypes:true}).filter(entry => entry.isFile())
    const matches = candidates.some(entry => {
      const file = join(entry.parentPath ?? entry.path, entry.name)
      const exported = relative(root, file).split(sep).join('/')
      return expression.test(exported) && inside(realpathSync(root), realpathSync(file))
    })
    assert.ok(matches, 'Empty export pattern: ' + manifest.name + ' ' + target)
  }
  return files.length
}

/** Resolve installed package owners from each dependent's directory. */
function resolveManifest(from, name, root, optional = false) {
  for (let folder = from; inside(root, folder); folder = dirname(folder)) {
    const candidate = join(folder, 'node_modules', name, 'package.json')
    if (existsSync(candidate)) return realpathSync(candidate)
    if (folder === root || dirname(folder) === folder) break
  }
  if (optional) return undefined
  throw new Error('Missing installed dependency: ' + name + ' from ' + from)
}

export function checkInstalledPackages(root) {
  const read = path => JSON.parse(readFileSync(path, 'utf8'))
  const gallery = read(join(root, 'package.json'))
  const names = Object.keys(gallery.dependencies ?? {}).filter(local)
  assert.ok(names.length, 'No Palm UI packages declared')
  const locations = new Map(names.map(name => [name, resolveManifest(root, name, root)]))
  const manifests = new Map(names.map(name => [name, read(locations.get(name))]))
  checkGraph(manifests)
  let exportsCount = 0, edgesCount = 0
  for (const [name, manifest] of manifests) {
    const folder = dirname(locations.get(name))
    exportsCount += checkExports(folder, manifest)
    for (const dep of dependencies(manifest).filter(local)) {
      const expected = locations.get(dep)
      const actual = resolveManifest(folder, dep, root, !requiredDependency(manifest, dep) && expected === undefined)
      if (actual === undefined) continue
      assert.equal(actual, expected, name + ' resolves a second installed copy or undeclared owner of ' + dep)
      edgesCount++
    }
  }
  const nativeCount = names.filter(name => !adapter(name)).length
  return { packages:names.length, native:nativeCount, adapters:names.length-nativeCount, edges:edgesCount, exportTargets:exportsCount }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('../', import.meta.url))
  const result = checkInstalledPackages(root)
  console.log('Palm UI installed package audit: ' + JSON.stringify(result))
}
)
    const prefix = dirname(parts[0] + 'placeholder')
    const folder = resolve(root, prefix)
    assert.ok(inside(root, folder) && existsSync(folder), 'Missing export pattern directory: ' + manifest.name + ' ' + target)
    const candidates = readdirSync(folder, {recursive:true, withFileTypes:true}).filter(entry => entry.isFile())
    const matches = candidates.some(entry => {
      const file = join(entry.parentPath ?? entry.path, entry.name)
      const exported = relative(root, file).split(sep).join('/')
      return exported.startsWith(parts[0]) && exported.endsWith(parts.at(-1)) && inside(realpathSync(root), realpathSync(file))
    })
    assert.ok(matches, 'Empty export pattern: ' + manifest.name + ' ' + target)
  }
  return files.length
}

/** Resolve installed package owners from each dependent's directory. */
function resolveManifest(from, name, root) {
  for (let folder = from; inside(root, folder); folder = dirname(folder)) {
    const candidate = join(folder, 'node_modules', name, 'package.json')
    if (existsSync(candidate)) return realpathSync(candidate)
    if (folder === root || dirname(folder) === folder) break
  }
  throw new Error('Missing installed dependency: ' + name + ' from ' + from)
}

export function checkInstalledPackages(root) {
  const read = path => JSON.parse(readFileSync(path, 'utf8'))
  const gallery = read(join(root, 'package.json'))
  const names = Object.keys(gallery.dependencies ?? {}).filter(local)
  assert.ok(names.length, 'No Palm UI packages declared')
  const locations = new Map(names.map(name => [name, resolveManifest(root, name, root)]))
  const manifests = new Map(names.map(name => [name, read(locations.get(name))]))
  const edges = checkGraph(manifests)
  let exportsCount = 0, edgesCount = 0
  for (const [name, manifest] of manifests) {
    const folder = dirname(locations.get(name))
    exportsCount += checkExports(folder, manifest)
    for (const dep of edges.get(name)) {
      assert.equal(resolveManifest(folder, dep, root), locations.get(dep), name + ' resolves a second installed copy of ' + dep)
      edgesCount++
    }
  }
  const nativeCount = names.filter(name => !adapter(name)).length
  return { packages:names.length, native:nativeCount, adapters:names.length-nativeCount, edges:edgesCount, exportTargets:exportsCount }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('../', import.meta.url))
  const result = checkInstalledPackages(root)
  console.log('Palm UI installed package audit: ' + JSON.stringify(result))
}
