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
  styles: '8cc8fc3566659b084dfab461d8363f6877319a67',
  core: '0b5cd3c0a6394499a715700f7dd76bf912f3b159',
  modal: '4e15ca4c097d232856378178185569b01178b366',
  forms: 'b26c287da5a2ed1b2a6e316813166ea159d40b66',
  popover: 'b21824ca5886fd4f8162b00bc46d6f0d6be2f2a9',
  select: 'f941815b3a753bfd5c480a2e9deca3cfba453547',
  navigation: '94f306ab0f3915a9a834a725b15b82959aeda4f8',
  disclosure: 'f66dd6297e0ff2aff07b6e1f3bdda549db4d6108',
  choice: '9c5dff53cf98658b397b6642fc79026368786299',
  slider: '2bf03a2caef58427dda3b929b0b38836b3e66baf',
  upload: '702f811ea924629e4b7c3a75bfad8f8fa8b17793',
  table: 'd0a8c83856b0594c4049f8eae806ab5fef09235e',
  filters: 'ca653688958911c10664dca2ad2c4a7e3b827e13',
  feedback: '77c8bf1b9a72ef313c50010f4ac3ac4f42ad9469',
  vue: '9b09157d03ef894621d94b9052172851499ce49c',
}
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const run = (command, args, cwd) => execFileSync(command, args, { cwd, stdio: 'inherit', env: { ...process.env, CI: 'true' } })
const archive = name => join(packed, (name === 'date-picker' ? 'shelamkoff-' : 'palmui-') + name + '-0.1.0.tgz')
function checkout(name) {
  const cwd = join(temp, name)
  mkdirSync(cwd)
  run('git', ['init', '--quiet'], cwd)
  run('git', ['remote', 'add', 'origin', 'https://github.com/palmui/' + name + '.git'], cwd)
  run('git', ['fetch', '--depth=1', 'origin', pins[name]], cwd)
  run('git', ['checkout', '--quiet', '--detach', 'FETCH_HEAD'], cwd)
  if (execFileSync('git', ['rev-parse', 'HEAD'], { cwd, encoding: 'utf8' }).trim() !== pins[name]) throw new Error('Unexpected dependency revision: ' + name)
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
  const forms = checkout('forms')
  install(forms, ['core', 'tokens', 'styles']); pack(forms, 'forms')
  const popover = checkout('popover')
  install(popover, ['core', 'tokens']); pack(popover, 'popover')
  const select = checkout('select')
  install(select, ['core', 'tokens']); pack(select, 'select')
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
  // Use exactly the patched calendar artifact retained by the independent filter package.
  copyFileSync(join(filters, 'vendor', 'date-picker-6de3c1e-range.tgz'), archive('date-picker'))
  const feedback = checkout('feedback')
  install(feedback, ['core', 'tokens', 'styles', 'modal']); pack(feedback, 'feedback')
  const vue = checkout('vue')
  install(vue, ['core', 'tokens', 'styles', 'modal', 'forms', 'popover', 'select', 'navigation', 'disclosure', 'choice', 'slider', 'upload', 'table', 'feedback', 'filters', 'date-picker'])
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
  install(root, ['tokens', 'styles', 'core', 'modal', 'forms', 'popover', 'select', 'navigation', 'disclosure', 'choice', 'slider', 'upload', 'vue-core', 'vue-modal', 'vue-primitives', 'vue-popover', 'vue-select', 'vue-forms', 'vue-navigation', 'vue-disclosure', 'vue-choice', 'vue-slider', 'vue-upload', 'table', 'filters', 'feedback', 'vue-table', 'vue-feedback', 'vue-filters', 'date-picker'])
  console.log('Palm UI gallery dependencies installed from pinned public commits.')
} finally {
  rmSync(temp, { recursive: true, force: true, maxRetries: 3 })
}
