import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  base: '/',
  cacheDir: '.npm-cache/vite',
  plugins: [vue()],
  optimizeDeps: {
    include: ['@zxcvbn-ts/core', '@zxcvbn-ts/language-common', '@zxcvbn-ts/language-en', '@zxcvbn-ts/language-ru', '@shikijs/core', '@shikijs/engine-javascript', '@shikijs/langs/vue'],
    exclude: ['@shelamkoff/date-picker', '@shelamkoff/carousel', '@palmui/vue-modal'],
  },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // Lightning CSS Features.DirSelector replaces element direction with language selectors.
  css: { lightningcss: { exclude: 4 } },
  build: { manifest: true, rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'phone-metadata', test: /libphonenumber-js/ }] } } } },
  server: { watch: { ignored: ['**/.npm-cache/**', '**/test-results/**', '**/playwright-report/**'] } },
})
