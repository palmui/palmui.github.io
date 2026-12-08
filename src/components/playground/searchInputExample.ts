import { catalog } from '../../data/catalog'

export const searchScopes = {
  catalog: [
    { value: 'fields', label: 'Поля' },
    { value: 'navigation', label: 'Навигация' },
    { value: 'other', label: 'Другие' },
  ],
  cards: [
    { value: 'video', label: 'Видео' },
    { value: 'articles', label: 'Статьи' },
    { value: 'people', label: 'Пользователи' },
  ],
} as const

export interface SearchExampleResult {
  id: string
  title: string
  keywords: string
  scope: string
  href?: string
  description?: string
  thumbnail?: string
  duration?: number
  initials?: string
}

const fieldIds = new Set(['fields', 'input-group', 'search-input', 'numbers', 'currency', 'phone-input', 'country-select', 'time-zone-select', 'email-input', 'password-input', 'otp-input', 'select', 'date-picker', 'time-picker', 'period-picker', 'color-picker', 'category-picker', 'time-slot-picker', 'appointment-booking'])
const navigationIds = new Set(['breadcrumb', 'tabs', 'top-menu', 'dropdown-menu'])

export const searchCatalog: readonly SearchExampleResult[] = catalog.map(({ id, title, keywords }) => ({
  id, title, keywords, href: `#${id}`,
  scope: fieldIds.has(id) ? 'fields' : navigationIds.has(id) ? 'navigation' : 'other',
}))

export const searchCards: readonly SearchExampleResult[] = [
  {
    id: 'spring', scope: 'video', title: 'Spring', description: 'Blender Studio', duration: 464, keywords: 'видео video анимация 7:44',
    href: '?value=spring#video-playlist', thumbnail: 'https://i.ytimg.com/vi/WhWc3b3KhnY/mqdefault.jpg',
  },
  {
    id: 'sintel', scope: 'video', title: 'Sintel', description: 'Blender Studio', duration: 888, keywords: 'видео video анимация 14:48',
    href: '?value=sintel#video-playlist', thumbnail: 'https://i.ytimg.com/vi/eRsGyueVLvQ/mqdefault.jpg',
  },
  {
    id: 'forms', scope: 'articles', title: 'Поля и формы', description: 'Метки, подсказки и ошибки', keywords: 'статья article input',
    href: '#fields',
  },
  {
    id: 'select-guide', scope: 'articles', title: 'Списки выбора', description: 'Поиск и множественный выбор', keywords: 'статья article select',
    href: '#select',
  },
  {
    id: 'anna', scope: 'people', title: 'Анна Волкова', description: 'Дизайнер интерфейсов', keywords: 'пользователь user designer',
    initials: 'АВ',
  },
  {
    id: 'mikhail', scope: 'people', title: 'Михаил Орлов', description: 'Разработчик Vue', keywords: 'пользователь user developer',
    initials: 'МО',
  },
]
