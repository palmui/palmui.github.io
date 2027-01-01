import { test, expect, type Locator } from '@playwright/test'

// The engine owns a detached native audio element. Observe the public,
// accessible seek control, not a private media reference or a mocked clock.
function playbackPosition(player: Locator) {
  return player.getByRole('slider', { name: 'Seek', exact: true })
    .evaluate((input: HTMLInputElement) => input.valueAsNumber)
}

async function expectPlaybackAdvances(player: Locator, from: number) {
  await expect.poll(() => playbackPosition(player), {
    message: 'Actual playback position must advance without a seek gesture',
  }).toBeGreaterThan(from + 0.1)
}

type WavePointerPhase = 'pointermove' | 'pointerup'
type WavePointer = { clientX: number; left: number; width: number; min: number; max: number }
type WavePointerArea = HTMLElement & {
  __testWavePointers?: Partial<Record<WavePointerPhase, WavePointer>>
}

// Use the trusted coordinate delivered by the browser, not the fractional
// coordinate requested from Playwright (Firefox may quantize it to a CSS pixel).
async function observeWavePointers(area: Locator) {
  await area.evaluate(element => {
    const target = element as WavePointerArea
    const points: Partial<Record<WavePointerPhase, WavePointer>> = {}
    target.__testWavePointers = points
    let pointerId: number | null = null
    target.addEventListener('pointerdown', event => {
      if (!event.isTrusted || !event.isPrimary) return
      pointerId = event.pointerId
      delete points.pointermove
      delete points.pointerup
    }, { capture: true })
    for (const phase of ['pointermove', 'pointerup'] as const) {
      target.addEventListener(phase, event => {
        if (!event.isTrusted || !event.isPrimary || event.pointerId !== pointerId) return
        const wave = target.querySelector<SVGElement>('.audio-player__waveform > svg')
        const seek = target.querySelector<HTMLInputElement>('.audio-player__seek')
        if (wave && seek) {
          const { left, width } = wave.getBoundingClientRect()
          points[phase] = { clientX: event.clientX, left, width, min: Number(seek.min), max: Number(seek.max) }
        }
        if (phase === 'pointerup') pointerId = null
      }, { capture: true })
    }
  })
}

async function expectedWavePosition(area: Locator, phase: WavePointerPhase, requestedX: number, duration: number) {
  const point = await area.evaluate((element, phase) => (element as WavePointerArea).__testWavePointers?.[phase], phase)
  if (!point) throw new Error('No matching trusted pointer event: ' + phase)
  expect(point.min).toBe(0)
  expect(point.max).toBe(duration)
  expect(point.width).toBeGreaterThan(0)
  // Verify the input actually reached the requested physical position, allowing
  // only the browser's CSS-pixel coordinate quantization, not a seek error.
  expect(Math.abs(point.clientX - requestedX)).toBeLessThanOrEqual(1)
  const fraction = Math.max(0, Math.min(1, (point.clientX - point.left) / point.width))
  return point.min + (point.max - point.min) * fraction
}

// Pulse study and Evening signal are the existing local PCM fixtures. The
// tallest peak of either is 9,000 of 32,768; each view should normalize its own
// track's peaks, without flattening quiet bins or changing the seek range.
async function expectRelativeWaveform(player: Locator, bins: readonly (readonly [number, number])[]) {
  const waveform = player.locator('.audio-player__waveform > svg')
  await expect(waveform).toBeVisible()
  await expect(waveform).toHaveAttribute('viewBox', '0 0 320 100')
  const bars = await waveform.locator('rect').evaluateAll(rects => rects.map(rect => ({
    height: Number(rect.getAttribute('height')), y: Number(rect.getAttribute('y')),
    pixels: rect.getBoundingClientRect().height,
  })))
  const played = await player.locator('.audio-player__waveform-played rect').evaluateAll(rects => rects.map(rect => ({
    height: Number(rect.getAttribute('height')), y: Number(rect.getAttribute('y')),
  })))
  expect(bars).toHaveLength(80)
  expect(played).toEqual(bars.map(({ height, y }) => ({ height, y })))
  const svgHeight = (await waveform.boundingBox())!.height
  expect(svgHeight).toBeGreaterThanOrEqual(30)
  expect(Math.max(...bars.map(bar => bar.height))).toBeCloseTo(94, 4)
  expect(Math.max(...bars.map(bar => bar.pixels))).toBeCloseTo(svgHeight * .94, 1)
  for (const [index, peak] of bins) {
    const expected = Math.max(6, 94 * peak / 9000)
    expect(bars[index]!.height).toBeCloseTo(expected, 4)
    expect(bars[index]!.y).toBeCloseTo((100 - expected) / 2, 4)
    expect(bars[index]!.pixels).toBeCloseTo(svgHeight * expected / 100, 1)
  }
}

