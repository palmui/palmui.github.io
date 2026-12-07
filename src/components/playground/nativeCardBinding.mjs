// The state belongs to this example, not to the shared CSS card primitive.
export function bindCardDemo(button, initial, onChange = () => {}) {
  let following = Boolean(initial.following)
  const content = button.querySelector('.palm-ui-button__content')
  const icon = button.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'svg')
  for (const [key, value] of Object.entries({ width:'16',height:'16',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'2','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false' })) icon.setAttribute(key,value)
  const paths = [button.ownerDocument.createElementNS('http://www.w3.org/2000/svg','path'),button.ownerDocument.createElementNS('http://www.w3.org/2000/svg','path')]
  const label = button.ownerDocument.createTextNode('')
  content.replaceChildren(icon,label)
  // Icon geometry follows the shared Tabler icon set (MIT).
  function render() {
    button.classList.toggle('palm-ui-button--primary',!following)
    button.classList.toggle('palm-ui-button--secondary',following)
    label.data = following ? initial.followingLabel : initial.action
    paths[0].setAttribute('d', following ? 'M5 12l5 5l10 -10' : 'M12 5l0 14')
    paths[1].setAttribute('d','M5 12l14 0')
    icon.replaceChildren(...(following ? [paths[0]] : paths))
  }
  function toggle() {
    if (button.disabled) return
    following = !following
    render()
    onChange(following)
  }
  render()
  button.addEventListener('click',toggle)
  return () => button.removeEventListener('click',toggle)
}
