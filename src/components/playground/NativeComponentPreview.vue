<script setup lang="ts">
import { onMounted, onScopeDispose, useTemplateRef, watch, type WatchStopHandle } from 'vue'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import { nativeExample } from './nativeExample'
import type { NativeExample } from './nativeExampleFactory'
import type { PlaygroundValues, PropValue } from './types'
const props = defineProps<{ id: string; values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: string, value: PropValue]; notify: [message: string]; navigate: [id: string] }>()
const { t, language } = useGalleryPreferences()
const container = useTemplateRef<HTMLDivElement>('container')
let stop: WatchStopHandle | undefined, dispose: (() => void) | undefined
let current: NativeExample | undefined
const internal = new Map<string, string>()
function update(key: string, value: PropValue) {
  emit('update', key, value)
  // The inspector patches its reactive object synchronously. A user-driven
  // change updates the URL/code tab without remounting an active DOM gesture.
  internal.set(key, JSON.stringify(props.values[key]))
}
function snapshot(): PlaygroundValues {
  return Object.fromEntries(Object.entries(props.values).map(([key,value])=>[key,Array.isArray(value)?[...value]:value]))
}
onMounted(() => {
  stop = watch(() => ({id:props.id,locale:language.value,values:snapshot()}), (next,previous) => {
    const host=container.value
    if(!host)return
    const keys=new Set([...Object.keys(next.values),...Object.keys(previous?.values??{})])
    const changed=[...keys].filter(key=>JSON.stringify(next.values[key])!==JSON.stringify(previous?.values[key]))
    const sameDemo=previous?.id===next.id&&previous.locale===next.locale
    const fromBinding=Boolean(dispose&&sameDemo&&changed.every(key=>internal.get(key)===JSON.stringify(next.values[key])))
    internal.clear()
    if(fromBinding)return
    const structural = (next.id==='fields'&&changed.some(key=>['control','leading','trailing'].includes(key)))||(next.id==='input-group'&&changed.some(key=>['start','end'].includes(key)))
    if(!structural&&dispose&&previous?.id===next.id&&current?.update){current.update(next.values,t,next.locale);return}
    dispose?.();dispose=undefined;current=undefined;host.replaceChildren()
    const example=nativeExample(next.id,next.values,t,next.locale,update,message=>emit('notify',message),id=>emit('navigate',id))
    dispose=example.mount(host);current=example
  },{immediate:true,flush:'post'})
})
onScopeDispose(()=>{stop?.();dispose?.();dispose=undefined;current=undefined;internal.clear()})
</script>

<template>
  <div ref="container" data-renderer="vanilla" class="native-component-preview" />
</template>
