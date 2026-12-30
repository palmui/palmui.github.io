import { nextTick, shallowRef, useTemplateRef } from 'vue'

export function useRouteLoading() {
  const loading = shallowRef(false)
  const commands = useTemplateRef<HTMLElement>('commands')
  async function setLoading(active: boolean) {
    const group = commands.value
    const focused = group?.matches(':focus-within')
    loading.value = active
    if (!group || !focused) return
    await nextTick()
    const doc = group.ownerDocument
    if (doc.activeElement === doc.body || group.contains(doc.activeElement)) {
      group.querySelector<HTMLButtonElement>('button:enabled')?.focus()
    }
  }
  return { loading, setLoading }
}
