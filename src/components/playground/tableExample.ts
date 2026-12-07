import type { TableColumn } from '../ui/table.types'
import { flagUrl } from './nativeFlagAssets.mjs'

const employees = [
  { id: 'liam', name: 'Лиам Смит', role: 'Генеральный директор', email: 'smith@example.com', phone: '+1 (202) 555-0123', registered: '2024-06-24T21:23:00Z', country: 'US', city: 'Калифорния', salary: 754713 },
  { id: 'noah', name: 'Ноа Андерсон', role: 'Финансовый директор', email: 'anderson@example.com', phone: '+54 11 5555 0198', registered: '2023-03-15T14:45:00Z', country: 'AR', city: 'Буэнос-Айрес', salary: 457468 },
  { id: 'isabella', name: 'Изабелла Гарсия', role: 'Операционный директор', email: 'garcia@example.com', phone: '+61 2 5550 0172', registered: '2022-04-10T11:30:00Z', country: 'AU', city: 'Сидней', salary: 363559 },
  { id: 'william', name: 'Уильям Кларк', role: 'Технический директор', email: 'clark@example.com', phone: '+32 2 555 0124', registered: '2023-02-28T18:15:00Z', country: 'BE', city: 'Брюссель', salary: 234700 },
  { id: 'james', name: 'Джеймс Холл', role: 'Продакт-менеджер', email: 'hall@example.com', phone: '+55 11 5555 0192', registered: '2024-05-19T07:55:00Z', country: 'BR', city: 'Сан-Паулу', salary: 230735 },
  { id: 'amelia', name: 'Амелия Дэвис', role: 'Менеджер по продажам', email: 'davis@example.com', phone: '+1 (416) 555-0150', registered: '2023-07-21T20:40:00Z', country: 'CA', city: 'Торонто', salary: 110000 },
]

export function tableExampleRows(locale: string, t: (message: string) => string) {
  const regions = new Intl.DisplayNames(locale, { type: 'region' })
  return employees.map(row => ({
    ...row,
    name: t(row.name),
    roleKey: row.role,
    role: t(row.role),
    city: t(row.city),
    countryName: regions.of(row.country) ?? row.country,
    flag: flagUrl(row.country),
    avatar: `${import.meta.env.BASE_URL}table/${row.id}.svg`,
  }))
}

export type TableExampleRow = ReturnType<typeof tableExampleRows>[number]

export const tableExampleColumnOptions = [
  { key: 'name', label: 'Сотрудник', sortable: true, rowHeader: true },
  { key: 'email', label: 'Почта', sortable: true },
  { key: 'registered', label: 'Регистрация', sortable: true },
  { key: 'countryName', label: 'Страна', sortable: true },
  { key: 'salary', label: 'Зарплата', sortable: true, align: 'end' },
  { key: 'actions', label: '', headerAriaLabel: 'Действия', align: 'center' },
] as const satisfies readonly (Omit<TableColumn<TableExampleRow>, 'key' | 'value'> & { key: keyof TableExampleRow | 'actions' })[]