// Verify the browser and its native output independently of the Audio engine.
// A failed control is evidence about the environment, not a reason to skip
// the actual player tests.
test('native PCM audio decodes and plays on the configured output', async ({page}) => {
  await page.goto('/')
  const probe = await page.evaluate(() => {
    const rate=16000, frames=rate*4
    const bytes=new ArrayBuffer(44+frames*2),view=new DataView(bytes)
    const ascii=(offset:number,value:string)=>{for(let i=0;i<value.length;i++)view.setUint8(offset+i,value.charCodeAt(i))}
    ascii(0,'RIFF');view.setUint32(4,36+frames*2,true);ascii(8,'WAVE')
    ascii(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true)
    view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true)
    ascii(36,'data');view.setUint32(40,frames*2,true)
    for(let i=0;i<frames;i++)view.setInt16(44+i*2,Math.round(6000*Math.sin(2*Math.PI*220*i/rate)),true)
    const url=URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}))
    const media=document.createElement('audio'), button=document.createElement('button')
    button.id='native-audio-probe';button.textContent='Native playback probe'
    button.style.cssText='position:fixed;left:8px;top:8px;z-index:2147483647'
    media.id='native-audio-media';media.preload='metadata';media.src=url
    const trace:unknown[]=[]
    for(const name of ['loadedmetadata','canplay','playing','waiting','pause','error','ended']){
      media.addEventListener(name,()=>{trace.push({name,readyState:media.readyState,networkState:media.networkState,error:media.error?.message??null,time:media.currentTime})})
    }
    button.addEventListener('click',()=>{void media.play().then(()=>{button.dataset.play='resolved'},error=>{button.dataset.play='rejected';button.dataset.error=String(error)})})
    document.body.append(button,media)
    media.load()
    return {url,capability:media.canPlayType('audio/wav')}
  })
  const media=page.locator('#native-audio-media'),button=page.locator('#native-audio-probe')
  try{
    await button.click()
    await expect(button).toHaveAttribute('data-play','resolved')
    await expect.poll(()=>media.evaluate((el:HTMLAudioElement)=>el.currentTime)).toBeGreaterThan(0.1)
  }finally{
    const state=await media.evaluate((el:HTMLAudioElement)=>({time:el.currentTime,duration:el.duration,paused:el.paused,readyState:el.readyState,networkState:el.networkState,error:el.error?{code:el.error.code,message:el.error.message}:null}))
    console.log('NATIVE_AUDIO_PROBE '+JSON.stringify({capability:probe.capability,...state,rejection:await button.getAttribute('data-error')}))
    await media.evaluate((el:HTMLAudioElement,url)=>{el.pause();el.removeAttribute('src');el.load();el.remove();URL.revokeObjectURL(url)},probe.url)
    await button.evaluate(el=>el.remove())
  }
})

for (const renderer of ['vue', 'vanilla']) {
  test('MentionJS selects a user and cleans up its portal: ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&debounceDelay=0#mention-input')
    const editor = page.locator('.preview-example .palm-engine-editor')
    await expect(editor).toBeVisible()
    await editor.fill('@Al')
    const option = page.locator('.palm-ui-mention-dropdown .mention-item').filter({ hasText: 'Alex Morgan' })
    await expect(option).toBeVisible()
    await option.click()
    await expect(editor).toHaveValue(/@Alex Morgan/)
    await expect(page.locator('.preview-example output')).toContainText('Alex Morgan')
    await page.evaluate(() => { location.hash = 'buttons' })
    await expect(page.locator('.palm-ui-mention-dropdown')).toHaveCount(0)
  })

  test('Audio plays a locally generated track and unmounts: ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '#audio-player')
    const player = page.locator('.preview-example .audio-player')
    await expect(player).toBeVisible()
    await expect(player).toContainText('Pulse study')
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.evaluate(() => {
      document.documentElement.dataset.palmTheme = 'paper'
      const root = document.querySelector<HTMLElement>('.gallery-root')
      if (root) root.dataset.palmTheme = 'paper'
    })
    await expect(player).toHaveCSS('color-scheme', 'light')
    const button = player.locator('.audio-player__button--primary')
    await expect(button).toBeEnabled()
    const seek = player.getByRole('slider', { name: 'Seek', exact: true })
    await expect(seek).toBeEnabled()
    expect(await playbackPosition(player)).toBe(0)
    await button.click()
    await expect(button).toHaveAttribute('aria-label', 'Pause')
    await expectPlaybackAdvances(player, 0)
    await button.click()
    await expect(button).toHaveAttribute('aria-label', 'Play')
    await page.evaluate(() => { location.hash = 'buttons' })
    await expect(player).toHaveCount(0)
  })

  test('Notifys renders safe text, dismisses and cleans up: ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&duration=0&message=' + encodeURIComponent('<b>Saved</b>') + '#notifications')
    const show = page.getByTestId('show-notification')
    await show.click()
    const notification = page.locator('.notify.palm-ui-notification')
    await expect(notification).toBeVisible()
    await expect(notification).toContainText('<b>Saved</b>')
    const toastLayer = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--palm-layer-toast').trim())
    expect(toastLayer).not.toBe('')
    await expect(page.locator('.notify__container:has(> .palm-ui-notification)')).toHaveCSS('z-index', toastLayer)
    await expect(notification.locator('b')).toHaveCount(0)
    await notification.getByRole('button', { name: 'Close notification' }).click()
    await expect(notification).toHaveCount(0)
    await show.click()
    await expect(notification).toBeVisible()
    await page.evaluate(() => { location.hash = 'buttons' })
    await expect(notification).toHaveCount(0)
  })
}

