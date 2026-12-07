import type { VideoCardProps, VideoCardPublication } from '../ui'
import { videoPlaylistItems } from './videoPlaylistExample'
import type { PlaygroundValues } from './types'

export const videoCardPresets = {
  publication: {
    title: 'Нейросети в образовании',
    description: 'Сал Хан показывает, как ИИ помогает ученикам и учителям.',
    src: 'https://youtu.be/hJP5GqnTrNo',
    // Bruna Corrêa, Pexels.
    thumbnail: 'https://images.pexels.com/photos/29099985/pexels-photo-29099985.jpeg?auto=compress&cs=tinysrgb&w=960',
    duration: 936,
  },
  poster: {
    // Spring “Alpha” poster, Blender Foundation, CC BY 4.0.
    thumbnail: 'https://upload.wikimedia.org/wikipedia/commons/2/25/Spring2019AlphaPosterBlender.jpg',
  },
}

export const videoCardPresetKeys = [...new Set(Object.values(videoCardPresets).flatMap(preset => Object.keys(preset)))]

export function publicationDetails(values: PlaygroundValues): VideoCardPublication {
  return { views: String(values.views ?? '') }
}

export function videoCardLabels(t: (message: string) => string) {
  return {
    play: t('Воспроизвести видео'),
    loading: t('Загрузка видео…'),
    unavailable: t('Видео недоступно'),
    close: t('Закрыть видео'),
    watch: t('Смотреть'),
  }
}


/** Both playground renderers use exactly the same presentation options. */
export function videoCardExample(values: PlaygroundValues, t: (message: string) => string): VideoCardProps {
  const text = (key: string) => typeof values[key] === 'string' ? String(values[key]) : ''
  function choice<const T extends string>(key: string, choices: readonly T[], fallback: T): T {
    return choices.find(value => value === values[key]) ?? fallback
  }
  const variant = choice('variant', ['default', 'feature', 'filled', 'overlay', 'poster', 'publication', 'embed'], 'default')
  const provider = choice('provider', ['auto', 'youtube', 'vimeo', 'file'], 'auto')
  const duration = values.duration
  return {
    title: text('title'), thumbnail: text('thumbnail'), description: text('description'),
    ...(typeof duration === 'number' && Number.isFinite(duration) ? { duration } : {}),
    layout: choice('layout', ['vertical', 'horizontal'], 'vertical'), variant,
    ...(variant === 'publication' ? { publication: publicationDetails(values) } : {}),
    src: text('src'), playback: choice('playback', ['inline', 'dialog'], 'inline'),
    ...(provider === 'auto' ? {} : { provider }),
    mode: choice('mode', ['native', 'plyr'], 'native'),
    labels: videoCardLabels(t), href: '?value=' + encodeURIComponent(videoPlaylistItems[0].id) + '#video-playlist',
  }
}
