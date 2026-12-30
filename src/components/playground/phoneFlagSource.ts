import { phoneCountries } from '@palmui/forms'
import { flagUrl } from './nativeFlagAssets.mjs'

// A copied Vite project may resolve flag-icons from a workspace ancestor.
// Emit package imports for the flags supported by this gallery snapshot.
export function phoneFlagSource() {
  const codes = phoneCountries('en').map(country => country.code.toLowerCase()).filter(code => flagUrl(code))
  return [
    ...codes.map(code => `import flag_${code} from 'flag-icons/flags/4x3/${code}.svg?url&no-inline'`),
    'const flags = { ' + codes.map(code => code + ': flag_' + code).join(', ') + ' }',
    `function flagNode(code, document) {
  const url = flags[code.toLowerCase()]
  if (!url) return
  const image = document.createElement('img')
  image.alt = ''
  image.onerror = () => image.replaceWith(code)
  image.src = url
  return image
}`,
  ].join('\n')
}
