import { test, expect } from '@playwright/test'
import { comparePixels } from './pixel-parity'

// Independently generated opaque RGBA fixtures: black + white, black +
// (254,255,255), and a single black pixel. Expected values are known literals.
const baseline = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAAEUlEQVR4nGNkYGD4////fwYADgQD/um/jRoAAAAASUVORK5CYII=', 'base64')
const changed = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAAEUlEQVR4nGNkYGD4/+//fwYADgAD/dt/Ng0AAAAASUVORK5CYII=', 'base64')
const smaller = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGD4DwABBAEAX+XDSwAAAABJRU5ErkJggg==', 'base64')

test('pixel comparator detects identical images, a one-channel change and incompatible dimensions', async ({page}) => {
  await page.setContent('<!doctype html><html><body></body></html>')
  expect(await comparePixels(page, baseline, baseline)).toEqual({
    vue: { width: 2, height: 1 }, vanilla: { width: 2, height: 1 },
    comparable: true, differentPixels: 0, totalPixels: 2,
    mismatchPercent: 0, meanChannelDifference: 0,
  })
  expect(await comparePixels(page, baseline, changed)).toEqual({
    vue: { width: 2, height: 1 }, vanilla: { width: 2, height: 1 },
    comparable: true, differentPixels: 1, totalPixels: 2,
    mismatchPercent: 50, meanChannelDifference: 0.125,
  })
  expect(await comparePixels(page, baseline, smaller)).toEqual({
    vue: { width: 2, height: 1 }, vanilla: { width: 1, height: 1 },
    comparable: false, differentPixels: null, totalPixels: null,
    mismatchPercent: null, meanChannelDifference: null,
  })
})
