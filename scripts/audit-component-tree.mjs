import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const severities = ['info', 'low', 'moderate', 'high', 'critical']
const read = path => JSON.parse(readFileSync(path, 'utf8'))
const write = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2) + '\n')

/** npm audit may exit nonzero for advisories or infrastructure errors.
 * Reject malformed reports and never represent a failed request as zero findings.
 */
export function classifyAudit(report, exitCode, expectedPackages = 0) {
  const counts = report?.metadata?.vulnerabilities
  const total = report?.metadata?.dependencies?.total
  if (report?.error || report?.auditReportVersion !== 2 ||
      !Number.isSafeInteger(total) || total < 0 || (expectedPackages > 0 && total === 0) ||
      !counts || severities.some(level => !Number.isSafeInteger(counts[level]) || counts[level] < 0) ||
      counts.total !== severities.reduce((sum, level) => sum + counts[level], 0)) {
    return { status: 'invalid-report' }
  }
  if (counts.high || counts.critical) return { status: 'vulnerable', counts, total }
  if (exitCode !== 0) return { status: 'audit-error', counts, total }
  return { status: 'pass', counts, total }
}

export function recordComponentAudit({ name, repository, revision, cwd, output, npm, execute = spawnSync }) {
  mkdirSync(output, { recursive: true })
  const evidence = { name, repository, revision }
  try {
    const lock = read(join(cwd, 'package-lock.json'))
    if (lock.lockfileVersion < 2 || !lock.packages?.['']) throw new Error('Missing resolved dependency lock')
    const installed = Object.entries(lock.packages).filter(([path, entry]) => path.includes('node_modules/') && !entry.link && typeof entry.version === 'string' && existsSync(join(cwd, path, 'package.json')))
    for (const [path, entry] of installed) {
      if (read(join(cwd, path, 'package.json')).version !== entry.version) throw new Error('Installed version differs from lock: ' + path)
    }
    write(join(output, name + '.lock.json'), lock)
    const result = execute(npm, ['audit', '--include=dev', '--json', '--audit-level=high', '--registry=https://registry.npmjs.org/'], {
      cwd, encoding: 'utf8', timeout: 90000, maxBuffer: 16 * 1024 * 1024,
      env: { ...process.env, CI: 'true' },
    })
    writeFileSync(join(output, name + '.stderr.txt'), result.stderr ?? '')
    if (result.error || result.signal) throw result.error ?? new Error('Audit terminated: ' + result.signal)
    const report = JSON.parse(result.stdout ?? '')
    write(join(output, name + '.audit.json'), report)
    Object.assign(evidence, classifyAudit(report, result.status, installed.length))
  } catch (error) {
    Object.assign(evidence, { status: 'audit-error', error: error instanceof Error ? error.message : String(error) })
  }
  write(join(output, name + '.summary.json'), evidence)
  console.log('COMPONENT_DEPENDENCY_AUDIT ' + JSON.stringify(evidence))
  return evidence
}

export function validateComponentAudits(expected, reports) {
  const names = new Set()
  for (const report of reports) {
    if (names.has(report.name) || !Object.hasOwn(expected, report.name) ||
        report.repository !== expected[report.name].repository || report.revision !== expected[report.name].revision ||
        report.status !== 'pass') throw new Error('Unsuccessful or unexpected component audit: ' + JSON.stringify(report))
    names.add(report.name)
  }
  const missing = Object.keys(expected).filter(name => !names.has(name))
  if (missing.length) throw new Error('Missing component dependency audits: ' + missing.join(', '))
  return names.size
}
