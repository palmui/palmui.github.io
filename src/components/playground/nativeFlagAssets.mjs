// Both demos use actual image assets. Vite resolves the installed flag-icons
// files at build time; a browser needs neither a Vue adapter nor a CDN.
const flags = import.meta.glob('/node_modules/flag-icons/flags/4x3/*.svg', {
  eager: true, import: 'default', query: '?url&no-inline', exhaustive: true,
})
export function flagUrl(code) {
  return flags['/node_modules/flag-icons/flags/4x3/' + String(code).toLowerCase() + '.svg']
}
export function flagNode(code, document) {
  const url = flagUrl(code)
  if (!url) return
  const image = document.createElement('img')
  image.alt = ''
  image.src = url
  return image
}
