<script setup lang="ts">
import { computed } from 'vue'
import { IconForms, IconSquare, IconLayoutGrid, IconBook, IconBrandGithub, IconNews, IconPalette, IconTypography } from '@tabler/icons-vue'
import NavMenu from '../ui/nav-menu/NavMenu.vue'
import Button from '../ui/Button.vue'
import type { NavMenuLink } from '../ui'
import { navMenuExample, navMenuLabels } from './navMenuExample'
import { usePreviewValues } from './usePreviewValues'
import type { PlaygroundValues, PropValue } from './types'
import { useGalleryPreferences } from '../../data/galleryPreferences'
const { t } = useGalleryPreferences()
const menuLabels = computed(() => navMenuLabels(t))
const props = defineProps<{ values: PlaygroundValues }>()
const emit = defineEmits<{ update: [key: string, value: PropValue]; notify: [message: string]; navigate: [id: string] }>()
const { text, flag, number, choice } = usePreviewValues(() => props.values, (key,value)=>emit('update',key,value))
const selected = computed({get:()=>text('value') || null,set:(value:string|null)=>emit('update','value',value??'')})
const mobile = computed({get:()=>flag('defaultMobileOpen'),set:(value:boolean)=>emit('update','defaultMobileOpen',value)})
const items = computed(() => navMenuExample(
  text('layout'),
  text('listStyle'),
  {
    inputs: IconForms, buttons: IconSquare, navigation: IconLayoutGrid, colors: IconPalette,
    typography: IconTypography, news: IconNews, github: IconBrandGithub, docs: IconBook,
  },
  t,
))
function select(item: NavMenuLink, event: MouseEvent) {
  if (!item.href?.startsWith('#') || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  emit('navigate', item.href.slice(1))
}
</script>
<template>
  <div class="nav-preview"><NavMenu v-bind="menuLabels" v-model="selected" v-model:mobile-open="mobile" :items="items" :label="text('label')" :indicator="choice('indicator',['pill','underline','underline-reveal','none'],'pill')" :underline-origin="choice('underlineOrigin',['left','center','right'],'center')" :viewport="flag('viewport')" :size="choice('size',['sm','md'],'md')" :align="choice('align',['start','center','end'],'start')" :mobile-breakpoint="number('mobileBreakpoint') ?? 600" :delay-duration="number('delayDuration')" :skip-delay-duration="number('skipDelayDuration')" :modal="flag('modal')" :current-path="text('currentPath')" @select="select"><template #brand><a href="#home" @click.prevent="emit('notify','Palm UI')">{{ text('brand') }}</a></template><template v-if="flag('showActions')" #actions><Button size="sm" variant="secondary" @click="emit('notify','Действие меню')">{{ text('action') }}</Button></template></NavMenu>
  <div class="nav-preview__body"><h2>{{ t('Компоненты для Vue') }}</h2><p>{{ t('Поля, навигация и диалоги с общими токенами Palm UI.') }}</p></div></div>
</template>
