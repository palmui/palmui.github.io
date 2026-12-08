import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const registry = 'https://registry.npmjs.org/'
const exactVersion = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/
const packageName = /^(?:@[a-z0-9._~-]+\/)?[a-z0-9._~-]+$/

/** Compare direct external runtime baselines with the registry's latest tag.
 * Matching versions do not establish equivalence of source-built tarballs.
 * Bootstrap separately pins and verifies the source revisions.
 */
export function externalVersions(manifest) {
  return Object.entries(manifest.dependencies ?? {})
    .filter(([name]) => !name.startsWith('@palmui/'))
    .map(([name, version]) => {
      if (!packageName.test(name) || typeof version !== 'string' || !exactVersion.test(version)) {
        throw new Error('Expected an exact external runtime version: ' + name)
      }
      return { name, version }
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'en'))
}

export async function inspectRegistry({ name, version }, request = fetch) {
  const result = { name, version, latest: null, published: false, deprecated: null }
  try {
    const response = await request(new URL(encodeURIComponent(name), registry), {
      headers: { accept: 'application/vnd.npm.install-v1+json' },
      redirect: 'error',
      signal: AbortSignal.timeout(20000),
    })
    if (response.status === 404) return { ...result, status: 'package-not-found' }
    if (!response.ok) throw new Error('HTTP ' + response.status)
    const data = await response.json()
    const latest = data['dist-tags']?.latest
    if (data.name !== name || !data.versions || typeof data.versions !== 'object'
        || typeof latest !== 'string' || !exactVersion.test(latest)
        || !Object.hasOwn(data.versions, latest)) {
      throw new Error('Invalid npm registry metadata')
    }
    const published = Object.hasOwn(data.versions, version)
    const deprecated = published && typeof data.versions[version]?.deprecated === 'string'
      ? data.versions[version].deprecated || null
      : null
    return {
      ...result, latest, published, deprecated,
      status: !published ? 'version-not-published' : version === latest ? 'current' : 'different-latest',
    }
  } catch (error) {
    return { ...result, status: 'registry-error', error: error instanceof Error ? error.message : String(error) }
  }
}

export async function auditDependencies(manifest, request = fetch) {
  const dependencies = externalVersions(manifest)
  const results = []
  for (let offset = 0; offset < dependencies.length; offset += 4) {
    results.push(...await Promise.all(dependencies.slice(offset, offset + 4)
      .map(dependency => inspectRegistry(dependency, request))))
  }
  return results
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = new URL('../', import.meta.url)
  const manifest = JSON.parse(await readFile(new URL('package.json', root), 'utf8'))
  const results = await auditDependencies(manifest)
  const report = {
    registry, checkedAt: new Date().toISOString(),
    scope: 'direct external runtime dependencies; npm latest dist-tag',
    results,
  }
  const output = fileURLToPath(new URL('artifacts/dependency-audit.json', root))
  await mkdir(dirname(output), { recursive: true })
  await writeFile(output, JSON.stringify(report, null, 2) + '\n')
  for (const result of results) console.log(JSON.stringify(result))
  // Availability and differing dist-tags are reported, not deployment gates.
  // Never confuse transport/metadata failures with unpublished versions.
  if (results.some(result => result.status === 'registry-error')) process.exitCode = 1
}
