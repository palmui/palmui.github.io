import { mountAvatar, mountAvatarGroup, avatarSizes, avatarShapes, avatarGroupLayouts, type AvatarProps, type AvatarGroupProps } from '@palmui/cards'
import { avatarGroupExample } from './avatarExample'
import { example, json, type NativeExample } from './nativeExampleFactory'
import type { PlaygroundValues } from './types'

type Translate = (message: string) => string
const text = (v: PlaygroundValues, key: string) => typeof v[key] === 'string' ? String(v[key]) : ''
function choice<const T extends string>(v: PlaygroundValues, key: string, options: readonly T[], fallback: T): T {
  return options.find(option => option === v[key]) ?? fallback
}
const geometry = (v: PlaygroundValues) => ({
  size: choice(v, 'size', avatarSizes, 'md'),
  shape: choice(v, 'shape', avatarShapes, 'circle'),
})

export function nativeAvatarExample(id: string, values: PlaygroundValues, t: Translate): NativeExample | undefined {
  if (id === 'avatar') {
    const options = (v: PlaygroundValues): AvatarProps => ({
      ...geometry(v), name: text(v, 'name'), src: text(v, 'src'), fallback: text(v, 'fallback'),
      tone: choice(v, 'tone', ['white', 'accent', 'green', 'yellow', 'red', 'blue'], 'accent'),
    })
    let binding: ReturnType<typeof mountAvatar> | undefined
    const initial = options(values)
    const result = example('cards', ['mountAvatar'], '', 'const binding = mountAvatar(root, ' + json(initial) + ')\n// binding.destroy() on unmount', root => {
      binding = mountAvatar(root, initial)
      return () => { binding?.destroy(); binding = undefined }
    })
    return {...result, update(v) { binding?.update(options(v)) }}
  }
  if (id === 'avatar-group') {
    const options = (v: PlaygroundValues, tr: Translate): AvatarGroupProps => ({
      ...geometry(v), items: avatarGroupExample(tr), label: text(v, 'label'),
      max: typeof v.max === 'number' && Number.isFinite(v.max) ? v.max : undefined,
      layout: choice(v, 'layout', avatarGroupLayouts, 'stack'),
      moreLabel: count => tr('Ещё {count}').replace('{count}', String(count)),
    })
    const initial = options(values, t)
    let binding: ReturnType<typeof mountAvatarGroup> | undefined
    const source = 'const binding = mountAvatarGroup(root, { ...' + json(initial) + ', moreLabel: count => ' +
      json(t('Ещё {count}')) + ".replace('{count}', String(count)) })\n// binding.destroy() on unmount"
    const result = example('cards', ['mountAvatarGroup'], '', source, root => {
      binding = mountAvatarGroup(root, initial)
      return () => { binding?.destroy(); binding = undefined }
    })
    return {...result, update(v, tr) { binding?.update(options(v, tr)) }}
  }
}
