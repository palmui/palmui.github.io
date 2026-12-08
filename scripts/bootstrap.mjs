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
  tokens: 'cec025b13bd1e868267120438fcc9e8a80a22f0b',
  styles: 'b6b24507e07c162606d1979ced55af71cc1e6596',
  core: 'a4ccaa190379e9779081b05ddc61b5e10e1f7366',
  modal: '8e51a47da198351259c2f55e9afcc1694bf626a7',
  forms: '986970cb712d86b039e73f059cf6b4dd2f9872bd',
  popover: '9ec5d1f1d444706320232deb4af7e7c2abb6d548',
  select: '2edd3cf648af3a38ddbda6a9a46a1b3d064c8dd3',
  navigation: '92f6408bd9f9971cf797991ffc0c8451eeb27bdd',
  disclosure: 'e533f2d5d7e14dfe0f83f4adf4ddaab47d3e6627',
  choice: '7856bf8328f28a56da565b33b092597b065c23ff',
  slider: 'cbc7176e2b8b174f8b48a04f5d878b43efd02cd7',
  upload: '868e186f50acf84234b8186929a8c39ffea012c6',
  table: 'e9a0cc0207f06aa2cf4363fd054bb4de358ed063',
  filters: '72fb57cd08d4d2c87e44eacd9bca523af0dbf3ef',
  feedback: '95f4742d73b753d0a6c0be663a58c3bbef5ae819',
  cards: '763425b110eb34b6735e975aecf97cb4239cd85b',
  'date-picker': 'b835fa984ec56c3a88589c2e3ac9ee20fcc6e33c',
  booking: '4ee00a998f6ea2e9ffb45798311ffde2aaadc77f',
  'color-picker': '34f5a5f093760e2f9ed7703cc20995bc37d4468f',
  carousel: 'ba37b03b400182e2f80161dce876373205f7c03d',
  media: '5f9cafeaea809d066f2a339f810451e625f11e98',
  vue: '5f94ac3f380bfe2507b21d54c16a6a8cf4e84f94',
}
const upstream = {
  'date-picker-engine': { repo: 'Shelamkoff/date-picker', revision: '3c4485d567c25f458aac6ce2ad3f0d27565f7990', archive: 'shelamkoff-date-picker-0.2.0.tgz' },
  'mention-engine': { repo: 'Shelamkoff/mentionjs', revision: '9029ec953bf7e3de791c4226a197a7cdbefcb1ec', archive: 'shelamkoff-mentionjs-2.0.0.tgz' },
  'audio-engine': { repo: 'Shelamkoff/audio', revision: '72b4887f51ba0997c51c1bfc1ff0784fbbbab1ac', archive: 'shelamkoff-audio-0.1.0-alpha.0.tgz' },
  'notifications-engine': { repo: 'Shelamkoff/notifys', revision: 'dd85a19b723491ba6077cd45df356bfba6443f1d', archive: 'notifys-2.0.0.tgz' },
}
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const run = (command, args, cwd) => execFileSync(command, args, { cwd, stdio: 'inherit', env: { ...process.env, CI: 'true' } })
const archive = name => join(packed, upstream[name]?.archive ?? (name === 'color-picker-engine' ? 'shelamkoff-color-picker-1.0.0.tgz' : name === 'carousel-engine' ? 'shelamkoff-carousel-1.0.0.tgz' : 'palmui-' + name + '-0.1.0.tgz'))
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
  // Build the reviewed unified upstream engine before any dependent packages.
  // Switch this exact baseline to npm after the 0.2.0 registry release.
  const dateEngine = checkout('date-picker-engine')
  run(npm, ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], dateEngine)
  run(npm, ['run', 'build'], dateEngine)
  run(npm, ['pack', '--ignore-scripts', '--pack-destination', packed], dateEngine)
  if (!existsSync(archive('date-picker-engine'))) throw new Error('Missing DatePicker 0.2.0 engine archive')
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
  install(filters, ['core', 'tokens', 'styles', 'modal', 'forms', 'popover', 'select', 'date-picker-engine']); pack(filters, 'filters')
  const cards = checkout('cards')
  install(cards, ['tokens', 'styles']); pack(cards, 'cards')
  const datePicker = checkout('date-picker')
  install(datePicker, ['core', 'tokens', 'styles', 'popover', 'date-picker-engine']); pack(datePicker, 'date-picker')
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
    if (name === 'date-picker-engine') continue // Already built for the native packages.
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
