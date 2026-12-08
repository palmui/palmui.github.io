<script setup lang="ts">
import { IconArrowUpRight, IconCopy } from '@tabler/icons-vue'
import { catalog, firstComponentId } from '../../data/catalog'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import IconButton from '../ui/IconButton.vue'

defineProps<{ repository: string }>()
const emit = defineEmits<{ notify: [message: string] }>()
const { t } = useGalleryPreferences()
const installCommand = 'git clone https://github.com/palmui/palmui.github.io.git'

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

async function copyInstallCommand() {
  try {
    await navigator.clipboard.writeText(installCommand)
    emit('notify', t('Команда установки скопирована'))
  } catch {
    emit('notify', t('Не удалось скопировать. Выделите команду и скопируйте её вручную.'))
  }
}
</script>

<template>
  <div class="site-page home-page">
    <section class="home-hero" aria-labelledby="home-title">
      <div class="home-intro">
        <h1 id="home-title">{{ t('Компоненты Vue для живых интерфейсов') }}</h1>
        <p>{{ t('Поля ввода, навигация и диалоги для Vue 3 и TypeScript. Настройте компонент в песочнице и перенесите готовый пример в свой проект.') }}</p>
        <div class="home-install">
          <code>{{ installCommand }}</code>
          <IconButton size="sm" :label="t('Скопировать команду установки')" :title="t('Скопировать команду установки')" @click="copyInstallCommand">
            <IconCopy :size="16" />
          </IconButton>
        </div>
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
      <p>{{ t('Vue 3 и TypeScript') }}</p>
      <nav :aria-label="t('Ссылки в подвале')">
        <a :href="`#${firstComponentId}`">{{ t('Компоненты') }}</a>
        <a href="#docs">{{ t('Документация') }}</a>
        <a :href="repository" target="_blank" rel="noreferrer">GitHub <IconArrowUpRight :size="14" aria-hidden="true" /></a>
      </nav>
    </footer>
  </div>
</template>
