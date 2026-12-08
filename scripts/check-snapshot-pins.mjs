import assert from 'node:assert/strict'

// This is the explicitly pinned checkout format used by the Vue CI workflow,
// not a general YAML parser. Reject missing or ambiguous entries.
export function readTestedPins(workflow) {
  const pins = new Map()
  const lines = workflow.split(/\r?\n/)
  for (let i=0;i<lines.length;i++) {
    const repository = /^\s*repository:\s*(palmui\/[\w-]+|Shelamkoff\/date-picker)\s*$/.exec(lines[i])
    if (!repository) continue
    const name = repository[1] === 'Shelamkoff/date-picker' ? 'date-picker-engine' : repository[1].slice('palmui/'.length)
    const ref = /^\s*ref:\s*([0-9a-f]{40})\s*$/.exec(lines[i+1]??'')
    assert.ok(ref, 'Missing immutable Vue CI revision for '+name)
    assert.ok(!pins.has(name), 'Duplicate Vue CI checkout: '+name)
    pins.set(name, ref[1])
  }
  return pins
}

export function verifySnapshotPins(workflow, pins, calendarRevision) {
  const tested = readTestedPins(workflow)
  const expected = new Map(Object.entries(pins).filter(([name])=>name!=='vue'))
  expected.set('date-picker-engine',calendarRevision)
  const differences = []
  for (const [name,revision] of expected) {
    if (tested.get(name)!==revision) differences.push(name+': gallery '+revision+'; Vue CI '+(tested.get(name)??'missing'))
  }
  for (const name of tested.keys()) if (!expected.has(name)) differences.push(name+': missing gallery revision')
  assert.deepEqual(differences, [], 'Gallery dependency snapshot must match the pinned Vue CI checkout set')
  return expected.size
}
