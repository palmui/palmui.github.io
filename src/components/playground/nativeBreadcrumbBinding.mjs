// Native details controls disclosure without reimplementing its keyboard activation.
export function bindBreadcrumbDisclosure(root) {
  const details = root.querySelector('.palm-ui-breadcrumb-disclosure')
  const summary = details?.querySelector('summary')
  if (!details || !summary) return () => {}
  const doc = root.ownerDocument
  function sync() { summary.setAttribute('aria-expanded', String(details.open)) }
  function close(focus = false) {
    if (!details.open) return
    details.open = false
    sync()
    if (focus) summary.focus()
  }
  function keydown(event) {
    if (event.key !== 'Escape' || !details.open) return
    event.preventDefault()
    event.stopPropagation()
    close(true)
  }
  function focusout(event) {
    if (!details.contains(event.relatedTarget)) close()
  }
  function pointerdown(event) {
    if (!event.composedPath().includes(root)) close()
  }
  function click(event) {
    if (event.target.closest('a')) close(true)
  }
  details.addEventListener('toggle', sync)
  details.addEventListener('keydown', keydown)
  details.addEventListener('focusout', focusout)
  details.addEventListener('click', click)
  doc.addEventListener('pointerdown', pointerdown, true)
  sync()
  return () => {
    details.removeEventListener('toggle', sync)
    details.removeEventListener('keydown', keydown)
    details.removeEventListener('focusout', focusout)
    details.removeEventListener('click', click)
    doc.removeEventListener('pointerdown', pointerdown, true)
  }
}
