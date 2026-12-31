import type { Component } from 'vue'
import type { NavMenuGroup, NavMenuItem } from '../ui'

const layouts = ['list', 'grid', 'featured'] as const
const listStyles = ['plain', 'icons', 'cards', 'bulleted', 'numbered'] as const

export function navMenuLabels(t: (message: string) => string) {
  return { openLabel: t('Открыть меню'), closeLabel: t('Закрыть меню'), mobileTitle: t('Меню навигации') }
}

export function navMenuExample(
  requestedLayout: string,
  requestedListStyle: string,
  icons: Partial<Record<'inputs' | 'buttons' | 'navigation' | 'colors' | 'typography' | 'news' | 'github' | 'docs', Component>> = {},
  t: (message: string) => string = message => message,
): NavMenuItem[] {
  const layout = layouts.find(value => value === requestedLayout) ?? 'featured'
  const listStyle = listStyles.find(value => value === requestedListStyle) ?? 'icons'
  const components: NavMenuGroup = {
    label: t('Компоненты'),
    listStyle,
    items: [
      { value: 'inputs', label: t('Поля и формы'), href: '#fields', description: t('Ввод, маски и валидация'), icon: icons.inputs, badge: t('Новое') },
      { value: 'buttons', label: t('Кнопки'), href: '#buttons', description: t('Действия и состояния'), icon: icons.buttons },
      { value: 'navigation', label: t('Навигация'), href: '#tabs', description: t('Вкладки и переключение контекста'), icon: icons.navigation },
    ],
  }
  const foundations: NavMenuGroup = {
    label: t('Основы дизайна'),
    listStyle,
    items: [
      { value: 'colors', label: t('Цветовая система'), href: '#colors', icon: icons.colors },
      { value: 'typography', label: t('Типографика'), href: '#typography', icon: icons.typography },
    ],
  }
  return [
    {
      value: 'product',
      label: t('Продукт'),
      panel: {
        layout,
        groups: layout === 'grid' ? [components, foundations] : [components],
        featured: layout === 'featured' ? {
          value: 'dropdown-menu',
          label: t('В Palm UI появился Dropdown Menu'),
          href: '#dropdown-menu',
          description: t('Меню действий с группами, управлением с клавиатуры и директивой Vue для внешней кнопки.'),
          icon: icons.news,
        } : undefined,
      },
    },
    {
      value: 'resources',
      label: t('Ресурсы'),
      panel: {
        groups: [foundations, {
          label: t('Внешние ссылки'),
          listStyle: 'icons',
          items: [
            { value: 'github', label: 'GitHub', href: 'https://github.com/palmui/palmui.github.io', external: true, icon: icons.github },
            { value: 'docs', label: t('Документация Vue'), href: 'https://vuejs.org/', external: true, icon: icons.docs },
          ],
        }],
      },
    },
    { value: 'about', label: t('О ките'), href: '#home' },
  ]
}
