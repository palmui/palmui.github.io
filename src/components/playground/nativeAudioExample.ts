import { mountAudioPlayer } from '@shelamkoff/audio/view'
import { mountPalmAudioPlayer } from '@palmui/media'
import { createDemoAudio } from './audioDemo'
import { audioViewOptions } from './engineOptions'
import { engineExampleCode } from './engineExampleCode'
import type { NativeExample } from './nativeExampleFactory'
import type { PlaygroundValues } from './types'

export function nativeAudioExample(values: PlaygroundValues): NativeExample {
  return {
    source: engineExampleCode('audio-player', values, 'vanilla')!,
    mount(root) {
      const holder = document.createElement('div')
      holder.className = 'palm-engine-demo palm-engine-demo--audio'
      root.append(holder)
      const demo = createDemoAudio()
      try {
        const binding = mountPalmAudioPlayer(holder, demo.player, mountAudioPlayer, audioViewOptions(values))
        return () => { try { binding.destroy() } finally { demo.destroy() } }
      } catch (error) {
        demo.destroy(); throw error
      }
    },
  }
}
