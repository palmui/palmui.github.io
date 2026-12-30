/** Fresh component links must not inherit another preview's query in a new tab. */
export function componentHref(id: string) {
  return window.location.pathname + '#' + id
}

/** Translate bookmarked demo routes into options on their canonical page. */
export function resolvePlaygroundRoute(url: URL) {
  const params = url.searchParams
  function preset(key: string, value: string) {
    if (!params.has(key)) params.set(key, value)
  }

  switch (url.hash) {
    case '#selection':
    case '#switcher': {
      const control = params.get('control')
      url.hash = control === 'checkbox' || control === 'radio' ? control : 'switcher'
      params.delete('control')
      break
    }
    case '#filter-builder':
      url.hash = 'data-filters'
      if (params.get('variant') === 'panel') params.set('variant', 'fields')
      if (params.get('variant') === 'chips') params.set('variant', 'conditions')
      params.delete('appearance')
      break
    case '#calendar-date-picker':
      url.hash = 'date-picker'
      preset('view', 'calendar')
      preset('label', 'Выбор даты')
      break
    case '#carousel':
      if (params.get('indicator') === 'false') params.set('indicator', 'none')
      if (params.get('indicator') === 'true') params.set('indicator', 'dots')
      break
    case '#video-card':
      if (params.get('variant') === 'outline') params.set('variant', 'feature')
      if (params.get('variant') === 'editorial') params.set('variant', 'poster')
      break
    case '#poster-gallery':
      url.hash = 'image-color-reveal'
      params.delete('value')
      params.delete('label')
      break
    case '#hover-expand':
      url.hash = 'expanding-gallery'
      if (['maple', 'mango', 'bay', 'leaf', 'rio'].includes(params.get('value') ?? '')) params.delete('value')
      break
    case '#faq':
      url.hash = 'accordion'
      preset('variant', 'divided')
      preset('example', 'faq')
      break
    case '#alternative-select': // migrate bookmarked legacy route
    case '#typeahead-select':
      url.hash = 'select'
      preset('variant', 'typeahead')
      break
    case '#category-scroller':
      url.hash = 'category-picker'
      break
    case '#time-slots':
      url.hash = 'time-slot-picker'
      break
    case '#input-mask':
      url.hash = 'fields'
      preset('masked', 'true')
      preset('value', '')
      preset('label', 'Код')
      preset('leading', 'none')
      break
    case '#input-effects':
      url.hash = 'fields'
      preset('variant', 'underline')
      preset('value', '')
      preset('label', 'Поиск')
      preset('leading', 'none')
      break
    case '#appearances': {
      const control = params.get('control')
      if (control === 'number') {
        url.hash = 'numbers'
        params.delete('control')
        preset('min', '')
        preset('max', '')
      } else if (control === 'select') {
        url.hash = 'select'
        params.delete('control')
        preset('value', 'design')
      } else {
        url.hash = 'fields'
        preset('value', 'Мой проект')
        preset('leading', 'none')
        preset('maxlength', '80')
      }
      break
    }
  }

  // Old bookmarks are migrated at the gallery boundary, not in component APIs.
  if (url.hash === '#select' && params.get('variant') === 'alternative') params.set('variant', 'typeahead')
  if (url.hash === '#spinner' && params.get('variant') === 'youtube') params.set('variant', 'sweeping-arc')
  if (['#video-embed', '#video-playlist', '#video-card'].includes(url.hash) && params.get('mode') === 'plyr') params.set('mode', 'enhanced')
  if (url.hash === '#buttons' || url.hash === '#icon-buttons') {
    const legacyEffects = new Map([['bloom', 'scale-fill'], ['volt', 'inset-to-outline'], ['phenomenon', 'radial-fill'], ['brutalist', 'shadow-press'], ['shadow-grow', 'soft-shadow-lift'], ['hard-shadow', 'hard-shadow-lift'], ['pulse', 'shadow-pulse'], ['fill-x', 'fill-center-x'], ['fill-y', 'fill-center-y'], ['underline-left', 'underline-from-left'], ['underline-right', 'underline-from-right'], ['underline-center', 'underline-from-center'], ['border-draw', 'border-wipe-right']])
    const canonical = legacyEffects.get(params.get('effect') ?? '')
    if (canonical) params.set('effect', canonical)
  }
}
