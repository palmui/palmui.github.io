import { defineConfig, type Plugin } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import { relative } from 'node:path'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('.', import.meta.url))
function moduleAudit(): Plugin {
  return {
    name: 'palmui-module-audit',
    apply: 'build',
    generateBundle(_options, bundle) {
      // Rendered module sizes are attribution hints, not compressed byte counts.
      const chunks = Object.values(bundle).flatMap(output => output.type === 'chunk' ? [{
        file: output.fileName,
        modules: Object.entries(output.modules).map(([id, module]) => ({
          id: id.startsWith(root) ? relative(root, id).replaceAll('\\', '/') : id,
          renderedLength: module.renderedLength,
        })).sort((a,b) => b.renderedLength-a.renderedLength),
      }] : [])
      const artifacts = new URL('./artifacts/', import.meta.url)
      mkdirSync(artifacts, { recursive: true })
      writeFileSync(new URL('bundle-modules.json', artifacts), JSON.stringify(chunks))
    },
  }
}

export default defineConfig({
  base: '/',
  cacheDir: '.npm-cache/vite',
  plugins: [vue(), moduleAudit()],
  optimizeDeps: {
    include: ['@zxcvbn-ts/core', '@zxcvbn-ts/language-common', '@zxcvbn-ts/language-en', '@zxcvbn-ts/language-ru', '@shikijs/core', '@shikijs/engine-javascript', '@shikijs/langs/vue'],
    exclude: ['@shelamkoff/date-picker', '@shelamkoff/carousel', '@palmui/vue-modal', '@palmui/vue-select'],
  },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // Lightning CSS Features.DirSelector replaces element direction with language selectors.
  css: { lightningcss: { exclude: 4 } },
  build: { manifest: true,
    // Keep packaged SVG flags external; data URLs retain SVG Documents in Chromium.
    assetsInlineLimit: path => /[/\\]flags[/\\][a-z]{2}\.svg$/i.test(path) ? false : undefined,
    rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'phone-metadata', test: /libphonenumber-js/ }] } } } },
  server: { watch: { ignored: ['**/.npm-cache/**', '**/test-results/**', '**/playwright-report/**'] } },
})
