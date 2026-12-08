export type PropValue = string | number | boolean | null | readonly (string | number)[]
export type PlaygroundValues = Record<string, PropValue>
export type PropGroup = 'content' | 'layout' | 'appearance' | 'motion' | 'state' | 'behavior'
export interface PropControl {
  key: string
  label?: string
  type: 'text' | 'number' | 'toggle' | 'select' | 'tone'
  group: PropGroup
  initial: PropValue
  options?: readonly { value: string; label: string }[]
  help?: string
  /** false identifies playground content rather than a public component prop. */
  prop?: string | false
  /** Hide settings that do not apply to the current mode. */
  visibleWhen?: { key: string; value: PropValue }
}
export interface PlaygroundDefinition {
  id: string
  component: string
  family: 'button' | 'link' | 'avatar' | 'profile-card' | 'input' | 'input-group' | 'tag-input' | 'file-upload' | 'search-input' | 'data-filters' | 'table' | 'pagination' | 'timeline' | 'tree-view' | 'location-select' | 'date-picker' | 'booking' | 'disclosure' | 'video-card' | 'video-embed' | 'video-playlist' | 'image-color-reveal' | 'expanding-gallery' | 'carousel' | 'slider' | 'choice-chips' | 'category-scroller' | 'rating-picker' | 'swap-panel' | 'select' | 'misc' | 'overlay' | 'breadcrumb' | 'navigation' | 'dropdown-menu' | 'popover' | 'poll' | 'tooltip' | 'feedback-component' | 'mention-input' | 'audio-player' | 'notifications' | 'foundation'
  controls: readonly PropControl[]
  note: string
  docs: string
}
export interface PreviewEnvironment {
  viewport: 'desktop' | 'tablet' | 'mobile'
  density: 'comfortable' | 'compact'
  radius: 'soft' | 'sharp' | 'smooth' | 'rounded'
  surface: 'page' | 'card'
}
