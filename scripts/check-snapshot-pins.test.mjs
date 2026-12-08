import test from 'node:test'
import assert from 'node:assert/strict'
import { readTestedPins, verifySnapshotPins } from './check-snapshot-pins.mjs'

const core='a'.repeat(40), calendar='b'.repeat(40),engine='c'.repeat(40),vue='d'.repeat(40)
const workflow = [
  '      - uses: actions/checkout@some-action',
  '        with:',
  '          repository: palmui/core',
  '          ref: '+core,
  '          path: .dependencies/core',
  '      - uses: actions/checkout@some-action',
  '        with:',
  '          repository: palmui/date-picker',
  '          ref: '+calendar,
  '          path: .dependencies/date-picker',
  '      - uses: actions/checkout@some-action',
  '        with:',
  '          repository: Shelamkoff/date-picker',
  '          ref: '+engine,
].join('\n')
const pins={core,'date-picker':calendar,vue}
test('exact source snapshot is compatible with the Vue CI checkout set',()=>{
  assert.equal(verifySnapshotPins(workflow,pins,engine),3)
  assert.equal(verifySnapshotPins(workflow.replaceAll('\n','\r\n'),pins,engine),3)
})
test('stale calendar field or engine revisions fail before packages are built',()=>{
  assert.throws(()=>verifySnapshotPins(workflow,{...pins,'date-picker':core},engine),/date-picker: gallery/)
  assert.throws(()=>verifySnapshotPins(workflow,pins,calendar),/date-picker-engine: gallery/)
})
test('missing, extra, duplicate or unpinned checkouts are rejected',()=>{
  assert.throws(()=>verifySnapshotPins(workflow.replace('repository: palmui/core','repository: other/core'),pins,engine),/core: gallery/)
  assert.throws(()=>verifySnapshotPins(workflow+'\n          repository: palmui/table\n          ref: '+core,pins,engine),/table: missing gallery/)
  assert.throws(()=>readTestedPins(workflow+'\n          repository: palmui/core\n          ref: '+core),/Duplicate/)
  assert.throws(()=>readTestedPins(workflow.replace('ref: '+core,'ref: main')),/Missing immutable/)
})
