<script setup lang="ts">
import { onMounted, onScopeDispose, useTemplateRef, watch, type WatchStopHandle } from 'vue'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import { nativeExample } from './nativeExample'
import type { PlaygroundValues, PropValue } from './types'
const props = defineProps<{ id: string; values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: string, value: PropValue] }>()
const { t, language } = useGalleryPreferences()
const container = useTemplateRef<HTMLDivElement>('container')
let stop: WatchStopHandle | undefined, dispose: (() => void) | undefined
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
    dispose?.();dispose=undefined;host.replaceChildren()
    const example=nativeExample(next.id,next.values,t,next.locale,update)
    dispose=example.mount(host)
  },{immediate:true,flush:'post'})
})
onScopeDispose(()=>{stop?.();dispose?.();dispose=undefined;internal.clear()})
</script>

<template>
  <div ref="container" data-renderer="vanilla" class="native-component-preview" />
</template>
