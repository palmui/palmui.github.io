import { mountVideoEmbed, mountVideoCard, mountVideoPlaylist, type VideoEmbedOptions, type VideoCardOptions, type VideoPlaylistOptions } from '@palmui/media'
import { videoEmbedExample } from './videoEmbedExample'
import { publicationDetails, videoCardLabels } from './videoCardExample'
import { videoPlaylistExample, videoPlaylistItems } from './videoPlaylistExample'
import { example, json, type NativeExample } from './nativeExampleFactory'
import type { PlaygroundValues, PropValue } from './types'

type Translate = (message: string) => string
const text = (v: PlaygroundValues, key: string) => typeof v[key] === 'string' ? String(v[key]) : ''
function choice<const T extends string>(v: PlaygroundValues, key: string, values: readonly T[], fallback: T): T {
  return values.find(value => value === v[key]) ?? fallback
}
const labels = (t: Translate) => ({ play: t('Воспроизвести видео'), loading: t('Загрузка видео…'), unavailable: t('Видео недоступно') })

export function nativeVideoExample(id: string, values: PlaygroundValues, t: Translate, locale: string, onUpdate: (key: string, value: PropValue) => void): NativeExample | undefined {
  if (id === 'video-embed') {
    const options = (v: PlaygroundValues, tr: Translate): VideoEmbedOptions => ({ ...videoEmbedExample(v), labels: labels(tr) })
    let binding: ReturnType<typeof mountVideoEmbed> | undefined
    const initial = options(values, t)
    const result = example('media', ['mountVideoEmbed'], '<div class="video-embed-preview" data-demo="video"></div>',
      'const binding = mountVideoEmbed(el("video"), ' + json(initial) + ')\n// binding.destroy() on unmount', (_, el) => {
        binding = mountVideoEmbed(el('video'), initial)
        return () => { binding?.destroy(); binding = undefined }
      })
    return { ...result, update(v, tr) { binding?.update(options(v, tr)) } }
  }
  if (id === 'video-card') {
    const options = (v: PlaygroundValues, tr: Translate): VideoCardOptions => {
      const variant = choice(v, 'variant', ['default', 'feature', 'filled', 'overlay', 'poster', 'publication', 'embed'], 'default')
      const provider = choice(v, 'provider', ['auto', 'youtube', 'vimeo', 'file'], 'auto')
      return {
        title: text(v, 'title'), thumbnail: text(v, 'thumbnail'), description: text(v, 'description'), src: text(v, 'src'),
        ...(typeof v.duration === 'number' && Number.isFinite(v.duration) ? { duration: v.duration } : {}),
        variant, layout: choice(v, 'layout', ['vertical', 'horizontal'], 'vertical'),
        playback: choice(v, 'playback', ['inline', 'dialog'], 'inline'),
        mode: choice(v, 'mode', ['native', 'enhanced'], 'native'),
        ...(variant === 'publication' ? { publication: publicationDetails(v) } : {}),
        ...(provider === 'auto' ? {} : { provider }),
        labels: videoCardLabels(tr), href: '?value=' + encodeURIComponent(videoPlaylistItems[0].id) + '#video-playlist',
      }
    }
    let binding: ReturnType<typeof mountVideoCard> | undefined
    const initial = options(values, t)
    const result = example('media', ['mountVideoCard'], '<div class="video-card-preview" data-demo="card"></div>',
      'const binding = mountVideoCard(el("card"), ' + json(initial) + ')\n// binding.destroy() on unmount', (_, el) => {
        binding = mountVideoCard(el('card'), initial)
        return () => { binding?.destroy(); binding = undefined }
      }, ['@palmui/modal/styles.css'])
    return { ...result, update(v, tr) { binding?.update(options(v, tr)) } }
  }
  if (id === 'video-playlist') {
    const options = (v: PlaygroundValues, tr: Translate, lang: string): VideoPlaylistOptions => ({
      ...videoPlaylistExample(v), labels: { ...labels(tr), empty: tr('Нет видео') },
      ...(lang === 'ru' ? { formatCount: (count: number) => count + ' видео' } : {}),
    })
    let binding: ReturnType<typeof mountVideoPlaylist> | undefined
    let current = options(values, t, locale)
    function select(value: string) {
      // The gallery suppresses its redundant echo after an internal change.
      // Keep the controlled native renderer in sync before emitting the change.
      current = { ...current, modelValue: value, onChange: select }
      binding?.update(current)
      onUpdate('value', value)
    }
    const source = 'let options = ' + json(current) + '\n' +
      (locale === 'ru' ? "options.formatCount = count => count + ' видео'\n" : '') +
      'const onChange = value => { options = { ...options, modelValue: value }; binding.update({ ...options, onChange }) }\n' +
      'const binding = mountVideoPlaylist(root, { ...options, onChange })\n// binding.destroy() on unmount'
    const result = example('media', ['mountVideoPlaylist'], '', source, root => {
      binding = mountVideoPlaylist(root, { ...current, onChange: select })
      return () => { binding?.destroy(); binding = undefined }
    })
    return { ...result, update(v, tr, lang) { current = options(v, tr, lang); binding?.update({ ...current, onChange: select }) } }
  }
}
