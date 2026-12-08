import { createAudioPlayer, createWaveformPeaks, Playlist } from '@shelamkoff/audio'
import '@shelamkoff/audio/styles.css'
import '@palmui/media/audio-player.css'
import './engine-demo.css'

// Locally generated PCM test signals. No network media or third-party recordings.
function signal(frequency: number, seconds: number) {
  const sampleRate = 16000, frames = sampleRate * seconds
  const buffer = new ArrayBuffer(44 + frames * 2), view = new DataView(buffer)
  const pcm = new Float32Array(frames)
  function ascii(offset: number, value: string) {
    for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i))
  }
  ascii(0, 'RIFF'); view.setUint32(4, 36 + frames * 2, true); ascii(8, 'WAVE')
  ascii(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true)
  view.setUint32(24, sampleRate, true); view.setUint32(28, sampleRate * 2, true)
  view.setUint16(32, 2, true); view.setUint16(34, 16, true); ascii(36, 'data'); view.setUint32(40, frames * 2, true)
  for (let i = 0; i < frames; i++) {
    const t = i / sampleRate
    const envelope = Math.min(1, i / 400, (frames - 1 - i) / 400) * (.2 + .8 * Math.abs(Math.sin(t * 3) * Math.sin(t * 7)))
    const sample = Math.round(9000 * envelope * Math.sin(2 * Math.PI * frequency * t))
    view.setInt16(44 + i * 2, sample, true); pcm[i] = sample / 32768
  }
  return { buffer, waveform: createWaveformPeaks([pcm], 80) }
}
export function createDemoAudio() {
  const urls: string[] = []
  try {
    const tracks = [220, 330].map((frequency, index) => {
      const {buffer, waveform} = signal(frequency, 12 + index * 4)
      const src = URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }))
      urls.push(src)
      return { id: 'demo-' + index, title: index === 0 ? 'Pulse study' : 'Evening signal', artist: 'Generated audio', src, waveform }
    })
    const player = createAudioPlayer({ playlist: new Playlist(tracks) })
    let active = true
    return { player, destroy() {
      if (!active) return
      active = false
      try { player.destroy() } finally { for (const url of urls) URL.revokeObjectURL(url) }
    } }
  } catch (error) {
    for (const url of urls) URL.revokeObjectURL(url)
    throw error
  }
}
