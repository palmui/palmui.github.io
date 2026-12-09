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

test('pixel comparator counts distinct pixels across all RGBA channels and rejects equal-area shape changes', async ({page}) => {
  await page.setContent('<!doctype html><html><body></body></html>')
  // Independently encoded 2×1 RGBA fixtures: G+1/B+2 on black, transparent
  // black, and R+5/G-5 on separate pixels. The fourth image is 1×2.
  const greenBlue = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAADklEQVR4nGNgYGT6DwIADw0E/8tHGHAAAAAASUVORK5CYII=', 'base64')
  const alpha = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAADklEQVR4nGNgAIL/QAAACf8D/daDQRcAAAAASUVORK5CYII=', 'base64')
  const two = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAAEUlEQVR4nGNgZWD4///X//8ADxME/H2+T6kAAAAASUVORK5CYII=', 'base64')
  const tall = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAACCAYAAACZgbYnAAAAEElEQVR4nGNgYGD4z/AfCAAP+gT8uYGtLwAAAABJRU5ErkJggg==', 'base64')
  for (const [image, differentPixels, mismatchPercent, meanChannelDifference] of [
    [greenBlue, 1, 50, 0.375],
    [alpha, 1, 50, 31.875],
    [two, 2, 100, 1.25],
  ] as const) {
    expect(await comparePixels(page, baseline, image)).toEqual({
      vue: {width:2,height:1}, vanilla: {width:2,height:1},
      comparable:true, differentPixels, totalPixels:2, mismatchPercent, meanChannelDifference,
    })
  }
  expect(await comparePixels(page, baseline, tall)).toEqual({
    vue: {width:2,height:1}, vanilla: {width:1,height:2}, comparable:false,
    differentPixels:null, totalPixels:null, mismatchPercent:null, meanChannelDifference:null,
  })
})
