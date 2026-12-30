<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { IconBrandGithub, IconLayoutSidebar, IconLayoutSidebarLeftCollapse } from '@tabler/icons-vue'
import { catalog, catalogGroups, firstComponentId } from './data/catalog'
import { canRestoreFocus } from '@palmui/core'
import { componentHref, resolvePlaygroundRoute } from './data/playgroundRoutes'
import { provideGalleryPreferences, type GalleryNotice } from './data/galleryPreferences'
import ModalProvider from './components/ui/ModalProvider.vue'
import NavMenu from './components/ui/nav-menu/NavMenu.vue'
import type { NavMenuItem, NavMenuLink } from './components/ui'
import GalleryToast from './components/gallery/GalleryToast.vue'
import GalleryPreferencesMenu from './components/gallery/GalleryPreferencesMenu.vue'
import GalleryWordmark from './components/gallery/GalleryWordmark.vue'
import LandingPage from './components/gallery/LandingPage.vue'
import type { PreviewEnvironment } from './components/playground/types'
const DocumentationPage = defineAsyncComponent(() => import('./components/gallery/DocumentationPage.vue'))
const ComponentPlayground = defineAsyncComponent(() => import('./components/playground/ComponentPlayground.vue'))
const { theme, t } = provideGalleryPreferences()
const mobileOpen = shallowRef(false), active = shallowRef('home'), toast = shallowRef<GalleryNotice>('')
const environment = ref<PreviewEnvironment>({ viewport: 'desktop', density: 'comfortable', radius: 'soft', surface: 'page' })
const main = useTemplateRef<HTMLElement>('main')
const sidebar = useTemplateRef<HTMLElement>('sidebar')
const sidebarScroll = useTemplateRef<HTMLElement>('sidebarScroll')
const sidebarToggle = useTemplateRef<HTMLButtonElement>('sidebarToggle')
const sidebarCollapsed = shallowRef(false)
const isMobileLayout = shallowRef(false)
const sidebarInactive = computed(() => isMobileLayout.value ? !mobileOpen.value : sidebarCollapsed.value)
const sidebarToggleLabel = computed(() => {
  if (isMobileLayout.value) return t(sidebarInactive.value ? 'Открыть навигацию' : 'Закрыть навигацию')
  return t(sidebarInactive.value ? 'Развернуть сайдбар' : 'Свернуть сайдбар')
})
const repository = 'https://github.com/palmui/palmui.github.io'
const componentsHref = `#${firstComponentId}`
const topMenuItems = computed<readonly NavMenuItem[]>(() => [
  { value: firstComponentId, label: t('Компоненты'), href: componentsHref },
  { value: 'docs', label: t('Документация'), href: '#docs' },
])
const selectedIndex = computed(() => catalog.findIndex(item => item.id === active.value))
const selected = computed(() => catalog[selectedIndex.value])
const hasComponentPreview = computed(() => Boolean(selected.value))
const currentTopPath = computed(() => hasComponentPreview.value ? componentsHref : `#${active.value}`)

function currentSidebarLink() {
  return sidebar.value?.querySelector<HTMLAnchorElement>('[aria-current="location"]')
}

function revealCurrentSidebarLink() {
  const link = currentSidebarLink()
  const list = sidebarScroll.value
  if (!link || !list || !list.clientHeight) return
  const row = link.getBoundingClientRect()
  const bounds = list.getBoundingClientRect()
  if (row.top < bounds.top) list.scrollTop += row.top - bounds.top
  else if (row.bottom > bounds.bottom) list.scrollTop += row.bottom - bounds.bottom
}

watch([active, sidebarInactive, hasComponentPreview], () => {
  if (!hasComponentPreview.value) closeNavigation()
  else if (!sidebarInactive.value) revealCurrentSidebarLink()
}, { flush: 'post' })

function closeNavigation(restoreFocus = false) {
  mobileOpen.value = false
  if (restoreFocus) void nextTick(() => sidebarToggle.value?.focus())
}

async function toggleNavigation() {
  if (!isMobileLayout.value) {
    sidebarCollapsed.value = !sidebarCollapsed.value
    return
  }
  if (mobileOpen.value) return closeNavigation(true)
  mobileOpen.value = true
  await nextTick()
  const current = currentSidebarLink()
  const target = current?.getClientRects().length ? current : sidebar.value?.querySelector('a')
  target?.focus({ preventScroll: true })
}

function onSidebarFocusOut(event: FocusEvent) {
  const target = event.relatedTarget
  if (mobileOpen.value && target instanceof Node && target !== sidebarToggle.value && !sidebar.value?.contains(target)) {
    closeNavigation()
  }
}

