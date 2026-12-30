// The same controls stay bound as the primary pointer changes.
export function syncCurrencySteppers(group, increment, decrement, icons) {
  const pointer = group.ownerDocument.defaultView.matchMedia('(pointer: coarse)')
  function update() {
    const vertical = !pointer.matches
    group.toggleAttribute('data-vertical', vertical)
    increment.innerHTML = vertical ? icons.up : icons.plus
    decrement.innerHTML = vertical ? icons.down : icons.minus
    group.prepend(vertical ? increment : decrement)
  }
  update()
  pointer.addEventListener('change', update)
  return () => pointer.removeEventListener('change', update)
}
