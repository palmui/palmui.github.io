import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync, existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { verifySnapshotPins } from './check-snapshot-pins.mjs'
import { recordComponentAudit } from './audit-component-tree.mjs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const temp = mkdtempSync(join(tmpdir(), 'palmui-gallery-'))
const packed = join(temp, 'packages')
mkdirSync(packed)
const pins = {
  tokens: 'cec025b13bd1e868267120438fcc9e8a80a22f0b',
  styles: 'e326d8a214c581bd2b32c2ab0e8dc493ac23d455',
  core: '659d6514f00f67c1445009a658462372c5108a05',
  modal: '02b17e9e0f355e00ecd36267352bb477116dcccd',
  forms: '11c49e1712e600e3794920a96923524e48676287',
  popover: '62b2006c63c29ab97090099943d0b4f2f3e048ae',
  select: '29ceb9db8732412b0710ad9b98b1c811cc929e8b',
  navigation: '5264f603845fd6399022f642393aee0ae9632dea',
  disclosure: 'c49739b4521f77d81caf9e87dc503677089c104e',
  choice: 'be1d01b83765fa6d6d3551359027b5db659e3ca0',
  slider: 'da12d78e8916b871da6e080e2910fe29a0f250eb',
  upload: 'ebc2fb85774da575214542fa1055567b1fa1ef42',
  table: '91a559b8cda5101832ed5b7e631d4337039c5328',
  filters: '66a2aac4f9406ab26fc58481a39280614a7bea70',
  feedback: '3c337ced6339466d814e7c6dfeec4739b1d11b70',
  cards: 'b8e6b256279545a992e0a8085124139c5a366e8e',
  'date-picker': '9200f4d7a4506c3e334a2d7ad445db2bac733228',
  booking: '6a210b823f5449f6ae53393e7a5782d50008b5d9',
  'color-picker': '7340b615b9df9adc65dc6ce84f5de171b2af8872',
  carousel: '327e1f45f05cda23ed63313a4a4262a584948227',
  media: '84a8bbcac61f9583c50d72d2dd2fd053596d4421',
  vue: '8855f68d38d22f0ad99a2ab0fa6817174b2a9967',
}
const upstream = {
  'date-picker-engine': { repo: 'Shelamkoff/date-picker', revision: 'ac22ab213b95646ccad1cc0357c8c8f43d664d24', archive: 'shelamkoff-date-picker-0.2.0.tgz' },
  'audio-engine': { repo: 'Shelamkoff/audio', revision: '72b4887f51ba0997c51c1bfc1ff0784fbbbab1ac', archive: 'shelamkoff-audio-0.1.0-alpha.0.tgz' },
}
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const run = (command, args, cwd) => execFileSync(command, args, { cwd, stdio: 'inherit', env: { ...process.env, CI: 'true' } })
const publishedEngines = {
  'mention-engine': { spec: '@shelamkoff/mentionjs@2.0.0', archive: 'shelamkoff-mentionjs-2.0.0.tgz' },
  'carousel-engine': { spec: '@shelamkoff/carousel@2.0.0', archive: 'shelamkoff-carousel-2.0.0.tgz' },
  'color-picker-engine': { spec: '@shelamkoff/color-picker@1.1.0', archive: 'shelamkoff-color-picker-1.1.0.tgz' },
  'notifications-engine': { spec: 'notifys@2.0.0', archive: 'notifys-2.0.0.tgz' },
}
const archive = name => join(packed, upstream[name]?.archive ?? publishedEngines[name]?.archive ?? ('palmui-' + name + '-0.1.0.tgz'))
function packPublished(name) {
  run(npm, ['pack', publishedEngines[name].spec, '--ignore-scripts', '--pack-destination', packed], temp)
  if (!existsSync(archive(name))) throw new Error('Missing published package archive: ' + name)
}
function checkout(name) {
  const cwd = join(temp, name)
  mkdirSync(cwd)
  run('git', ['init', '--quiet'], cwd)
  const revision = upstream[name]?.revision ?? pins[name]
  const repository = upstream[name]?.repo ?? 'palmui/' + name
  run('git', ['remote', 'add', 'origin', 'https://github.com/' + repository + '.git'], cwd)
  run('git', ['fetch', '--depth=1', 'origin', revision], cwd)
  run('git', ['checkout', '--quiet', '--detach', 'FETCH_HEAD'], cwd)
  if (execFileSync('git', ['rev-parse', 'HEAD'], { cwd, encoding: 'utf8' }).trim() !== revision) throw new Error('Unexpected dependency revision: ' + name)
  return cwd
}
// Audit mode is for disposable CI checkouts: retain the exact resolved root lockfile.
const auditLock = process.argv.includes('--audit-lock')
const auditComponents = process.argv.includes('--audit-components')
const componentOutput = join(root, 'artifacts', 'component-dependency-audit')
const componentReports = []
const componentExpected = Object.fromEntries([...Object.entries(pins).map(([name, revision]) => [name, { repository: 'palmui/' + name, revision }]), ...Object.entries(upstream).map(([name, entry]) => [name, { repository: entry.repo, revision: entry.revision }])])
function auditComponent(cwd) {
  const name = basename(cwd), identity = componentExpected[name]
  if (!identity) throw new Error('Unexpected component audit: ' + name)
  componentReports.push(recordComponentAudit({ name, ...identity, cwd, output: componentOutput, npm }))
}
const gallery = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const galleryVite = gallery.devDependencies.vite
function install(cwd, names = [], saveLock = false) {
  const inspect = auditComponents && cwd !== root
  const manifestPath = join(cwd, 'package.json'), lockPath = join(cwd, 'package-lock.json')
  // Use the patched gallery compiler in both normal and audited builds of
  // the older snapshots. Keep the upstream manifests intact in the tarballs.
  const source = readFileSync(manifestPath)
  const alignVite = cwd !== root && JSON.parse(source).devDependencies?.vite === '8.3.6'
  const manifest = inspect ? source : undefined
  const previousLock = inspect && existsSync(lockPath) ? readFileSync(lockPath) : undefined
  const packages = names.map(archive)
  // Vue Select packages SVGs at build time. Its semver range may otherwise
  // embed different artwork than the files used by the Vanilla renderer.
  if (basename(cwd) === 'vue' && cwd !== root) packages.push('flag-icons@' + gallery.dependencies['flag-icons'])
  if (alignVite) {
    packages.push('vite@' + galleryVite)
    console.log(basename(cwd) + ' build tool override: vite 8.3.6 -> ' + galleryVite)
  }
  try {
    run(npm, ['install', '--ignore-scripts', '--no-audit', '--no-fund',
      ...(inspect ? ['--save', '--package-lock'] : []),
      ...(packages.length ? [...(inspect ? [] : saveLock ? ['--save', '--package-lock'] : ['--no-save']), ...packages] : [])], cwd)
    if (alignVite || cwd === root) {
      const actual = JSON.parse(readFileSync(join(cwd, 'node_modules/vite/package.json'), 'utf8')).version
      if (actual !== galleryVite) throw new Error('Unexpected Vite version in ' + basename(cwd) + ': ' + actual)
    }
    if (inspect) auditComponent(cwd)
  } finally {
    // The audit installation records local tarballs in the disposable lock.
    // Restore the original source manifests before packaging the component.
    if (manifest) {
      writeFileSync(manifestPath, manifest)
      if (previousLock) writeFileSync(lockPath, previousLock)
      else rmSync(lockPath, { force: true })
    }
  }
}
function pack(cwd, name, workspace) {
  run(npm, ['pack', '--pack-destination', packed, ...(workspace ? ['--workspace', workspace] : [])], cwd)
  if (!existsSync(archive(name))) throw new Error('Missing package archive: ' + name)
}
try {
  // Fail before packing dependencies if gallery and Vue use incompatible snapshots.
  const vue = checkout('vue')
  const checked = verifySnapshotPins(readFileSync(join(vue,'.github','workflows','ci.yml'),'utf8'),pins,upstream['date-picker-engine'].revision)
  console.log('Verified '+checked+' dependency revisions against pinned Vue CI.')
  // Fetch exact registry releases once, rather than copying older vendor builds.
  for (const name of Object.keys(publishedEngines)) packPublished(name)
  const tokens = checkout('tokens')
  if (auditComponents) install(tokens)
  pack(tokens, 'tokens')
  const styles = checkout('styles')
  if (auditComponents) install(styles, ['tokens'])
  pack(styles, 'styles')
  const core = checkout('core')
  install(core); pack(core, 'core')
  const modal = checkout('modal')
  install(modal, ['core', 'tokens']); pack(modal, 'modal')
  const popover = checkout('popover')
  install(popover, ['core', 'tokens']); pack(popover, 'popover')
  const select = checkout('select')
  install(select, ['core', 'tokens']); pack(select, 'select')
  const forms = checkout('forms')
  install(forms, ['core', 'tokens', 'styles', 'select']); pack(forms, 'forms')
  const navigation = checkout('navigation')
  install(navigation, ['core', 'tokens', 'styles', 'popover', 'modal']); pack(navigation, 'navigation')
  const disclosure = checkout('disclosure')
  install(disclosure, ['core', 'tokens', 'styles']); pack(disclosure, 'disclosure')
  const choice = checkout('choice')
  install(choice, ['core', 'tokens', 'styles']); pack(choice, 'choice')
  const slider = checkout('slider')
  install(slider, ['core', 'tokens', 'styles', 'forms']); pack(slider, 'slider')
  const upload = checkout('upload')
  install(upload, ['core']); pack(upload, 'upload')
  const table = checkout('table')
  install(table, ['core', 'tokens', 'styles', 'popover']); pack(table, 'table')
  const datePickerEngine = checkout('date-picker-engine')
  run(npm, ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], datePickerEngine)
  if (auditComponents) auditComponent(datePickerEngine)
  pack(datePickerEngine, 'date-picker-engine')
  const filters = checkout('filters')
  install(filters, ['core', 'tokens', 'styles', 'modal', 'forms', 'popover', 'select', 'date-picker-engine']); pack(filters, 'filters')
  const cards = checkout('cards')
  install(cards, ['tokens', 'styles']); pack(cards, 'cards')
  const datePicker = checkout('date-picker')
  install(datePicker, ['core', 'tokens', 'styles', 'popover', 'date-picker-engine']); pack(datePicker, 'date-picker')
  const booking = checkout('booking')
  install(booking, ['core', 'tokens', 'styles', 'popover', 'date-picker', 'date-picker-engine']); pack(booking, 'booking')
  const colorPicker = checkout('color-picker')
  install(colorPicker, ['core', 'tokens', 'styles', 'popover', 'color-picker-engine']); pack(colorPicker, 'color-picker')
  const feedback = checkout('feedback')
  install(feedback, ['core', 'tokens', 'styles', 'modal']); pack(feedback, 'feedback')
  const carousel = checkout('carousel')
  install(carousel, ['tokens', 'styles', 'carousel-engine']); pack(carousel, 'carousel')
  const media = checkout('media')
  install(media, ['core', 'tokens', 'styles', 'modal']); pack(media, 'media')
  install(vue, ['core', 'tokens', 'styles', 'modal', 'forms', 'popover', 'select', 'navigation', 'disclosure', 'choice', 'slider', 'upload', 'table', 'feedback', 'filters', 'date-picker-engine', 'date-picker', 'booking', 'cards', 'color-picker', 'color-picker-engine', 'carousel', 'carousel-engine', 'media'])
  run(npm, ['run', 'build'], vue)
  pack(vue, 'vue-core', '@palmui/vue-core')
  pack(vue, 'vue-modal', '@palmui/vue-modal')
  pack(vue, 'vue-primitives', '@palmui/vue-primitives')
  pack(vue, 'vue-popover', '@palmui/vue-popover')
  pack(vue, 'vue-select', '@palmui/vue-select')
  pack(vue, 'vue-forms', '@palmui/vue-forms')
  pack(vue, 'vue-navigation', '@palmui/vue-navigation')
  pack(vue, 'vue-disclosure', '@palmui/vue-disclosure')
  pack(vue, 'vue-choice', '@palmui/vue-choice')
  pack(vue, 'vue-slider', '@palmui/vue-slider')
  pack(vue, 'vue-upload', '@palmui/vue-upload')
  pack(vue, 'vue-table', '@palmui/vue-table')
  pack(vue, 'vue-feedback', '@palmui/vue-feedback')
  pack(vue, 'vue-filters', '@palmui/vue-filters')
  pack(vue, 'vue-cards', '@palmui/vue-cards')
  pack(vue, 'vue-date-picker', '@palmui/vue-date-picker')
  pack(vue, 'vue-booking', '@palmui/vue-booking')
  pack(vue, 'vue-color-picker', '@palmui/vue-color-picker')
  pack(vue, 'vue-carousel', '@palmui/vue-carousel')
  pack(vue, 'vue-media', '@palmui/vue-media')
  // Build independent engines from their reviewed, immutable source commits.
  for (const name of Object.keys(upstream)) {
    if (name === 'date-picker-engine') continue // already built for native dependencies
    const source = checkout(name)
    run(npm, ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], source)
    if (auditComponents) auditComponent(source)
    mkdirSync(join(source, 'dist'), { recursive: true })
    pack(source, name)
  }
  install(root, ['mention-engine', 'audio-engine', 'notifications-engine', 'tokens', 'styles', 'core', 'modal', 'forms', 'popover', 'select', 'navigation', 'disclosure', 'choice', 'slider', 'upload', 'vue-core', 'vue-modal', 'vue-primitives', 'vue-popover', 'vue-select', 'vue-forms', 'vue-navigation', 'vue-disclosure', 'vue-choice', 'vue-slider', 'vue-upload', 'table', 'filters', 'feedback', 'vue-table', 'vue-feedback', 'vue-filters', 'date-picker-engine', 'date-picker', 'booking', 'cards', 'color-picker', 'color-picker-engine', 'vue-cards', 'vue-date-picker', 'vue-booking', 'vue-color-picker', 'carousel', 'carousel-engine', 'vue-carousel', 'media', 'vue-media'], auditLock)
  const vueFlags = join(root, 'node_modules/@palmui/vue-select/dist/flags')
  const nativeFlags = join(root, 'node_modules/flag-icons/flags/4x3')
  const assets = readdirSync(vueFlags).filter(file => file.endsWith('.svg'))
  if (!assets.length) throw new Error('No Vue Select flag assets were installed')
  for (const file of assets) {
    if (!readFileSync(join(vueFlags, file)).equals(readFileSync(join(nativeFlags, file)))) {
      throw new Error('Different Vue and Vanilla flag assets: ' + file)
    }
  }
  console.log('Verified ' + assets.length + ' matching Vue and Vanilla flags')
  console.log('Palm UI gallery dependencies installed from pinned public commits and exact npm releases.')
} finally {
  if (auditComponents) {
    mkdirSync(componentOutput, { recursive: true })
    writeFileSync(join(componentOutput, 'summary.json'), JSON.stringify({ expected: componentExpected, reports: componentReports }, null, 2) + '\n')
  }
  rmSync(temp, { recursive: true, force: true, maxRetries: 3 })
}
