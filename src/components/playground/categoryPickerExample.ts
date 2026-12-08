const categories = [
  ['all', 'Все'], ['music', 'Музыка'], ['games', 'Игры'], ['live', 'Прямые эфиры'],
  ['technology', 'Технологии'], ['animation', 'Мультфильмы'], ['travel', 'Путешествия'],
  ['sports', 'Спорт'], ['films', 'Фильмы'], ['design', 'Дизайн'],
  ['programming', 'Программирование'], ['nature', 'Природа'], ['recent', 'Недавно загруженные'],
] as const

export function categoryPickerOptions(example: unknown, t: (message: string) => string) {
  const count = example === 'short' ? 2 : example === 'medium' ? 5 : categories.length
  return categories.slice(0, count).map(([value, label]) => ({ value, label: t(label) }))
}

export function categoryPickerLabels(t: (message: string) => string) {
  return { left: t('Прокрутить влево'), right: t('Прокрутить вправо') }
}
