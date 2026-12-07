import { mountVideoEmbed, mountVideoPlaylist, mountVideoCard, type VideoEmbedBinding, type VideoPlaylistBinding, type VideoCardBinding, type VideoPlaylistOptions } from '@palmui/media'
import { example, json, type NativeExample } from './nativeExampleFactory'
import { videoEmbedExample } from './videoEmbedExample'
import { videoPlaylistExample, videoPlaylistItems } from './videoPlaylistExample'
import { videoCardExample } from './videoCardExample'
import type { PlaygroundValues, PropValue } from './types'

type Translate = (message: string) => string
const labels = (t: Translate) => ({ play: t('Воспроизвести видео'), loading: t('Загрузка видео…'), unavailable: t('Видео недоступно') })

export function nativeVideoExample(id: 'video-embed' | 'video-playlist' | 'video-card', values: PlaygroundValues, t: Translate, locale: string, onUpdate: (key: string, value: PropValue) => void): NativeExample {
  if (id === 'video-embed') {
    const options = (v: PlaygroundValues, tr: Translate) => ({ ...videoEmbedExample(v), labels: labels(tr) })
    let binding: VideoEmbedBinding | undefined
    const initial = options(values, t)
    return {
      ...example('media', ['mountVideoEmbed'], '<div data-demo="video" class="video-embed-preview"></div>',
        'const video = mountVideoEmbed(el("video"), ' + json(initial) + ')\n// video.destroy() when unmounting',
        (_, el) => {
          binding = mountVideoEmbed(el('video'), initial)
          return () => { binding?.destroy(); binding = undefined }
        }),
      update(next, tr) { binding?.update(options(next, tr)) },
    }
  }
  if (id === 'video-playlist') {
    const options = (v: PlaygroundValues, tr: Translate, language: string): VideoPlaylistOptions => ({
      ...videoPlaylistExample(v), labels: { ...labels(tr), empty: tr('Нет видео') },
      ...(language === 'ru' ? { formatCount: (count: number) => count + ' видео' } : {}),
    })
    let current = options(values, t, locale)
    let binding: VideoPlaylistBinding | undefined
    const onChange = (id: string) => {
      current = { ...current, modelValue: id }
      binding?.update({ ...current, onChange })
      onUpdate('value', id)
    }
    const source = [
      'const options = ' + json(current),
      ...(locale === 'ru' ? ['options.formatCount = count => count + " видео"'] : []),
      'const onChange = id => { options.modelValue = id; playlist.update({...options, onChange}) }',
      'const playlist = mountVideoPlaylist(root, {...options, onChange})',
      '// playlist.destroy() when unmounting',
    ].join('\n')
    return {
      ...example('media', ['mountVideoPlaylist'], '', source, root => {
        binding = mountVideoPlaylist(root, { ...current, onChange })
        return () => { binding?.destroy(); binding = undefined }
      }),
      update(next, tr, language) { current = options(next, tr, language); binding?.update({ ...current, onChange }) },
    }
  }
  let binding: VideoCardBinding | undefined
  const initial = videoCardExample(values, t)
  const standalone = initial.src?.trim() ? initial : { ...initial, href: videoPlaylistItems[0].src }
  return {
    ...example('media', ['mountVideoCard'], '<div data-demo="card" class="video-card-preview"></div>',
      'const card = mountVideoCard(el("card"), ' + json(standalone) + ')\n// card.destroy() when unmounting',
      (_, el) => {
        binding = mountVideoCard(el('card'), initial)
        return () => { binding?.destroy(); binding = undefined }
      }, ['@palmui/modal/styles.css']),
    update(next, tr) { binding?.update(videoCardExample(next, tr)) },
  }
}
