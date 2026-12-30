<script setup lang="ts">
import { IconArrowRight } from '@tabler/icons-vue'
import { computed, onMounted } from 'vue'
const componentDocs = Object.keys(import.meta.glob('../../../docs/components/*.md', { query: '?raw', import: 'default' })).map(path => path.split('/').pop()!).sort()
import { firstComponentId } from '../../data/catalog'
import { galleryThemes, useGalleryPreferences, type GalleryNotice } from '../../data/galleryPreferences'
import PlaygroundCode from '../playground/PlaygroundCode.vue'

const emit = defineEmits<{ notify: [message: GalleryNotice] }>()
const { t } = useGalleryPreferences()
// The first deep link can precede resolution of the lazy page. Subsequent
// section navigation remains handled by the app's hash router.
onMounted(() => {
  const section = location.hash.slice(1)
  if (section.startsWith('docs-')) document.getElementById(section)?.scrollIntoView({ block: 'start', behavior: 'instant' })
})
const sections = [
  { id: 'docs-start', title: 'Быстрый старт' },
  { id: 'docs-components', title: 'Компоненты' },
  { id: 'docs-theme', title: 'Темы и токены' },
  { id: 'docs-playground', title: 'Работа с песочницей' },
  { id: 'docs-api', title: 'API компонентов' },
]
const example = computed(() => [
  '<script setup lang="ts">',
  "import { ref } from 'vue'",
  "import { Button } from '@palmui/vue-primitives'",
  "import { Field, Input } from '@palmui/vue-forms'",
  '',
  "const name = ref('')",
  '</' + 'script>',
  '',
  '<template>',
  `  <Field v-slot="{ id, describedBy }" label="${t('Имя')}" hint="${t('Имя в профиле')}">`,
  '    <Input :id="id" v-model="name" :aria-describedby="describedBy" />',
  '  </Field>',
  `  <Button :disabled="!name.trim()">${t('Продолжить')}</Button>`,
  '</template>',
].join('\n'))
</script>

<template>
  <div class="site-page docs-page">
    <header class="docs-intro">
      <h1>{{ t('Документация') }}</h1>
      <p>{{ t('Запустите Palm UI, подключите компоненты и настройте тему проекта.') }}</p>
    </header>

    <div class="docs-layout">
      <nav class="docs-contents" :aria-label="t('На этой странице')">
        <h2>{{ t('На этой странице') }}</h2>
        <a v-for="section in sections" :key="section.id" :href="`#${section.id}`">{{ t(section.title) }}</a>
      </nav>

      <article class="docs-article">
        <section id="docs-start">
          <h2>{{ t('Быстрый старт') }}</h2>
          <p>{{ t('Нужен Node.js 20.19+ или 22.12+ в поддерживаемой ветке. В рабочей копии перейдите в каталог Vue-проекта с') }} <code>package.json</code> {{ t('и выполните команды.') }}</p>
          <pre class="docs-command"><code>npm run bootstrap
