import { shallowRef, watch } from 'vue'
import { loadNativeExample, type NativeExampleFactory } from './nativeExample'

/** Invalidate pending loads synchronously on navigation, renderer changes and unmount. */
export function useNativeExampleFactory(id: () => string | undefined) {
  const loaded = shallowRef<{ id: string; factory: NativeExampleFactory }>()
  const failed = shallowRef(false)
  const revision = shallowRef(0)
  watch([id, revision], ([next], _, onCleanup) => {
    let cancelled = false
    onCleanup(() => { cancelled = true })
    loaded.value = undefined
    failed.value = false
    if (!next) return
    void loadNativeExample(next).then(factory => {
      if (!cancelled) loaded.value = {id: next, factory}
    }, () => {
      if (!cancelled) failed.value = true
    })
  }, {immediate:true, flush:'sync'})
  return {loaded, failed, retry: () => { revision.value++ }}
}
