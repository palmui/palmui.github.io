import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync, existsSync, copyFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const temp = mkdtempSync(join(tmpdir(), 'palmui-gallery-'))
const packed = join(temp, 'packages')
mkdirSync(packed)
const pins = {
  tokens: '1cf81476c9bd078bc2ac2c74eced886d48d061e4',
  styles: '12052547755d2d0705465590efc1c6921d0f8390',
  core: '0b5cd3c0a6394499a715700f7dd76bf912f3b159',
  modal: 'ae6cdf64c951782ccd340e71b716a6a8f41f81d4',
  forms: '2eeddaa02885739cbe1522f2b20ac0222af2d75e',
  popover: '11e8b0336517bb704d058d6f1289a9f1dcb2ac18',
  select: '3c9318007ee71dad6085f6c05bdd539a91a85716',
  navigation: '765168cf16cb5ba50aa4a8cf50258571c3f7a4bd',
  disclosure: 'e533f2d5d7e14dfe0f83f4adf4ddaab47d3e6627',
  choice: '7856bf8328f28a56da565b33b092597b065c23ff',
  slider: '8bdb3c28f93d788f28822024f64cebcd2d338333',
  upload: '0e5b90abba28a3b68b1979af55baed4a0f308bcc',
  table: 'cf7b26c562ba1ffce86a6293f6edf212106a9605',
  filters: '734cd0ad2ddb388e2b03b2c83e280b3d0bf25d2d',
  feedback: '748627d7daab4cb49787d1aad039cd3918291102',
  cards: '763425b110eb34b6735e975aecf97cb4239cd85b',
  'date-picker': 'a2e7bf15d8c2767067bed4d6c85854b7dd77c5b1',
  booking: '9210f4b53cd063bcc2e18ea9999a0a1ce4797a92',
  'color-picker': '34f5a5f093760e2f9ed7703cc20995bc37d4468f',
  carousel: 'fdf74fb3ef57cc46063eafd0d736604529900c2d',
  media: '80e232deadffcce6dba1ca7395474c803ef08b78',
  vue: '9a17638bc8b3f4702a6a1ebdc94a3d185d5a322d',
}
const upstream = {
  'mention-engine': { repo: 'Shelamkoff/mentionjs', revision: '9029ec953bf7e3de791c4226a197a7cdbefcb1ec', archive: 'shelamkoff-mentionjs-2.0.0.tgz' },
  'audio-engine': { repo: 'Shelamkoff/audio', revision: '72b4887f51ba0997c51c1bfc1ff0784fbbbab1ac', archive: 'shelamkoff-audio-0.1.0-alpha.0.tgz' },
  'notifications-engine': { repo: 'Shelamkoff/notifys', revision: 'dd85a19b723491ba6077cd45df356bfba6443f1d', archive: 'notifys-2.0.0.tgz' },
}
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const run = (command, args, cwd) => execFileSync(command, args, { cwd, stdio: 'inherit', env: { ...process.env, CI: 'true' } })
const archive = name => join(packed, upstream[name]?.archive ?? (name === 'date-picker-engine' ? 'shelamkoff-date-picker-0.1.0.tgz' : name === 'color-picker-engine' ? 'shelamkoff-color-picker-1.0.0.tgz' : name === 'carousel-engine' ? 'shelamkoff-carousel-1.0.0.tgz' : 'palmui-' + name + '-0.1.0.tgz'))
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
function install(cwd, names = []) {
  run(npm, ['install', '--ignore-scripts', '--no-audit', '--no-fund', ...(names.length ? ['--no-save', ...names.map(archive)] : [])], cwd)
}
function pack(cwd, name, workspace) {
  run(npm, ['pack', '--pack-destination', packed, ...(workspace ? ['--workspace', workspace] : [])], cwd)
  if (!existsSync(archive(name))) throw new Error('Missing package archive: ' + name)
}
try {
  pack(checkout('tokens'), 'tokens')
  pack(checkout('styles'), 'styles')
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
  const filters = checkout('filters')
  install(filters, ['core', 'tokens', 'styles', 'modal', 'forms', 'popover', 'select']); pack(filters, 'filters')
  const cards = checkout('cards')
  install(cards, ['tokens', 'styles']); pack(cards, 'cards')
  const datePicker = checkout('date-picker')
  install(datePicker, ['core', 'tokens', 'styles', 'popover']); pack(datePicker, 'date-picker')
  copyFileSync(join(datePicker, 'vendor', 'date-picker-6de3c1e-range.tgz'), archive('date-picker-engine'))
  const booking = checkout('booking')
  install(booking, ['core', 'tokens', 'styles', 'popover', 'date-picker', 'date-picker-engine']); pack(booking, 'booking')
  const colorPicker = checkout('color-picker')
  install(colorPicker, ['core', 'tokens', 'styles', 'popover']); pack(colorPicker, 'color-picker')
  copyFileSync(join(colorPicker, 'vendor', 'color-picker-51ed7d8.tgz'), archive('color-picker-engine'))
  const feedback = checkout('feedback')
  install(feedback, ['core', 'tokens', 'styles', 'modal']); pack(feedback, 'feedback')
  const carousel = checkout('carousel')
  install(carousel, ['tokens', 'styles']); pack(carousel, 'carousel')
  copyFileSync(join(carousel, 'vendor', 'carousel-ee56680-expand-loop.tgz'), archive('carousel-engine'))
  const media = checkout('media')
  install(media, ['core', 'tokens', 'styles', 'modal']); pack(media, 'media')
  const vue = checkout('vue')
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
    const source = checkout(name)
    run(npm, ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], source)
    // The pinned MentionJS lockfile contains a native CSS CLI whose postinstall
    // must provision its executable. Do not enable all dependency scripts.
    if (name === 'mention-engine') run(npm, ['rebuild', 'lightningcss-cli', '--ignore-scripts=false', '--foreground-scripts'], source)
    mkdirSync(join(source, 'dist'), { recursive: true })
    pack(source, name)
  }
  install(root, ['mention-engine', 'audio-engine', 'notifications-engine', 'tokens', 'styles', 'core', 'modal', 'forms', 'popover', 'select', 'navigation', 'disclosure', 'choice', 'slider', 'upload', 'vue-core', 'vue-modal', 'vue-primitives', 'vue-popover', 'vue-select', 'vue-forms', 'vue-navigation', 'vue-disclosure', 'vue-choice', 'vue-slider', 'vue-upload', 'table', 'filters', 'feedback', 'vue-table', 'vue-feedback', 'vue-filters', 'date-picker-engine', 'date-picker', 'booking', 'cards', 'color-picker', 'color-picker-engine', 'vue-cards', 'vue-date-picker', 'vue-booking', 'vue-color-picker', 'carousel', 'carousel-engine', 'vue-carousel', 'media', 'vue-media'])
  console.log('Palm UI gallery dependencies installed from pinned public commits.')
} finally {
  rmSync(temp, { recursive: true, force: true, maxRetries: 3 })
}
