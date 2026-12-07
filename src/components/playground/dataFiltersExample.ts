import type { DataFiltersLabels, FilterExpression, FilterField, FilterOperator } from '@palmui/vue-filters'
import { defaultFilterLabels, defaultFilterOperatorLabels } from '@palmui/filters'

export const filterExampleFields = (t: (text: string) => string) => [
  { id: 'title', label: t('Заголовок'), type: 'text' },
  { id: 'status', label: t('Статус'), type: 'select', options: [
    { label: t('Опубликовано'), value: 'published', tone: 'green' }, { label: t('Черновик'), value: 'draft', tone: 'yellow' },
  ] },
  { id: 'tags', label: t('Темы'), type: 'multi-select', options: [
    { label: 'Vue', value: 'vue' }, { label: t('Дизайн'), value: 'design' }, { label: t('Доступность'), value: 'a11y' },
  ] },
  { id: 'views', label: t('Просмотры'), type: 'number' },
  { id: 'date', label: t('Дата публикации'), type: 'date' },
  { id: 'budget', label: t('Бюджет'), type: 'currency', currency: 'USD' },
  { id: 'featured', label: t('В подборке'), type: 'boolean' },
] satisfies FilterField[]

export const initialFilter: FilterExpression = { combinator: 'and', rules: [
  { kind: 'rule', id: 'published', field: 'status', operator: 'eq', value: 'published' },
  { kind: 'rule', id: 'views', field: 'views', operator: 'gte', value: 100 },
] }
export const filterExampleRows = (t: (text: string) => string): Record<string, string | number | boolean | string[]>[] => [
  { title: t('Компоненты Vue'), status: 'published', tags: ['vue', 'a11y'], views: 1280, date: '2026-11-12', budget: 320, featured: true },
  { title: t('Типографика интерфейсов'), status: 'published', tags: ['design'], views: 740, date: '2026-11-10', budget: 180, featured: true },
  { title: t('Клавиатурная навигация'), status: 'published', tags: ['a11y'], views: 530, date: '2026-11-08', budget: 240, featured: false },
  { title: 'CSS Grid', status: 'published', tags: ['design'], views: 84, date: '2026-11-06', budget: 0, featured: false },
  { title: t('Анимации в Vue'), status: 'draft', tags: ['vue', 'design'], views: 0, date: '2026-11-05', budget: 120, featured: false },
  { title: t('Цветовая палитра'), status: 'draft', tags: ['design'], views: 0, date: '2026-11-03', budget: 85, featured: true },
]

export function exampleFilterLabels(t: (text: string) => string) {
  const { results, ...labels } = defaultFilterLabels
  return Object.fromEntries(Object.entries(labels).map(([key, value]) => [key, t(value)])) as Omit<DataFiltersLabels, 'results'>
}
export function exampleOperatorLabels(t: (text: string) => string) {
  return Object.fromEntries(Object.entries(defaultFilterOperatorLabels).map(([key, value]) => [key, t(value)])) as Record<FilterOperator, string>
}
