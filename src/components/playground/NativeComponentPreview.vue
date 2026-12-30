<script setup lang="ts">
import { onMounted, onScopeDispose, useTemplateRef, watch, type WatchStopHandle } from 'vue'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import { useNativeExampleFactory } from './useNativeExampleFactory'
import type { NativeExample } from './nativeExampleFactory'
import type { PlaygroundValues, PropValue } from './types'
const props = defineProps<{ id: string; values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: string, value: PropValue]; notify: [message: string]; navigate: [id: string] }>()
const { t, language } = useGalleryPreferences()
const container = useTemplateRef<HTMLDivElement>('container')
const { loaded, failed, retry } = useNativeExampleFactory(() => props.id)
let stop: WatchStopHandle | undefined, dispose: (() => void) | undefined
let current: NativeExample | undefined
const internal = new Map<string, string>()
function update(key: string, value: PropValue) {
  // Compare the emitted value with the next committed props, not a possibly
  // stale prop read immediately after emit. Preserve a live input/gesture.
  internal.set(key, JSON.stringify(value))
  emit('update', key, value)
}
function snapshot(): PlaygroundValues {
  return Object.fromEntries(Object.entries(props.values).map(([key,value])=>[key,Array.isArray(value)?[...value]:value]))
}
onMounted(() => {
  stop = watch(() => ({id:props.id,locale:language.value,values:snapshot(),loaded:loaded.value}), (next,previous) => {
    const host=container.value
    if(!host)return
    if(!next.loaded || next.loaded.id!==next.id) {
      dispose?.();dispose=undefined;current=undefined;internal.clear();host.replaceChildren()
      return
    }
    const keys=new Set([...Object.keys(next.values),...Object.keys(previous?.values??{})])
    const changed=[...keys].filter(key=>JSON.stringify(next.values[key])!==JSON.stringify(previous?.values[key]))
    const sameDemo=previous?.id===next.id&&previous.locale===next.locale&&previous.loaded===next.loaded
    const fromBinding=Boolean(dispose&&sameDemo&&changed.every(key=>internal.get(key)===JSON.stringify(next.values[key])))
    internal.clear()
    if(fromBinding)return
    const structural = (next.id==='fields'&&changed.some(key=>['control','leading','trailing'].includes(key)))
      || (next.id==='input-group'&&changed.some(key=>['start','end'].includes(key)))
      || (next.id==='category-picker'&&changed.includes('example'))
      || (next.id==='choice-chips'&&changed.includes('mode'))
    if(!structural&&dispose&&previous?.id===next.id&&previous.loaded===next.loaded&&current?.update){current.update(next.values,t,next.locale);return}
    dispose?.();dispose=undefined;current=undefined;host.replaceChildren()
    const example=next.loaded.factory(next.values,t,next.locale,update,message=>emit('notify',message),id=>emit('navigate',id))
    dispose=example.mount(host);current=example
  },{immediate:true,flush:'post'})
})
onScopeDispose(()=>{stop?.();dispose?.();dispose=undefined;current=undefined;internal.clear()})
</script>

<template>
  <div class="native-load-error" v-if="failed" role="alert">{{ t('Не удалось загрузить компонент') }} <button type="button" class="palm-ui-button palm-ui-button--secondary" @click="retry">{{ t('Повторить загрузку') }}</button></div>
  <div ref="container" data-renderer="vanilla" class="native-component-preview" :aria-busy="!loaded && !failed || undefined" />
</template>
