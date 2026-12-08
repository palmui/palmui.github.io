import { defineConfig } from '@playwright/test'
import base from './playwright.config'

/** Independent browser compatibility audit. Compare renderers inside each
 * engine; do not compare a Firefox/WebKit screenshot to Chromium pixels. */
export default defineConfig({
  ...base,
  // Everything portable belongs in the compatibility matrix. Chromium's
  // CDP-only heap/listener audit is still mandatory in the full default suite.
  testIgnore: ['**/catalog-lifecycle.spec.ts'],
  projects: [
    { name: 'firefox-desktop', use: { browserName: 'firefox', viewport: { width: 1440, height: 1000 } } },
    { name: 'firefox-narrow', use: { browserName: 'firefox', viewport: { width: 390, height: 844 } } },
    { name: 'webkit-desktop', use: { browserName: 'webkit', viewport: { width: 1440, height: 1000 } } },
    { name: 'webkit-narrow', use: { browserName: 'webkit', viewport: { width: 390, height: 844 } } },
  ],
})
