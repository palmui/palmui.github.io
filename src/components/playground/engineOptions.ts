import type { PlaygroundValues } from './types'

export const mentionMode = (values: PlaygroundValues) => values.mode === 'contenteditable' ? 'contenteditable' : 'textarea'
export const mentionTrigger = (values: PlaygroundValues) => values.trigger === '#' ? '#' : '@'
export function mentionDelay(values: PlaygroundValues) {
  return typeof values.debounceDelay === 'number' && Number.isFinite(values.debounceDelay) ? Math.min(2000, Math.max(0, values.debounceDelay)) : 120
}
export function audioViewOptions(values: PlaygroundValues) {
  const layout: 'compact' | 'standard' | 'playlist' = values.layout === 'compact' || values.layout === 'standard' ? values.layout : 'playlist'
  const timeline: 'waveform' | 'progress' = values.timeline === 'progress' ? 'progress' : 'waveform'
  return { layout, timeline }
}
const positions = ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'] as const
const tones = ['simple', 'success', 'info', 'warning', 'error'] as const
export const notificationPosition = (values: PlaygroundValues) => positions.find(position => position === values.position) ?? 'bottom-right'
export const notificationTone = (values: PlaygroundValues) => tones.find(tone => tone === values.tone) ?? 'success'
export function notificationOptions(values: PlaygroundValues) {
  const duration = typeof values.duration === 'number' && Number.isFinite(values.duration) ? Math.min(30000, Math.max(0, values.duration)) : 4000
  return {
    message: String(values.message ?? ''), duration,
    showProgress: values.showProgress === true, pauseOnHover: values.pauseOnHover === true,
    expand: values.expand === true, title: String(values.title ?? ''),
  }
}