for (const renderer of ['vue', 'vanilla']) {
  test('Relative audio waveform keeps each track and native seek ownership: ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&layout=playlist&timeline=waveform#audio-player')
    const player = page.locator('.preview-example .audio-player')
    const seek = player.getByRole('slider', { name: 'Seek', exact: true })
    const play = player.locator('.audio-player__button--primary')
    const area = player.locator('.audio-player__seek-area')
    const wave = player.locator('.audio-player__waveform > svg')
    const first = player.locator('[data-track-id="demo-0"]')
    const second = player.locator('[data-track-id="demo-1"]')
    await expect(first).toHaveAttribute('aria-current', 'true')
    await expect(seek).toBeEnabled()
    await expect(seek).toHaveAttribute('max', '12')
    await expectRelativeWaveform(player, [[14, 2601], [31, 9000]])
    await seek.focus()
    await seek.press('ArrowRight')
    await expect.poll(() => playbackPosition(player)).toBeCloseTo(5, 1)
    await seek.press('Home')
    await expect.poll(() => playbackPosition(player)).toBeCloseTo(0, 1)
    // Native pointer scrub maps the waveform's exact horizontal geometry.
    await observeWavePointers(area)
    await wave.scrollIntoViewIfNeeded()
    const box = (await wave.boundingBox())!
    const firstX = box.x + box.width * .65
    await page.mouse.move(box.x + box.width * .2, box.y + box.height / 2)
    await page.mouse.down()
    await expect(area).toHaveAttribute('data-dragging', 'true')
    await page.mouse.move(firstX, box.y + box.height / 2, { steps: 4 })
    const firstPreview = await expectedWavePosition(area, 'pointermove', firstX, 12)
    await expect.poll(() => playbackPosition(player)).toBeCloseTo(firstPreview, 3)
    await page.mouse.up()
    const firstRelease = await expectedWavePosition(area, 'pointerup', firstX, 12)
    await expect(area).not.toHaveAttribute('data-dragging', 'true')
    await expect.poll(() => playbackPosition(player)).toBeCloseTo(firstRelease, 1)
    await expect(play).toHaveAttribute('aria-label', 'Play')

    // Track change replaces the geometry, not the player or the range owner.
    await second.click()
    await expect(second).toHaveAttribute('aria-current', 'true')
    await expect(first).not.toHaveAttribute('aria-current', 'true')
    await expect(seek).toBeEnabled()
    await expect(seek).toHaveAttribute('max', '16')
    await expectRelativeWaveform(player, [[31, 3583], [23, 9000]])
    await expect(play).toHaveAttribute('aria-label', 'Pause')
    await expectPlaybackAdvances(player, 0)
    await wave.scrollIntoViewIfNeeded()
    const nextBox = (await wave.boundingBox())!
    const secondX = nextBox.x + nextBox.width * .6
    await page.mouse.move(nextBox.x + nextBox.width * .25, nextBox.y + nextBox.height / 2)
    await page.mouse.down()
    await expect(area).toHaveAttribute('data-dragging', 'true')
    await expect(play).toHaveAttribute('aria-label', 'Play')
    await page.mouse.move(secondX, nextBox.y + nextBox.height / 2, { steps: 4 })
    const secondPreview = await expectedWavePosition(area, 'pointermove', secondX, 16)
    await expect.poll(() => playbackPosition(player)).toBeCloseTo(secondPreview, 3)
    await page.mouse.up()
    const secondRelease = await expectedWavePosition(area, 'pointerup', secondX, 16)
    await expect(area).not.toHaveAttribute('data-dragging', 'true')
    await expect(play).toHaveAttribute('aria-label', 'Pause')
    await expectPlaybackAdvances(player, secondRelease)
    await expect(second).toHaveAttribute('aria-current', 'true')
    await play.click()
    await expect(play).toHaveAttribute('aria-label', 'Play')
    await seek.focus()
    await seek.press('Home')
    await expect.poll(() => playbackPosition(player)).toBeCloseTo(0, 1)
    await seek.press('ArrowRight')
    await expect.poll(() => playbackPosition(player)).toBeCloseTo(5, 1)
    await expectRelativeWaveform(player, [[31, 3583], [23, 9000]])
    await page.evaluate(() => { location.hash = 'buttons' })
    await expect(player).toHaveCount(0)
  })

  test('Audio presentation changes retain the active track and playback: ' + renderer, async ({ page }) => {
    await page.goto('/?renderer=' + renderer + '&layout=playlist&timeline=waveform#audio-player')
    const player = page.locator('.preview-example .audio-player')
    const play = player.locator('.audio-player__button--primary')
    await expectRelativeWaveform(player, [[14, 2601], [31, 9000]])
    await expect(play).toBeEnabled()
    await expect(player.getByRole('slider', { name: 'Seek', exact: true })).toBeEnabled()
    await play.click()
    await expect(play).toHaveAttribute('aria-label', 'Pause')
    await expectPlaybackAdvances(player, 0)
    const beforeTimeline = await playbackPosition(player)
    const inspector = page.getByRole('region', { name: 'Параметры компонента' })
    await inspector.getByRole('combobox', { name: 'timeline', exact: true }).click()
    await inspector.getByRole('option').last().click()
    await expect.poll(() => new URL(page.url()).searchParams.get('timeline')).toBe('progress')
    await expect(play).toHaveAttribute('aria-label', 'Pause')
    await expect(player).toContainText('Pulse study')
    expect(await playbackPosition(player)).toBeGreaterThanOrEqual(beforeTimeline)
    await expectPlaybackAdvances(player, beforeTimeline)
    const beforeLayout = await playbackPosition(player)
    await inspector.getByRole('combobox', { name: 'layout', exact: true }).click()
    await inspector.getByRole('option').first().click()
    await expect(player).toHaveClass(/audio-player--compact/)
    await expect(play).toHaveAttribute('aria-label', 'Pause')
    await expect(player).toContainText('Pulse study')
    expect(await playbackPosition(player)).toBeGreaterThanOrEqual(beforeLayout)
    await expectPlaybackAdvances(player, beforeLayout)
    await play.click()
    await expect(play).toHaveAttribute('aria-label', 'Play')
    await page.evaluate(() => { location.hash = 'buttons' })
    await expect(player).toHaveCount(0)
  })
}

