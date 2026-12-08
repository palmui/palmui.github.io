<script setup lang="ts">
import { IconArrowRight, IconArrowUpRight } from '@tabler/icons-vue'
import { catalog, firstComponentId } from '../../data/catalog'
import { useGalleryPreferences } from '../../data/galleryPreferences'

defineProps<{ repository: string }>()
const { t } = useGalleryPreferences()
const packagesRepository = 'https://github.com/palmui'

const componentGroups = [
  { title: 'Новые компоненты', ids: ['mention-input', 'audio-player', 'notifications'], featured: true },
  { title: 'Поля и формы', ids: ['fields', 'phone-input', 'select'] },
  { title: 'Навигация', ids: ['tabs', 'top-menu', 'breadcrumb'] },
  { title: 'Диалоги и действия', ids: ['overlays', 'drawer', 'dropdown-menu'] },
  { title: 'Выбор и оценки', ids: ['choice-chips', 'slider', 'rating-picker'] },
].map(({ title, ids, featured }) => ({
  title,
  featured: featured === true,
  links: ids.map(id => catalog.find(item => item.id === id)).filter(item => item !== undefined),
}))

</script>

<template>
  <div class="site-page home-page">
    <section class="home-hero" aria-labelledby="home-title">
      <div class="home-intro">
        <h1 id="home-title">{{ t('Компоненты для живых интерфейсов') }}</h1>
        <p>{{ t('Независимые UI-компоненты для Vanilla JavaScript и Vue 3, общие стили и дизайн-токены. Настраивайте компоненты в песочнице, изучайте их API и копируйте примеры для своего проекта.') }}</p>
        <div class="home-actions">
          <a href="#docs" class="site-text-link">{{ t('Документация') }} <IconArrowRight :size="18" aria-hidden="true" /></a>
          <a :href="packagesRepository" class="site-text-link" target="_blank" rel="noreferrer">{{ t('Пакеты на GitHub') }} <IconArrowUpRight :size="16" aria-hidden="true" /></a>
        </div>
        <p class="home-catalog-size">{{ t('Позиций в каталоге') }}: {{ catalog.length }}</p>
      </div>

      <section class="home-discover" :aria-label="t('Подборка компонентов')">
        <div class="home-component-groups">
          <article v-for="group in componentGroups" :key="group.title" :class="{ 'home-component-group--featured': group.featured }">
            <h2>{{ t(group.title) }}</h2>
            <ul>
              <li v-for="link in group.links" :key="link.id">
                <a :href="`#${link.id}`" translate="no">{{ link.title }} <IconArrowUpRight :size="16" aria-hidden="true" /></a>
              </li>
            </ul>
          </article>
        </div>
        <a :href="`#${firstComponentId}`" class="site-text-link">{{ t('Все компоненты') }}</a>
      </section>
    </section>

    <footer class="home-footer">
      <p>{{ t('Vanilla JavaScript · Vue 3 · TypeScript') }}</p>
      <nav :aria-label="t('Ссылки в подвале')">
        <a :href="`#${firstComponentId}`">{{ t('Компоненты') }}</a>
        <a href="#docs">{{ t('Документация') }}</a>
        <a :href="repository" target="_blank" rel="noreferrer">GitHub <IconArrowUpRight :size="14" aria-hidden="true" /></a>
      </nav>
    </footer>
  </div>
</template>
