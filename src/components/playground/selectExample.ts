import type { AsyncOptionsFn, SelectValue } from '@palmui/select'
import type { PropValue } from './types'

type Translate = (message: string) => string
const pageSize = 20
const lastOffset = 120

export function selectExampleLabels(t: Translate) {
  return {
    noOptionsText: t('Нет опций'), noResultsText: t('Ничего не найдено'), selectAllText: t('Выбрать все'),
    loadingText: t('Загрузка...'), searchPlaceholder: t('Поиск...'), clearAriaLabel: t('Очистить выбор'),
    listAriaLabel: t('Список опций'), loadErrorText: t('Не удалось загрузить варианты.'), retryText: t('Повторить загрузку'),
    scrollToLoadText: t('Прокрутите вниз, чтобы загрузить варианты'), cascadeBackText: t('Назад'), cascadeSelectText: t('Выбрать'),
  }
}

const participant = (label: string, value: number) => ({ label: label + ' ' + value, value })

export function selectedParticipants(value: PropValue, t: Translate) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > lastOffset + pageSize) return undefined
  return [participant(t('Участник'), value)]
}

export function createSelectDemoLoader(t: Translate, consumeFailure: () => boolean) {
  const label = t('Участник')
  const page = (offset: number): AsyncOptionsFn<ReturnType<typeof participant>> => async context => {
    const signal = context?.signal
    await new Promise<void>((resolve, reject) => {
      if (signal?.aborted) { reject(new DOMException('Aborted', 'AbortError')); return }
      const abort = () => { clearTimeout(timer); reject(new DOMException('Aborted', 'AbortError')) }
      const timer = setTimeout(() => { signal?.removeEventListener('abort', abort); resolve() }, 250)
      signal?.addEventListener('abort', abort, { once: true })
    })
    if (consumeFailure()) throw new Error(t('Пример ошибки загрузки'))
    const data = Array.from({ length: pageSize }, (_, i) => participant(label, offset + i + 1))
    return { data, next: offset < lastOffset ? page(offset + pageSize) : null }
  }
  return page(0)
}

export function selectDemoLoaderSource(t: Translate, failNext: boolean, typed = false) {
  const signature = typed ? '(offset: number): AsyncOptionsFn<Record<string, unknown>>' : 'offset'
  return [
    'let failNext = ' + failNext,
    'const page = ' + signature + ' => async context => {',
    '  const signal = context?.signal',
    '  await new Promise' + (typed ? '<void>' : '') + '((resolve, reject) => {',
    "    if (signal?.aborted) { reject(new DOMException('Aborted', 'AbortError')); return }",
    "    const abort = () => { clearTimeout(timer); reject(new DOMException('Aborted', 'AbortError')) }",
    "    const timer = setTimeout(() => { signal?.removeEventListener('abort', abort); resolve() }, 250)",
    "    signal?.addEventListener('abort', abort, { once: true })",
    '  })',
    '  if (failNext) { failNext = false; throw new Error(' + JSON.stringify(t('Пример ошибки загрузки')) + ') }',
    `  const data = Array.from({ length: ${pageSize} }, (_, i) => ({ label: ${JSON.stringify(t('Участник') + ' ')} + (offset + i + 1), value: offset + i + 1 }))`,
    `  return { data, next: offset < ${lastOffset} ? page(offset + ${pageSize}) : null }`,
    '}',
  ].join('\n')
}

export function selectExample(t: Translate) {
  const options: { label: string; value: SelectValue; disabled?: boolean }[] = [
    { label: t('Дизайн'), value: 'design' },
    { label: t('Разработка'), value: 'development' },
    { label: t('Документация'), value: 'docs' },
    { label: t('Тестирование'), value: 'testing' },
    { label: t('Архив'), value: 'archive', disabled: true },
  ]
  const groups = [
    { label: t('Продукт'), options: options.slice(0, 2) },
    { label: t('Поддержка'), options: options.slice(2) },
  ]
  const cascade = [
    { label: t('Интерфейс'), value: 'interface', children: [{ label: t('Кнопки'), value: 'buttons' }, { label: t('Поля ввода'), value: 'inputs' }] },
    { label: t('Навигация'), value: 'navigation', children: [{ label: t('Вкладки'), value: 'tabs' }, { label: t('Меню'), value: 'menu' }] },
  ]
  return { options, groups, cascade }
}
