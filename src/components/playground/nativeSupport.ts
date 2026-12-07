const nativeIds = new Set(['otp-input','email-input','phone-input','currency','password-input','select','dropdown-menu','popover','tooltip','tabs','pagination','tree-view','top-menu','collapsible','accordion','choice-chips','category-scroller','rating-picker','tone-picker','slider'])
export function supportsNative(id: string) { return nativeIds.has(id) }
const unsupported: Record<string, readonly string[]> = {
  'otp-input': ['status'],
  'email-input': ['localPartAlign','showIcon'],
  'phone-input': ['countryDisplay','prefix'],
  currency: ['holdToRepeat'],
  'password-input': ['variant','underlineOrigin','showIcon','counter'],
  select: ['alignItemWithTrigger','maxTagRows','optionIcon','tagIcon'],
  'dropdown-menu': ['api'],
  tooltip: ['api'],
  tabs: ['animateContent'],
  pagination: ['animated'],
  'choice-chips': ['animate'],
  'top-menu': ['indicator','underlineOrigin','viewport','currentPath','value'],
}
export function nativeControlAvailable(id: string, key: string) { return !unsupported[id]?.includes(key) }
