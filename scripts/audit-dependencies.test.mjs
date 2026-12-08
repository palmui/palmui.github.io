import test from 'node:test'
import assert from 'node:assert/strict'
import { externalVersions, inspectRegistry, auditDependencies } from './audit-dependencies.mjs'

const name = '@example/engine'
const version = '2.0.0'
const metadata = {
  name, 'dist-tags': { latest: version },
  versions: { '1.0.0': { deprecated: 'Old engine' }, [version]: {} },
}
const json = data => new Response(JSON.stringify(data), { status: 200 })
const lookup = data => async () => json(data)

test('only exact external runtime versions are included', () => {
  const dependencies = externalVersions({
    dependencies: { '@palmui/core': '^0.1.0', [name]: version, audio: '0.1.0-alpha.0' },
    devDependencies: { tooling: '1.0.0' },
  })
  assert.equal(dependencies.length, 2)
  assert.deepEqual(Object.fromEntries(dependencies.map(({ name, version }) => [name, version])),
    { [name]: version, audio: '0.1.0-alpha.0' })
  assert.throws(() => externalVersions({ dependencies: { [name]: '^2.0.0' } }), /exact external/)
})

test('registry lookup encodes scoped names and reports exact versions and deprecation', async () => {
  const current = await inspectRegistry({ name, version }, async (url, options) => {
    assert.equal(url.origin, 'https://registry.npmjs.org')
    assert.equal(decodeURIComponent(url.pathname), '/' + name)
    assert.equal(options.redirect, 'error')
    return json(metadata)
  })
  assert.equal(current.status, 'current')
  assert.equal(current.published, true)
  assert.equal(current.deprecated, null)
  const older = await inspectRegistry({ name, version: '1.0.0' }, lookup(metadata))
  assert.equal(older.status, 'different-latest')
  assert.equal(older.latest, version)
  assert.equal(older.deprecated, 'Old engine')
})

test('unpublished source versions and prereleases are not confused with network failures', async () => {
  const unpublished = await inspectRegistry({ name, version: '3.0.0-alpha.0' }, lookup(metadata))
  assert.equal(unpublished.status, 'version-not-published')
  assert.equal(unpublished.published, false)
  assert.equal(unpublished.latest, version)
  const missing = await inspectRegistry({ name, version }, async () => new Response(null, { status: 404 }))
  assert.equal(missing.status, 'package-not-found')
  const unavailable = await inspectRegistry({ name, version }, async () => new Response(null, { status: 503 }))
  assert.equal(unavailable.status, 'registry-error')
  const malformed = await inspectRegistry({ name, version }, lookup({ name, versions: {} }))
  assert.equal(malformed.status, 'registry-error')
  const rejected = await inspectRegistry({ name, version }, async () => { throw new Error('network') })
  assert.equal(rejected.status, 'registry-error')
})

test('audit checks every external runtime dependency independently', async () => {
  const results = await auditDependencies({ dependencies: { [name]: version, 'other-engine': '1.0.0', '@palmui/core': '^0.1.0' } }, async url => {
    if (url.pathname === '/other-engine') return new Response(null, { status: 404 })
    return json(metadata)
  })
  assert.deepEqual(Object.fromEntries(results.map(({ name, status }) => [name, status])), {
    [name]: 'current', 'other-engine': 'package-not-found',
  })
})
