const nativeIds = new Set(['select','dropdown-menu','popover','tooltip','tabs','pagination','tree-view','top-menu','collapsible','accordion','choice-chips','category-scroller','rating-picker','tone-picker','slider'])
export function supportsNative(id: string) { return nativeIds.has(id) }
const unsupported: Record<string, readonly string[]> = {
  select: ['alignItemWithTrigger','maxTagRows','optionIcon','tagIcon'],
  'dropdown-menu': ['api'],
  tooltip: ['api'],
  tabs: ['animateContent'],
  pagination: ['animated'],
  'choice-chips': ['animate'],
  'top-menu': ['indicator','underlineOrigin','viewport','currentPath','value'],
}
export function nativeControlAvailable(id: string, key: string) { return !unsupported[id]?.includes(key) }
