// Uses native form controls; owns only the animation it starts.
export function bindSelection(root, onChange) {
  const view = root.ownerDocument.defaultView
  const inputs = [...root.querySelectorAll('input')]
  const preference = view?.matchMedia('(prefers-reduced-motion: reduce)')
  let animation
  function cancel() {
    animation?.cancel()
    animation = undefined
  }
  function change(event) {
    const input = event.currentTarget
    if (input.disabled || (input.type === 'radio' && !input.checked)) return
    const box = input.closest('.palm-ui-checkbox__box')
    if (box) {
      cancel()
      if (box.parentElement?.dataset.variant !== 'bounce' && view && !preference?.matches && typeof box.animate === 'function') {
        const style = view.getComputedStyle(box)
        const time = style.getPropertyValue('--palm-motion-duration-normal').trim()
        const duration = Number.parseFloat(time) * (time.endsWith('ms') ? 1 : 1000)
        if (Number.isFinite(duration) && duration > 0) {
          const easing = style.getPropertyValue('--palm-motion-easing-standard').trim() || 'ease-out'
          animation = box.animate([{ scale: '.88', easing }, { scale: '1.1', offset: .55, easing }, { scale: '1' }], { duration })
          animation.id = 'palm-ui-checkbox-bounce'
        }
      }
    }
    onChange(input.type === 'radio' ? input.value : input.checked)
  }
  function motionChanged() { if (preference?.matches) cancel() }
  preference?.addEventListener('change', motionChanged)
  for (const input of inputs) input.addEventListener('change', change)
  return () => {
    for (const input of inputs) input.removeEventListener('change', change)
    preference?.removeEventListener('change', motionChanged)
    cancel()
  }
}
