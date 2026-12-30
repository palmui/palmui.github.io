import type { VideoPlaylistItem, VideoPlaylistProps } from '../ui'
import type { PlaygroundValues } from './types'

export const videoPlaylistTitle = 'Открытые фильмы Blender'
export const videoPlaylistDocs = 'items задаёт ролики, v-model хранит id выбранного ролика. defaultValue выбирает начальный ролик без модели. layout="side" показывает вертикальный список, layout="bottom" — горизонтальный ряд под плеером. mode и ratio настраивают VideoEmbed. thumbnail задаёт миниатюру для списка, poster — обложку плеера.'

// Open Movies by Blender Studio and Blender Foundation: https://studio.blender.org/films/
export const videoPlaylistItems: readonly VideoPlaylistItem[] = [
  { id: 'spring', title: 'Spring', src: 'https://youtu.be/WhWc3b3KhnY', duration: 464 },
  { id: 'sintel', title: 'Sintel', src: 'https://youtu.be/eRsGyueVLvQ', duration: 888 },
  { id: 'bunny', title: 'Big Buck Bunny', src: 'https://youtu.be/YE7VzlLtp-4', duration: 596 },
  { id: 'agent', title: 'Agent 327: Operation Barbershop', src: 'https://youtu.be/mN0zPOpADL4', duration: 231 },
  { id: 'coffee', title: 'Coffee Run', src: 'https://youtu.be/PVGeM40dABA', duration: 184 },
  { id: 'sprite', title: 'Sprite Fright', src: 'https://youtu.be/_cMxraX_5RE', duration: 630 },
  { id: 'charge', title: 'Charge', src: 'https://youtu.be/UXqq0ZvbOnk', duration: 263 },
  { id: 'wing', title: 'Wing It!', src: 'https://youtu.be/u9lj-c29dxI', duration: 238 },
]

export function videoPlaylistExample(values: PlaygroundValues): VideoPlaylistProps {
  return {
    items: videoPlaylistItems,
    title: typeof values.title === 'string' && values.title.trim() ? values.title : videoPlaylistTitle,
    layout: values.layout === 'bottom' ? 'bottom' : 'side',
    mode: values.mode === 'enhanced' ? 'enhanced' : 'native',
    modelValue: typeof values.value === 'string' ? values.value : videoPlaylistItems[0]?.id,
  }
}
