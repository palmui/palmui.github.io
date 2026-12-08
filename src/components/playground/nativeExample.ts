import type { NativeExample } from './nativeExampleFactory'
import type { PlaygroundValues, PropValue } from './types'

type Translate = (message: string) => string
type Update = (key: string, value: PropValue) => void
type Notify = (message: string) => void
type Navigate = (id: string) => void
export type NativeExampleFactory = (values: PlaygroundValues, t: Translate, locale: string, onUpdate?: Update, notify?: Notify, navigate?: Navigate) => NativeExample
interface Context { id: string; values: PlaygroundValues; t: Translate; locale: string; onUpdate: Update; notify: Notify; navigate: Navigate }
type Builder = (context: Context) => NativeExample | undefined
type Loader = () => Promise<Builder>

const loaders = new Map<string, Loader>()
const pending = new Map<Loader, Promise<Builder>>()
function register(ids: readonly string[], loader: Loader) {
  for (const id of ids) {
    if (loaders.has(id)) throw new Error('Duplicate native example: ' + id)
    loaders.set(id, loader)
  }
}

// Only the requested component family is imported, including when opening the code tab.
register(["search-input"], () => import('./nativeSearchExample').then(({ nativeSearchExample }) => ({values, t, onUpdate, navigate}) => nativeSearchExample(values, t, onUpdate, navigate)))
register(["password-input"], () => import('./nativePasswordExample').then(({ nativePasswordExample }) => ({values, t, onUpdate}) => nativePasswordExample(values, t, onUpdate)))
register(["otp-input"], () => import('./nativeOtpExample').then(({ nativeOtpExample }) => ({values, t, onUpdate}) => nativeOtpExample(values, t, onUpdate)))
register(["numbers"], () => import('./nativeNumberExample').then(({ nativeNumberExample }) => ({values, t, onUpdate}) => nativeNumberExample(values, t, onUpdate)))
register(["cards"], () => import('./nativeCardExample').then(({ nativeCardExample }) => ({values, t, onUpdate}) => nativeCardExample(values, t, onUpdate)))
register(["feedback"], () => import('./nativeSurfaceExample').then(({ nativeSurfaceExample }) => ({values}) => nativeSurfaceExample(values)))
register(["breadcrumb"], () => import('./nativeBreadcrumbExample').then(({ nativeBreadcrumbExample }) => ({values, t}) => nativeBreadcrumbExample(values, t)))
register(["carousel"], () => import('./nativeCarouselExample').then(({ nativeCarouselExample }) => ({values, t}) => nativeCarouselExample(values, t)))
register(["link"], () => import('./nativeLinkExample').then(({ nativeLinkExample }) => ({values, t}) => nativeLinkExample(values, t)))
register(["poll"], () => import('./nativePollSwapExample').then(({ nativePollExample }) => ({values, t, locale}) => nativePollExample(values, t, locale)))
register(["swap-panel"], () => import('./nativePollSwapExample').then(({ nativeSwapExample }) => ({values, t, onUpdate}) => nativeSwapExample(values, t, onUpdate)))
register(["image-color-reveal"], () => import('./nativeImageExamples').then(({ nativeImageColorRevealExample }) => ({values, t}) => nativeImageColorRevealExample(values, t)))
register(["expanding-gallery"], () => import('./nativeImageExamples').then(({ nativeExpandingGalleryExample }) => ({values, t, onUpdate}) => nativeExpandingGalleryExample(values, t, onUpdate)))
register(["cookie-consent"], () => import('./nativeFeedbackDialogs').then(({ nativeConsentExample }) => ({values, t}) => nativeConsentExample(values, t)))
register(["tour"], () => import('./nativeFeedbackDialogs').then(({ nativeTourExample }) => ({values, t}) => nativeTourExample(values, t)))
register(["timeline"], () => import('./nativeFeedbackStructures').then(({ nativeTimelineExample }) => ({values, t, locale}) => nativeTimelineExample(values, t, locale)))
register(["setup-checklist"], () => import('./nativeFeedbackStructures').then(({ nativeChecklistExample }) => ({values, t}) => nativeChecklistExample(values, t)))
register(["progress","spinner","route-progress","notification-bell","comment-subscription-button"], () => import('./nativeFeedbackExample').then(({ nativeFeedbackExample }) => ({id, values, t, onUpdate}) => nativeFeedbackExample(id, values, t, onUpdate)))
register(["country-select","time-zone-select"], () => import('./nativeLocationExample').then(({ nativeLocationExample }) => ({id, values, locale, onUpdate}) => nativeLocationExample(id, values, locale, onUpdate)))
register(["tag-input"], () => import('./nativeTagExample').then(({ nativeTagExample }) => ({values, t, onUpdate}) => nativeTagExample(values, t, onUpdate)))
register(["table"], () => import('./nativeTableExample').then(({ nativeTableExample }) => ({values, t, locale}) => nativeTableExample(values, t, locale)))
register(["data-filters"], () => import('./nativeFiltersExample').then(({ nativeFiltersExample }) => ({values, t, locale}) => nativeFiltersExample(values, t, locale)))
register(["video-embed","video-card","video-playlist"], () => import('./nativeVideoExample').then(({ nativeVideoExample }) => ({id, values, t, locale, onUpdate}) => nativeVideoExample(id, values, t, locale, onUpdate)))
register(["fields","input-group"], () => import('./nativeBasicFormsExample').then(({ nativeBasicFormsExample }) => ({id, values, t, onUpdate}) => nativeBasicFormsExample(id, values, t, onUpdate)))
register(["avatar","avatar-group"], () => import('./nativeAvatarExample').then(({ nativeAvatarExample }) => ({id, values, t}) => nativeAvatarExample(id, values, t)))
register(["buttons","icon-buttons"], () => import('./nativeButtonExample').then(({ nativeButtonExample }) => ({id, values, notify}) => nativeButtonExample(id, values, notify)))
register(["checkbox","switcher","radio"], () => import('./nativeSelectionExample').then(({ nativeSelectionExample }) => ({id, values, t, onUpdate}) => nativeSelectionExample(id, values, t, onUpdate)))
register(["date-picker","time-picker","period-picker","appointment-booking"], () => import('./nativeCalendarBookingExample').then(({ nativeCalendarBookingExample }) => ({id, values, t, locale, onUpdate}) => nativeCalendarBookingExample(id, values, t, locale, onUpdate)))
register(["profile-card","color-picker","time-slots"], () => import('./nativeCardColorSlotsExample').then(({ nativeCardColorSlotsExample }) => ({id, values, t, locale, onUpdate, notify}) => nativeCardColorSlotsExample(id, values, t, locale, onUpdate, notify)))
register(["file-upload","file-dropzone","image-upload"], () => import('./nativeUploadExample').then(({ nativeUploadExample }) => ({id, values, t, locale}) => nativeUploadExample(id, values, t, locale)))
register(["email-input","phone-input","currency"], () => import('./nativeFormsExample').then(({ nativeFormsExample }) => ({id, values, t, locale}) => nativeFormsExample(id, values, t, locale)))
register(["select","dropdown-menu","popover","tooltip","collapsible","accordion","choice-chips","category-scroller","rating-picker","tone-picker","tabs","pagination","tree-view","slider","top-menu"], () => import('./nativeInlineExample').then(({ nativeInlineExample }) => ({id, values, t, locale, onUpdate}) => nativeInlineExample(id, values, t, locale, onUpdate)))

export function hasNativeExample(id: string) { return loaders.has(id) }

export async function loadNativeExample(id: string): Promise<NativeExampleFactory> {
  const loader = loaders.get(id)
  if (!loader) throw new Error('No native example: ' + id)
  let request = pending.get(loader)
  if (!request) {
    request = loader()
    pending.set(loader, request)
    void request.catch(() => { if (pending.get(loader) === request) pending.delete(loader) })
  }
  const build = await request
  return (values, t, locale, onUpdate = () => {}, notify = () => {}, navigate = () => {}) => {
    const result = build({id, values, t, locale, onUpdate, notify, navigate})
    if (!result) throw new Error('No native example: ' + id)
    return result
  }
}
