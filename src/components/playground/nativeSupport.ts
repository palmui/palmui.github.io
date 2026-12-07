const nativeIds = new Set(['search-input','cards','video-embed','video-card','video-playlist','fields','input-group','feedback','avatar','avatar-group','breadcrumb','buttons','icon-buttons','numbers','checkbox','switcher','radio','date-picker','time-picker','period-picker','appointment-booking','image-color-reveal','expanding-gallery','carousel','progress','spinner','profile-card','color-picker','time-slots','cookie-consent','tour','link','poll','swap-panel','timeline','setup-checklist','route-progress','notification-bell','comment-subscription-button','data-filters','table','file-upload','file-dropzone','image-upload','country-select','time-zone-select','tag-input','otp-input','email-input','phone-input','currency','password-input','select','dropdown-menu','popover','tooltip','tabs','pagination','tree-view','top-menu','collapsible','accordion','choice-chips','category-scroller','rating-picker','tone-picker','slider'])
export function supportsNative(id: string) { return nativeIds.has(id) }
const unsupported: Record<string, readonly string[]> = {
  'otp-input': ['status'],
  'email-input': ['localPartAlign','showIcon'],
  'phone-input': ['countryDisplay','prefix'],
  currency: ['holdToRepeat'],
  'password-input': ['variant','underlineOrigin','showIcon','counter'],
  select: ['maxTagRows','tagIcon'],
  'dropdown-menu': ['api'],
  tooltip: ['api'],
}
export function nativeControlAvailable(id: string, key: string) { return !unsupported[id]?.includes(key) }
