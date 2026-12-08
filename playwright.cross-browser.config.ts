import { defineConfig } from '@playwright/test'
import base from './playwright.config'

/** Independent browser compatibility audit. Compare renderers inside each
 * engine; do not compare a Firefox/WebKit screenshot to Chromium pixels. */
export default defineConfig({
  ...base,
  testMatch: [
    '**/catalog-native.spec.ts',
    '**/catalog-visual.spec.ts',
    '**/basic-forms-native.spec.ts',
    '**/selection-native.spec.ts',
    '**/calendar-booking-native.spec.ts',
    '**/native-compound-state.spec.ts',
    '**/number-native.spec.ts',
    '**/otp-currency-native.spec.ts',
    '**/password-native.spec.ts',
    '**/search-native.spec.ts',
    '**/engine-integrations.spec.ts',
  ],
  projects: [
    { name: 'firefox-desktop', use: { browserName: 'firefox', viewport: { width: 1440, height: 1000 } } },
    { name: 'firefox-narrow', use: { browserName: 'firefox', viewport: { width: 390, height: 844 } } },
    { name: 'webkit-desktop', use: { browserName: 'webkit', viewport: { width: 1440, height: 1000 } } },
    { name: 'webkit-narrow', use: { browserName: 'webkit', viewport: { width: 390, height: 844 } } },
  ],
})