function notify(message: GalleryNotice) {
  toast.value = typeof message === 'string' ? t(message) : { error: t(message.error) }
}
function navigate(id: string) {
  mobileOpen.value = false
  if (hasComponentPreview.value && active.value === id) return
  const url = new URL(window.location.href); url.search = ''; url.hash = id
  if (url.href !== window.location.href) window.history.pushState(null, '', url)
  active.value = id
  window.scrollTo({ top: 0, behavior: 'instant' })
}
function follow(event: MouseEvent, id: string) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  const origin = event.currentTarget
  const fromMobileSidebar = mobileOpen.value
  const fromPreview = origin instanceof HTMLElement && origin === document.activeElement && main.value?.contains(origin)
  navigate(id)
  if (fromMobileSidebar) main.value?.focus({ preventScroll: true })
  else if (fromPreview) void nextTick(() => {
    if (active.value === id && !origin.isConnected && main.value && canRestoreFocus(main.value)) {
      main.value.focus({ preventScroll: true })
    }
  })
}
function followTopMenu(item: NavMenuLink, event: MouseEvent) {
  follow(event, item.value)
}
function syncLocation() {
  const url = new URL(window.location.href)
  if (url.hash === '#overview') {
    url.hash = componentsHref
    url.search = ''
  }
  resolvePlaygroundRoute(url)
  if (url.href !== window.location.href) window.history.replaceState(null, '', url)
  const id = url.hash.slice(1)
  const docsSection = id.startsWith('docs-')
  const previous = active.value
  if (docsSection || id === 'docs') active.value = 'docs'
  else if (catalog.some(item => item.id === id)) active.value = id
  else active.value = 'home'
  mobileOpen.value = false
  if (docsSection) {
    void nextTick(() => document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' }))
  } else if (previous !== active.value) {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
}
function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && !event.defaultPrevented && mobileOpen.value) closeNavigation(true)
}
let mobileLayout: MediaQueryList | undefined
function onLayoutChange(event: MediaQueryListEvent) {
  const hadSidebarFocus = sidebar.value?.contains(document.activeElement)
  isMobileLayout.value = event.matches
  closeNavigation()
  if (hadSidebarFocus && sidebarInactive.value) sidebarToggle.value?.focus({ preventScroll: true })
}
onMounted(() => {
  syncLocation()
  mobileLayout = window.matchMedia('(max-width: 900px)')
  isMobileLayout.value = mobileLayout.matches
  mobileLayout.addEventListener('change', onLayoutChange)
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('popstate', syncLocation)
  window.addEventListener('hashchange', syncLocation)
})
onBeforeUnmount(() => {
  mobileLayout?.removeEventListener('change', onLayoutChange)
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('popstate', syncLocation)
  window.removeEventListener('hashchange', syncLocation)
})
</script>

<template>
  <div class="gallery-root" :data-palm-theme="theme" data-palm-density="comfortable" data-palm-radius="soft" :data-component-page="hasComponentPreview || undefined" :data-home-page="active === 'home' || undefined" :data-sidebar-collapsed="sidebarCollapsed || undefined">
    <ModalProvider>
    <a class="skip-link" href="#main" @click.prevent="main?.focus()">{{ t('Перейти к компонентам') }}</a>
    <div class="gallery-shell">
    <header class="gallery-header">
      <div class="header-inner">
        <NavMenu
          class="header-links"
          data-palm-radius="rounded"
          :label="t('Навигация по сайту')"
          :items="topMenuItems"
          :mobile-breakpoint="0"
          :delay-duration="0"
          :current-path="currentTopPath"
          indicator="pill"
          size="sm"
          @select="followTopMenu"
        >
          <template v-if="!hasComponentPreview" #brand>
            <a href="#home" class="wordmark" :aria-label="t('Palm UI — главная')" :aria-current="active === 'home' ? 'page' : undefined" @click="follow($event, 'home')"><GalleryWordmark /></a>
          </template>
          <template #actions>
            <GalleryPreferencesMenu />
            <a class="header-repository" :href="repository" target="_blank" rel="noreferrer" :aria-label="t('Репозиторий на GitHub')">
              <IconBrandGithub :size="19" aria-hidden="true" /><span>GitHub</span>
            </a>
          </template>
        </NavMenu>
      </div>
    </header>
      <div v-if="hasComponentPreview" class="sidebar-backdrop" :class="{ 'is-open': mobileOpen }" aria-hidden="true" @click="closeNavigation(true)" />
      <aside v-if="hasComponentPreview" id="gallery-navigation" ref="sidebar" class="gallery-sidebar" :class="{ 'is-open': mobileOpen }" :inert="sidebarInactive" @focusout="onSidebarFocusOut">
        <div class="brand-area">
          <a href="#home" class="wordmark" :aria-label="t('Palm UI — главная')" @click="follow($event, 'home')"><GalleryWordmark /></a>
        </div>
        <div ref="sidebarScroll" class="sidebar-scroll">
          <nav :aria-label="t('Разделы компонентов')">
            <div v-for="(group, index) in catalogGroups" :key="group.title" class="nav-group">
              <h2 v-if="index > 0" class="nav-caption">{{ t(group.title) }}</h2>
              <ul class="nav-list">
                <li v-for="item in group.items" :key="item.id">
                  <a :href="active === item.id ? `#${item.id}` : componentHref(item.id)" class="sidebar-link" :aria-current="active === item.id ? 'location' : undefined" @click="follow($event, item.id)">{{ item.title }}</a>
                </li>
              </ul>
            </div>
          </nav>
        </div>
      </aside>
      <main id="main" ref="main" class="playground-main" tabindex="-1">
        <LandingPage v-if="active === 'home'" :repository="repository" />
        <DocumentationPage v-else-if="active === 'docs'" @notify="notify" />
        <ComponentPlayground v-else-if="selected" :key="selected.id" v-model:environment="environment" :item="selected" :previous="catalog[selectedIndex - 1]" :next="catalog[selectedIndex + 1]" @navigate="navigate" @follow="follow" @notify="notify">
          <template #sidebar-toggle>
            <button
              ref="sidebarToggle"
              type="button"
              class="sidebar-toggle"
              :aria-label="sidebarToggleLabel"
              :title="sidebarToggleLabel"
              :aria-expanded="!sidebarInactive"
              aria-controls="gallery-navigation"
              @click="toggleNavigation"
            >
              <IconLayoutSidebar v-if="sidebarInactive" :size="18" aria-hidden="true" />
              <IconLayoutSidebarLeftCollapse v-else :size="18" aria-hidden="true" />
            </button>
          </template>
        </ComponentPlayground>
      </main>
    </div>
    <GalleryToast v-model="toast" />
    </ModalProvider>
  </div>
</template>
