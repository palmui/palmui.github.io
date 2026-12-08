import { mountAudioPlayer } from '@shelamkoff/audio/view'
import { mountPalmAudioPlayer } from '@palmui/media'
import { createDemoAudio } from './audioDemo'
import { audioViewOptions } from './engineOptions'
import { engineExampleCode } from './engineExampleCode'
import type { NativeExample } from './nativeExampleFactory'
import type { PlaygroundValues } from './types'

export function nativeAudioExample(values: PlaygroundValues): NativeExample {
  type Demo = ReturnType<typeof createDemoAudio>
  type Config = ReturnType<typeof audioViewOptions>
  type Binding = ReturnType<typeof bindView>
  function bindView(holder: HTMLElement, demo: Demo, config: Config) {
    return mountPalmAudioPlayer(holder, demo.player, mountAudioPlayer, config)
  }
  let config = audioViewOptions(values)
  let current: { holder: HTMLElement; demo: Demo; binding?: Binding } | undefined
  function dispose() {
    const active = current
    current = undefined
    if (!active) return
    try { active.binding?.destroy() }
    finally { try { active.demo.destroy() } finally { active.holder.remove() } }
  }
  const example: NativeExample = {
    source: engineExampleCode('audio-player', values, 'vanilla')!,
    mount(root) {
      dispose()
      const holder = root.ownerDocument.createElement('div')
      holder.className = 'palm-engine-demo palm-engine-demo--audio'
      root.append(holder)
      try {
        const demo = createDemoAudio()
        current = { holder, demo }
        current.binding = bindView(holder, demo, config)
        return dispose
      } catch (error) {
        try { dispose() } finally { holder.remove() }
        throw error
      }
    },
    update(next) {
      const replacement = audioViewOptions(next)
      example.source = engineExampleCode('audio-player', next, 'vanilla')!
      if (replacement.layout === config.layout && replacement.timeline === config.timeline) return
      config = replacement
      const active = current
      if (!active) return
      // Only presentation changes. The player retains track, seek position and playback.
      try {
        active.binding?.destroy()
        delete active.binding
        active.binding = bindView(active.holder, active.demo, config)
      } catch (error) {
        dispose()
        throw error
      }
    },
  }
  return example
}
