import { inject, onMounted, provide, readonly, shallowRef, watch, type InjectionKey } from 'vue'
import { english } from './galleryMessages.en'

export const galleryLanguages = { ru: 'Русский', en: 'English' } as const
export const galleryThemes = {
  midnight: 'Midnight',
  graphite: 'Graphite',
  ember: 'Ember',
  slate: 'Slate',
  carbon: 'Carbon',
  smoke: 'Smoke',
  porcelain: 'Porcelain',
  paper: 'Paper',
} as const
export type GalleryNotice = string | { error: string }
export type GalleryLanguage = keyof typeof galleryLanguages
export type GalleryTheme = keyof typeof galleryThemes

export function isGalleryTheme(value: unknown): value is GalleryTheme {
  return typeof value === 'string' && Object.hasOwn(galleryThemes, value)
}

const storageKey = 'palmui.gallery-preferences'
const defaults = { language: 'ru', theme: 'midnight' } as const
const preferencesKey: InjectionKey<ReturnType<typeof createPreferences>> = Symbol('gallery preferences')

export function translateGalleryMessage(language: GalleryLanguage, message: string) {
  return language === 'en' && Object.hasOwn(english, message) ? english[message] : message
}

function createPreferences() {
  const language = shallowRef<GalleryLanguage>(defaults.language)
  const theme = shallowRef<GalleryTheme>(defaults.theme)
  const t = (message: string) => translateGalleryMessage(language.value, message)
  return { language, theme, t }
}

export function provideGalleryPreferences() {
  const preferences = createPreferences()
  const { language, theme } = preferences
  provide(preferencesKey, preferences)

  onMounted(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(storageKey) ?? '{}') as Record<string, unknown> | null
      if (typeof saved?.language === 'string' && Object.hasOwn(galleryLanguages, saved.language)) language.value = saved.language as GalleryLanguage
      if (isGalleryTheme(saved?.theme)) theme.value = saved.theme
    } catch {
      // Preferences still work when storage is unavailable.
    }
    watch([language, theme], ([nextLanguage, nextTheme]) => {
      document.documentElement.lang = nextLanguage
      document.documentElement.dataset.palmTheme = nextTheme
      try { window.localStorage.setItem(storageKey, JSON.stringify({ language: nextLanguage, theme: nextTheme })) }
      catch { /* Keep the preference in memory. */ }
    }, { immediate: true, flush: 'sync' })
  })

  return { ...preferences, language: readonly(language), theme: readonly(theme) }
}

export function useGalleryPreferences() {
  return inject(preferencesKey, createPreferences, true)
}
