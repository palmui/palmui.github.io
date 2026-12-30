import type { VideoEmbedProps, VideoEmbedRatio } from '../ui'
import type { PlaygroundValues } from './types'

const examples = {
  youtube: { src: 'https://youtu.be/jNQXAC9IVRw', title: 'Me at the zoo', duration: 'PT19S' },
  vimeo: { src: 'https://vimeo.com/76979871', title: 'The New Vimeo Player', duration: '' },
  file: {
    src: 'https://cdn.plyr.io/static/demo/View_From_A_Blue_Moon_Trailer-576p.mp4',
    poster: 'https://cdn.plyr.io/static/demo/View_From_A_Blue_Moon_Trailer-HD.jpg',
    title: 'View From A Blue Moon', duration: '',
  },
} as const
const ratios: readonly VideoEmbedRatio[] = ['16:9', '4:3', '1:1', '9:16']

export function videoEmbedExample(values: PlaygroundValues): VideoEmbedProps {
  const selected = values.example === 'vimeo' || values.example === 'file' ? values.example : 'youtube'
  const example = examples[selected]
  const text = (key: string) => String(values[key] ?? '').trim()
  const src = text('src')
  const { provider } = values
  return {
    src: src || example.src,
    mode: values.mode === 'enhanced' ? 'enhanced' : 'native',
    provider: provider === 'youtube' || provider === 'vimeo' || provider === 'file' ? provider : undefined,
    title: text('title') || (src ? undefined : example.title),
    ...(values.showTitle === true ? { showTitle: true } : {}),
    poster: text('poster') || (src || !('poster' in example) ? undefined : example.poster),
    duration: text('duration') || (src ? undefined : example.duration || undefined),
    ratio: ratios.find(ratio => ratio === values.ratio) ?? '16:9',
  }
}
