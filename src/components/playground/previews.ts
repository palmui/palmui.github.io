import { defineAsyncComponent, type AsyncComponentLoader } from 'vue'
import type { GalleryNotice } from '../../data/galleryPreferences'
import type { PlaygroundDefinition, PlaygroundValues, PropValue } from './types'

export interface PreviewBindings {
  id: string
  values: PlaygroundValues
  onUpdate: (key: string, value: PropValue | undefined) => void
  onNotify: (message: GalleryNotice) => void
  onNavigate: (id: string) => void
}

function preview(loader: AsyncComponentLoader, bindings: readonly (keyof PreviewBindings)[] = ['values']) {
  return { component: defineAsyncComponent(loader), bindings }
}

const structure = preview(() => import('./StructurePreview.vue'), ['id', 'values'])
const previews = {
  'mention-input': preview(() => import('./MentionInputPreview.vue')),
  'audio-player': preview(() => import('./AudioPlayerPreview.vue')),
  notifications: preview(() => import('./NotificationsPreview.vue')),
  avatar: preview(() => import('./AvatarPreview.vue'), ['id', 'values']),
  booking: preview(() => import('./BookingPreview.vue'), ['id', 'values', 'onUpdate']),
  breadcrumb: preview(() => import('./BreadcrumbPreview.vue')),
  button: preview(() => import('./ButtonPreview.vue'), ['id', 'values', 'onNotify']),
  carousel: preview(() => import('./CarouselPreview.vue')),
  'category-picker': preview(() => import('./CategoryPickerPreview.vue')),
  'choice-chips': preview(() => import('./ChoiceChipsPreview.vue')),
  'data-filters': preview(() => import('./DataFiltersPreview.vue')),
  'date-picker': preview(() => import('./DatePickerPreview.vue'), ['id', 'values', 'onUpdate']),
  disclosure: preview(() => import('./DisclosurePreview.vue'), ['id', 'values', 'onUpdate']),
  'dropdown-menu': preview(() => import('./DropdownMenuPreview.vue'), ['values', 'onNotify']),
  'expanding-gallery': preview(() => import('./ExpandingGalleryPreview.vue'), ['values', 'onUpdate']),
  'feedback-component': preview(() => import('./FeedbackComponentPreview.vue'), ['id', 'values', 'onUpdate']),
  'file-upload': preview(() => import('./FileUploadPreview.vue'), ['id', 'values']),
  'image-color-reveal': preview(() => import('./ImageColorRevealPreview.vue')),
  input: preview(() => import('./InputPreview.vue'), ['id', 'values', 'onUpdate']),
  'input-group': preview(() => import('./InputGroupPreview.vue'), ['values', 'onUpdate']),
  link: preview(() => import('./LinkPreview.vue')),
  'location-select': preview(() => import('./LocationSelectPreview.vue'), ['id', 'values', 'onUpdate']),
  misc: preview(() => import('./MiscPreview.vue'), ['id', 'values', 'onUpdate', 'onNotify']),
  navigation: preview(() => import('./NavMenuPreview.vue'), ['values', 'onUpdate', 'onNotify', 'onNavigate']),
  overlay: preview(() => import('./OverlayPreview.vue'), ['id', 'values', 'onNotify']),
  pagination: preview(() => import('./PaginationPreview.vue'), ['values', 'onUpdate']),
  poll: preview(() => import('./PollPreview.vue')),
  popover: preview(() => import('./PopoverPreview.vue')),
  'profile-card': preview(() => import('./ProfileCardPreview.vue'), ['values', 'onUpdate', 'onNotify']),
  'rating-picker': preview(() => import('./RatingPickerPreview.vue'), ['values', 'onUpdate']),
  'search-input': preview(() => import('./SearchInputPreview.vue'), ['values', 'onUpdate', 'onNavigate']),
  select: preview(() => import('./SelectPreview.vue'), ['values', 'onUpdate']),
  slider: preview(() => import('./SliderPreview.vue'), ['values', 'onUpdate']),
  'swap-panel': preview(() => import('./SwapPanelPreview.vue'), ['values', 'onUpdate']),
  table: preview(() => import('./TablePreview.vue')),
  'tag-input': preview(() => import('./TagInputPreview.vue'), ['values', 'onUpdate']),
  timeline: structure,
  tooltip: preview(() => import('./TooltipPreview.vue')),
  'tree-view': structure,
  'video-card': preview(() => import('./VideoCardPreview.vue')),
  'video-embed': preview(() => import('./VideoEmbedPreview.vue')),
  'video-playlist': preview(() => import('./VideoPlaylistPreview.vue'), ['values', 'onUpdate']),
} satisfies Record<Exclude<PlaygroundDefinition['family'], 'foundation'>, ReturnType<typeof preview>>

const colors = preview(() => import('../demos/ColorsDemo.vue'), ['onNotify'])
const typography = preview(() => import('../demos/TypographyDemo.vue'), [])

export function previewFor({ family, id }: PlaygroundDefinition) {
  return family === 'foundation' ? (id === 'colors' ? colors : typography) : previews[family]
}
