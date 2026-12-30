<script setup lang="ts">
import { shallowRef, useTemplateRef, watch } from 'vue'
import { useGalleryPreferences, type GalleryNotice } from '../../data/galleryPreferences'
const emit = defineEmits<{ notify: [message: GalleryNotice] }>()
const { theme, t } = useGalleryPreferences()
const root = useTemplateRef<HTMLElement>('root')
const surfaces = [
  { name: 'Canvas', token: 'color-bg-canvas' },
  { name: 'Surface', token: 'color-bg-surface' },
  { name: 'Raised', token: 'color-bg-surface-raised' },
  { name: 'Control', token: 'color-bg-control' },
  { name: 'Border', token: 'color-border-control' },
  { name: 'Text', token: 'color-text-primary' },
]
const palette = [
  { name: 'White', token: 'color-palette-white' },
  { name: 'Blue', token: 'color-palette-blue' },
  { name: 'Accent', token: 'color-accent-default' },
  { name: 'Green', token: 'color-palette-green' },
  { name: 'Yellow', token: 'color-palette-yellow' },
  { name: 'Red', token: 'color-palette-red' },
]
const tokenValues = shallowRef<Record<string, string>>({})
watch([root, theme], ([element]) => {
  if (!element) return
  const style = getComputedStyle(element)
  tokenValues.value = Object.fromEntries([...surfaces, ...palette].map(({ token }) => {
    const value = style.getPropertyValue(`--palm-${token}`).trim().toUpperCase()
    const hex = value.replace(/^#([0-9A-F]{3,4})$/, (_, digits: string) =>
      `#${Array.from(digits, digit => digit.repeat(2)).join('')}`)
    return [token, hex]
  }))
}, { flush: 'post' })
async function copy(token: string) {
  try { await navigator.clipboard.writeText(`var(--palm-${token})`); emit('notify', 'CSS-переменная скопирована') }
  catch { emit('notify', { error: 'Не удалось скопировать. Имя переменной указано под цветом.' }) }
}
</script>

<template>
  <div ref="root" class="demo-stack">
    <div v-for="group in [{ title: 'Поверхности', colors: surfaces }, { title: 'Палитра и акценты', colors: palette }]" :key="group.title"><h3 class="demo-label">{{ t(group.title) }}</h3><div class="swatch-grid"><button v-for="color in group.colors" :key="color.token" type="button" class="swatch" :aria-label="`${t('Скопировать')} --palm-${color.token}`" @click="copy(color.token)"><span class="swatch-color" :style="{ background: `var(--palm-${color.token})` }"></span><strong>{{ color.name }}</strong><code>{{ tokenValues[color.token] }}</code><span class="swatch-token">--palm-{{ color.token }}</span></button></div></div>
  </div>
</template>
