import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync, existsSync, readFileSync } from 'node:fs'
import { verifySnapshotPins } from './check-snapshot-pins.mjs'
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
  modal: '788d9e863e565473815b235cd1da55ae96e8dcdd',
  forms: '5ee528f36a5d9e6677781ec8b1a0128af6abe820',
  popover: 'a32347095c2a0f6a8dce725c51693c781a874d23',
  select: '91590061c545fdb12094edd137109d739483e286',
  navigation: '69f6008262c4ec222dd7f8ffbf1a700787d7dd3a',
  disclosure: 'e533f2d5d7e14dfe0f83f4adf4ddaab47d3e6627',
  choice: '7856bf8328f28a56da565b33b092597b065c23ff',
  slider: '8bb1bc83ad6f03f9fa3e81200f471dcee016e027',
  upload: '3e9642e38a49493d4200ccbae4928c7cb5b3e4cb',
  table: 'efceff2c3858e8f779deb2d8637959b9fa9357d5',
  filters: '9b40ac42380204121a1d66179f26e5269c73110d',
  feedback: 'f04c92a6fca77ec09a7e948bba0145213369bfae',
  cards: '897afb8e98931458876d39fcf2fda5eb6c70ddf3',
  'date-picker': 'e8e2a2246b84f7736be096fbb152444eecf5764d',
  booking: 'b4c67f4060a6c1eac574437e6491548c908b1d65',
  'color-picker': '112af4809049f4671cece6d47be67b3559b8c748',
  carousel: '0d4b87d78280479c5e0151feb65dc0a72810893e',
  media: 'f96ae0f3e2ee364c273a39d25efece9d4bc0bc1c',
  vue: '195bcc1ed012f5c5b743426a3b52db1e28acecf3',
}
const upstream = {
  'date-picker-engine': { repo: 'Shelamkoff/date-picker', revision: 'f42e502776b7b46750eab8f385b219d3f65492ca', archive: 'shelamkoff-date-picker-0.2.0.tgz' },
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
function install(cwd, names = []) {
  run(npm, ['install', '--ignore-scripts', '--no-audit', '--no-fund', ...(names.length ? ['--no-save', ...names.map(archive)] : [])], cwd)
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
  const datePickerEngine = checkout('date-picker-engine')
  run(npm, ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], datePickerEngine)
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
    mkdirSync(join(source, 'dist'), { recursive: true })
    pack(source, name)
  }
  install(root, ['mention-engine', 'audio-engine', 'notifications-engine', 'tokens', 'styles', 'core', 'modal', 'forms', 'popover', 'select', 'navigation', 'disclosure', 'choice', 'slider', 'upload', 'vue-core', 'vue-modal', 'vue-primitives', 'vue-popover', 'vue-select', 'vue-forms', 'vue-navigation', 'vue-disclosure', 'vue-choice', 'vue-slider', 'vue-upload', 'table', 'filters', 'feedback', 'vue-table', 'vue-feedback', 'vue-filters', 'date-picker-engine', 'date-picker', 'booking', 'cards', 'color-picker', 'color-picker-engine', 'vue-cards', 'vue-date-picker', 'vue-booking', 'vue-color-picker', 'carousel', 'carousel-engine', 'vue-carousel', 'media', 'vue-media'])
  console.log('Palm UI gallery dependencies installed from pinned public commits and exact npm releases.')
} finally {
  rmSync(temp, { recursive: true, force: true, maxRetries: 3 })
}
