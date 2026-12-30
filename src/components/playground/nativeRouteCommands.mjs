export function bindRouteCommands(progress, start, finish) {
  function sync() {
    const active = progress.getSnapshot().active
    const current = active ? start : finish
    const next = active ? finish : start
    next.disabled = false
    if (current.matches(':focus')) next.focus()
    current.disabled = true
  }
  const begin = () => { progress.start(); sync() }
  const end = () => { progress.finish(); sync() }
  sync()
  start.addEventListener('click', begin)
  finish.addEventListener('click', end)
  return () => {
    start.removeEventListener('click', begin)
    finish.removeEventListener('click', end)
  }
}