for (const renderer of ['vue', 'vanilla']) {
  for (const duration of [0, 1500]) {
    test('modal validation keeps feedback inside the dialog ' + renderer + ' duration ' + duration, async ({ page }) => {
      await page.goto('/?renderer=' + renderer + '&tone=error&message=Page+notice&duration=' + duration + '#notifications')
      const show = page.getByTestId('show-notification')
      await expect(show).toBeVisible()
      // Exercise the real gallery adapter while a native modal isolates its body portal.
      await show.evaluate(trigger => {
        const dialog = document.createElement('dialog')
        dialog.innerHTML = '<button>Validate</button><p role="status"></p><button>Close dialog</button>'
        dialog.querySelector('button')!.onclick = () => {
          dialog.querySelector('p')!.textContent = 'Check the form'
          ;(trigger as HTMLButtonElement).click()
        }
        dialog.querySelector<HTMLButtonElement>('button:last-child')!.onclick = () => dialog.close()
        document.body.append(dialog)
        dialog.showModal()
      })
      const dialog = page.locator('dialog:modal')
      const notice = page.locator('.notify.palm-ui-notification')
      await dialog.getByRole('button', { name: 'Validate' }).press('Enter')
      await expect(notice).toContainText('Page notice')
      await expect(dialog.getByRole('status')).toHaveText('Check the form')
      const close = dialog.getByRole('button', { name: 'Close dialog' })
      await page.keyboard.press('Tab')
      await expect(close).toBeFocused()
      expect(await notice.evaluate(el => {
        const rect = el.getBoundingClientRect()
        return el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2))
      })).toBe(false)
      if (duration) await expect(notice).toHaveCount(0)
      await expect(dialog.getByRole('status')).toHaveText('Check the form')
      await close.press('Enter')
      await expect(dialog).toHaveCount(0)
      if (!duration) {
        await notice.getByRole('button', { name: 'Close notification' }).click()
        await expect(notice).toHaveCount(0)
      }
    })
  }
}