npm run dev</code></pre>
          <p>{{ t('Vite выведет адрес локального сайта в терминале.') }} <code>npm run build</code> {{ t('собирает токены, проверяет типы и создаёт production-сборку.') }} <code>npm test</code> {{ t('запускает тесты токенов и браузерные сценарии.') }}</p>
        </section>

        <section id="docs-components">
          <h2>{{ t('Компоненты') }}</h2>
          <p>{{ t('Импортируйте компоненты из') }} <code>@/components/ui</code>. {{ t('В примере') }} <code>Field</code> {{ t('связывает метку и подсказку с') }} <code>Input</code>, {{ t('а') }} <code>v-model</code> {{ t('хранит значение в родительском компоненте.') }}</p>
          <PlaygroundCode :source="example" @notify="emit('notify', $event)" />
          <a :href="`#${firstComponentId}`" class="site-text-link">{{ t('Открыть демонстрацию') }} <IconArrowRight :size="18" aria-hidden="true" /></a>
          <p>{{ t('Для коротких подсказок используйте') }} <code>Tooltip</code> {{ t('вокруг элемента с клавиатурным фокусом или') }} <code>v-tooltip</code> {{ t('прямо на элементе.') }} <a href="#tooltip">{{ t('Примеры обоих способов') }}</a>.</p>
        </section>

        <section id="docs-theme">
          <h2>{{ t('Темы и токены') }}</h2>
          <p>{{ t('Точка входа') }} <code>src/main.ts</code> {{ t('подключает сгенерированные токены и стили компонентов. В приложении тема задаётся на контейнере через') }} <code>data-palm-theme</code>.</p>
          <dl>
            <dt><code>data-palm-theme</code></dt>
            <dd><template v-for="(name, index) in Object.keys(galleryThemes)" :key="name">{{ index ? ', ' : '' }}<code>{{ name }}</code></template></dd>
            <dt><code>data-palm-radius</code></dt><dd><code>soft</code>, <code>sharp</code>, <code>smooth</code> {{ t('или') }} <code>rounded</code></dd>
            <dt><code>data-palm-density</code></dt><dd><code>comfortable</code> {{ t('или') }} <code>compact</code></dd>
          </dl>
          <p>{{ t('Чтобы изменить системные значения, обновите исходные JSON-токены и запустите') }} <code>npm run bootstrap</code>.</p>
          <a href="#colors" class="site-text-link">{{ t('Посмотреть палитру') }} <IconArrowRight :size="18" aria-hidden="true" /></a>
        </section>

        <section id="docs-playground">
          <h2>{{ t('Работа с песочницей') }}</h2>
          <ol>
            <li>{{ t('Откройте «Компоненты» в верхнем меню и выберите нужный пункт в сайдбаре.') }}</li>
            <li>{{ t('Во вкладке «Песочница» измените параметры и проверьте пример на фоне страницы или карточки.') }}</li>
            <li>{{ t('Во вкладке «Документация» посмотрите назначение параметров. Во вкладке «Код» скопируйте Vue-пример кнопкой справа в блоке.') }}</li>
          </ol>
          <a href="#buttons" class="site-text-link">{{ t('Открыть песочницу кнопок') }} <IconArrowRight :size="18" aria-hidden="true" /></a>
        </section>
        <section id="docs-api">
          <h2>{{ t('API компонентов') }}</h2>
          <p>Пакеты <code>@palmui/tokens</code>, <code>@palmui/styles</code>, <code>@palmui/modal</code>, <code>@palmui/vue-modal</code> и <code>@palmui/vue-primitives</code> подключаются из независимых репозиториев. Avatar, AvatarGroup, Badge, Progress, Spinner, Button, IconButton, Breadcrumb, Checkbox, Radio и Switch используют @palmui/vue-primitives; Field, Input, InputGroup, NumberInput и CurrencyInput поставляются из @palmui/vue-forms; Popover, DropdownMenu и Tooltip — из @palmui/vue-popover; Select — из @palmui/vue-select. SearchInput, EmailInput, PhoneInput, OtpInput и PasswordInput также входят в @palmui/vue-forms. Tabs, NavMenu, Pagination и TreeView — из @palmui/vue-navigation; Accordion и Collapsible — из @palmui/vue-disclosure; ChoiceChips, RatingPicker, TonePicker и CategoryPicker — из @palmui/vue-choice; Slider — из @palmui/vue-slider. ProfileCard, DatePicker, TimePicker, PeriodPicker, AppointmentBooking, TimeSlotPicker, ColorPicker и Carousel используют соответствующие независимые пакеты и Vue-адаптеры. Галерея хранит примеры и документацию, а не копии этих компонентов. Остальные неперенесённые компоненты временно используют исходные реализации галереи.</p>
          <p><a href="https://github.com/palmui/vue/tree/main/packages/modal">Vue Modal API</a> · <a href="https://github.com/palmui/modal">Vanilla Modal API</a> · <a href="?renderer=vanilla#overlays">Vanilla JS Modal</a> · <a href="https://github.com/palmui/vue/tree/main/packages/primitives">Vue Primitives API</a> · <a href="https://github.com/palmui/vue/tree/main/packages/forms">Vue Forms API</a> · <a href="https://github.com/palmui/vue/tree/main/packages/popover">Vue Popover API</a> · <a href="https://github.com/palmui/vue/tree/main/packages/select">Vue Select API</a> · <a href="https://github.com/palmui/vue/tree/main/packages/navigation">Vue Navigation API</a> · <a href="https://github.com/palmui/navigation">Navigation Core API</a> · <a href="https://github.com/palmui/vue/tree/main/packages/disclosure">Vue Disclosure API</a> · <a href="https://github.com/palmui/disclosure">Disclosure Core API</a> · <a href="https://github.com/palmui/vue/tree/main/packages/choice">Vue Choice API</a> · <a href="https://github.com/palmui/choice">Choice Core API</a> · <a href="https://github.com/palmui/vue/tree/main/packages/slider">Vue Slider API</a> · <a href="https://github.com/palmui/slider">Slider Core API</a></p>
          <p><a href="#mention-input" translate="no">MentionInput</a> — <code>@palmui/forms/mention</code> · <a href="#audio-player" translate="no">AudioPlayer</a> — <code>@palmui/media/audio</code> · <a href="#notifications" translate="no">ToastNotifications</a> — <code>@palmui/feedback/notifications</code></p>
          <ul><li v-for="name in componentDocs" :key="name"><a :href="'/docs/components/' + name" target="_blank" rel="noopener">{{ name.replace(/\.md$/, '') }}</a> · <a :href="'https://github.com/palmui/palmui.github.io/blob/main/docs/components/' + name" target="_blank" rel="noopener">GitHub</a></li></ul>
        </section>
      </article>
    </div>
  </div>
</template>
