import { supportsNative } from './nativeSupport'
import type { PlaygroundDefinition, PlaygroundValues, PropControl, PropGroup } from './types'
import { videoPlaylistDocs, videoPlaylistItems, videoPlaylistTitle } from './videoPlaylistExample'
import { imageColorRevealDocs } from './imageColorRevealExample'
import { expandingGalleryDocs, expandingGalleryItems, expandingGalleryLabel } from './expandingGalleryExample'
import { carouselArrowPositions, carouselDocs, carouselIndicators } from './carouselExample'
import { CAROUSEL_TRANSITIONS } from '../ui/carousel'
import { buttonEffects, iconButtonEffects, type ButtonEffect } from '../ui/button.types'
import { avatarGroupLayouts, avatarShapes, avatarSizes } from '../ui/avatar.types'
import { avatarPhoto } from './avatarExample'
import { profileCardDescription } from './profileCardExample'
import { pollQuestion } from './pollExample'

const choices = (values: readonly string[]) => values.map(value => ({ value, label: value }))
const text = (key: string, initial = '', group: PropGroup = 'content', prop?: false): PropControl => ({ key, type: 'text', initial, group, prop })
const number = (key: string, initial: number | null, group: PropGroup = 'behavior'): PropControl => ({ key, type: 'number', initial, group })
const toggle = (key: string, initial = false, group: PropGroup = 'state'): PropControl => ({ key, type: 'toggle', initial, group })
const select = (key: string, initial: string, values: readonly string[], group: PropGroup = 'appearance', prop?: false): PropControl => ({ key, type: 'select', initial, options: choices(values), group, prop })
const buttonEffectLabels: Record<ButtonEffect, string> = {
  none: 'Без эффекта', 'scale-fill': 'Масштабирование заливки из центра', 'inset-to-outline': 'Подложка в контур', 'radial-fill': 'Радиальная заливка',
  'fill-up': 'Заливка снизу вверх', 'fill-down': 'Заливка сверху вниз', 'fill-left': 'Заливка справа налево',
  'fill-right': 'Заливка слева направо', 'fill-center-x': 'Горизонтальная заливка из центра', 'fill-center-y': 'Вертикальная заливка из центра',
  'soft-shadow-lift': 'Подъём с мягкой тенью', glow: 'Свечение', 'border-wipe-right': 'Раскрытие контура слева направо',
  'shadow-pulse': 'Пульсация тени', 'hard-shadow-lift': 'Подъём с жёсткой тенью', 'shadow-press': 'Нажатие с жёсткой тенью',
  'shadow-slide': 'Сдвиг с тенью', 'ring-pulse': 'Расходящееся кольцо',
  'underline-from-left': 'Подчёркивание слева направо', 'underline-from-right': 'Подчёркивание справа налево',
  'underline-from-center': 'Подчёркивание из центра',
}
const buttonEffect = (effects: readonly ButtonEffect[]): PropControl => ({
  ...select('effect', 'none', []), label: 'Эффект', options: effects.map(value => ({ value, label: buttonEffectLabels[value] })),
})
const appearance = () => select('appearance', 'filled', ['subtle', 'filled', 'transparent', 'transparent-strong', 'borderless', 'borderless-raised'])
const size = () => select('size', 'md', ['sm', 'md', 'lg'])
const tone = (): PropControl => ({ key: 'tone', type: 'tone', group: 'appearance', initial: 'accent', options: choices(['white', 'accent', 'green', 'yellow', 'red', 'blue']) })
const metadata = (label: string) => [text('label', label), text('hint', ''), text('placeholder', ''), text('error', '', 'state'), toggle('required'), toggle('readonly'), toggle('disabled')]
const valueText = (initial: string): PropControl => text('value', initial, 'content', false)
const valueNumber = (initial: number | null): PropControl => ({ ...number('value', initial, 'content'), prop: false })
const stepperFields = (initial: string) => [select('steppers', initial, ['end', 'split', 'stacked', 'none']), number('step', 1), number('largeStep', null), number('min', null), number('max', null), toggle('holdToRepeat', true, 'behavior')]
const lengthControls = (counter: 'off' | 'progress'): PropControl[] => [
  { ...toggle('limitLength', false, 'behavior'), prop: false, label: 'Ограничить длину' },
  { ...number('maxlength', 80), visibleWhen: { key: 'limitLength', value: true } },
  select('counter', counter, ['off', 'progress', 'text'], 'behavior'),
]

function baseDefinition(id: string): PlaygroundDefinition {
  const base = { id, note: 'Меняйте параметры справа и попробуйте компонент.', docs: 'Состояние примера хранится в песочнице. Скопированный Vue-код использует компоненты Palm UI, Composition API и TypeScript.' }
  if (id === 'mention-input') return {
    ...base, component: 'MentionInput', family: 'mention-input',
    note: 'Введите @ и начало имени; выберите подсказку мышью или клавиатурой.',
    docs: 'MentionJS отвечает за поиск, выбор, границы упоминаний и жизненный цикл редактора. Palm UI добавляет оформление и адаптеры Vue и Vanilla.',
    controls: [select('mode', 'textarea', ['textarea', 'contenteditable'], 'content', false), select('trigger', '@', ['@', '#'], 'behavior'), number('debounceDelay', 120), toggle('allowSpacesInQuery', true, 'behavior')],
  }
  if (id === 'audio-player') return {
    ...base, component: 'AudioPlayer', family: 'audio-player',
    note: 'Два локально сгенерированных звуковых сигнала. Внешние медиа не загружаются.',
    docs: 'Audio сохраняет состояние воспроизведения и плейлист независимо от представления. Palm UI связывает его CSS-переменные с активной темой.',
    controls: [select('layout', 'playlist', ['compact', 'standard', 'playlist'], 'layout'), select('timeline', 'waveform', ['waveform', 'progress'], 'appearance')],
  }
  if (id === 'notifications') return {
    ...base, component: 'ToastNotifications', family: 'notifications',
    note: 'Покажите уведомления нескольких типов, измените позицию или очистите очередь.',
    docs: 'Notifys управляет очередью, закрытием, прогрессом и временем жизни. Адаптер Palm UI выводит сообщение безопасным текстом.',
    controls: [select('tone', 'success', ['simple', 'success', 'info', 'warning', 'error'], 'appearance', false), text('message', 'Изменения сохранены', 'content'), select('position', 'bottom-right', ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'], 'layout'), number('duration', 4000), toggle('showProgress', true, 'behavior'), toggle('pauseOnHover', true, 'behavior'), toggle('expand', false, 'appearance'), {...text('title', 'Всё готово'), visibleWhen: {key:'expand', value:true}}],
  }
  if (id === 'link') return {
    ...base, component: 'Link', family: 'link', note: '',
    docs: 'Передайте адрес в href и текст в слот по умолчанию. Выберите сплошное или пунктирное подчёркивание. Проп preview добавляет панель с адресом, переходом и копированием.',
    controls: [
      { ...text('text', 'Открыть типографику', 'content', false), label: 'Текст ссылки' },
      { ...select('href', '#typography', [], 'content'), label: 'Адрес ссылки', options: [
        { value: '#typography', label: 'Типографика' },
        { value: 'https://github.com/palmui/palmui.github.io', label: 'GitHub' },
      ] },
      { ...select('variant', 'accent', []), label: 'Вариант ссылки', options: [
        { value: 'accent', label: 'Акцентная' }, { value: 'neutral', label: 'Нейтральная' },
      ] },
      { ...select('underline', 'always', []), label: 'Подчёркивание', options: [
        { value: 'always', label: 'Всегда' }, { value: 'hover', label: 'При наведении и фокусе' },
      ] },
      { ...select('underlineStyle', 'solid', []), label: 'Стиль подчёркивания', options: [
        { value: 'solid', label: 'Сплошное' }, { value: 'dashed', label: 'Пунктир' },
      ] },
      { ...toggle('external', false, 'appearance'), label: 'Иконка внешней ссылки' },
      { ...toggle('newTab', false, 'behavior'), label: 'Открыть в новой вкладке', prop: false },
      { ...toggle('preview', false, 'behavior'), label: 'Предпросмотр ссылки' },
    ],
  }
  if (id === 'timeline') return {
    ...base, component: 'Timeline', family: 'timeline', note: '',
    docs: 'Передайте события в items. Настройте оформление, группировку и время. Слоты меняют маркеры, содержание и детали события.',
    controls: [
      { ...select('variant', 'tracking', []), label: 'Вариант', options: [
        { value: 'tracking', label: 'Этапы' }, { value: 'activity', label: 'Активность' },
        { value: 'feed', label: 'Лента' }, { value: 'simple', label: 'Простой' },
      ] },
      { ...select('timePosition', 'side', [], 'layout'), label: 'Положение времени', options: [
        { value: 'inline', label: 'Над событием' }, { value: 'side', label: 'В колонке' },
      ] },
      { ...toggle('groupByDay', true, 'layout'), label: 'Группировать по дням' },
      { ...toggle('stickyDays', false, 'layout'), label: 'Закрепить даты' },
      { ...toggle('loading'), label: 'Загрузка' },
      { ...toggle('empty'), label: 'Пустой список', prop: false },
    ],
  }
  if (id === 'tree-view') return {
    ...base, component: 'TreeView', family: 'tree-view', note: '',
    docs: 'Передайте иерархию в items. Управляйте раскрытием, выбором и флажками через отдельные модели. Для загрузки веток передайте loadChildren.',
    controls: [
      text('label', 'Файлы проекта'),
      { ...select('selectionMode', 'check', [], 'behavior'), label: 'Режим выбора', options: [
        { value: 'check', label: 'Каскадные флажки' }, { value: 'single', label: 'Одиночный' },
        { value: 'multiple', label: 'Множественный' }, { value: 'none', label: 'Без выбора' },
      ] },
      { ...toggle('searchable', true, 'behavior'), label: 'Поиск по дереву' },
      { ...toggle('lazyLoad', false, 'behavior'), label: 'Загрузка ветвей', prop: false },
      { ...toggle('virtualized', false, 'behavior'), label: 'Виртуализация (250 файлов)', prop: false },
      { ...toggle('empty'), label: 'Пустой список', prop: false },
    ],
  }
  if (id === 'pagination') return {
    ...base, component: 'Pagination', family: 'pagination', note: '',
    docs: 'Передайте общее число страниц в total и управляйте текущей через v-model. Стрелки «Назад» и «Далее» можно скрыть отдельно.',
    controls: [
      { ...number('page', 3, 'content'), label: 'Текущая страница', prop: false },
      { ...number('total', 12, 'content'), label: 'Всего страниц' },
      { ...select('variant', 'numbered', [], 'layout'), label: 'Вид пагинации', options: [
        { value: 'numbered', label: 'С номерами' }, { value: 'compact', label: 'Компактная' },
      ] },
      { ...toggle('showPrevious', true, 'layout'), label: 'Кнопка «Назад»' },
      { ...toggle('showNext', true, 'layout'), label: 'Кнопка «Далее»' },
      { ...toggle('animated', true, 'appearance'), label: 'Анимация' },
      toggle('disabled'),
    ],
  }
  if (id === 'table') return {
    ...base, component: 'Table', family: 'table', note: '',
    docs: 'Передайте строки, колонки и ключ строки. Для сортировки задайте sortable. Слоты cell-{key} меняют содержимое ячеек.',
    controls: [
      { ...text('caption', 'Сотрудники'), label: 'Название' },
      { ...toggle('gridLines', true, 'appearance'), label: 'Вертикальные разделители' },
      { ...toggle('striped', false, 'appearance'), label: 'Чередование фона строк' },
      { ...select('bulkActionsPosition', 'fixed', [], 'layout', false), label: 'Расположение панели', options: [
        { value: 'fixed', label: 'Плавающая' }, { value: 'inline', label: 'Под таблицей' },
      ] },
      { ...select('bulkActionsAlign', 'center', [], 'layout', false), label: 'Выравнивание панели', options: [
        { value: 'start', label: 'Слева' }, { value: 'center', label: 'По центру' }, { value: 'end', label: 'Справа' },
      ] },
      { ...toggle('showBulkClear', true, 'appearance'), label: 'Кнопка сброса выбора', prop: false },
      { ...toggle('modifierRowSelection', true, 'behavior'), label: 'Выбор через Ctrl / Cmd' },
      { ...toggle('empty'), label: 'Пустая таблица', prop: false },
    ],
  }
  if (id === 'profile-card') return {
    ...base, component: 'ProfileCard', family: 'profile-card', note: '',
    docs: 'Передайте фото, описание и показатели. Закладка управляется через v-model:saved, кнопка связи отправляет событие contact.',
    controls: [
      { ...text('name', 'Tausif'), label: 'Имя' }, { ...text('description', profileCardDescription), label: 'Описание профиля' },
      { ...text('imageSrc'), label: 'URL фотографии' },
      { ...text('rating', '4.9', 'content', false), label: 'Рейтинг' },
      { ...text('earnings', '$110k+', 'content', false), label: 'Заработано' },
      { ...text('rate', '$130/hr', 'content', false), label: 'Ставка' },
      { ...toggle('verified', true), label: 'Подтверждённый профиль' }, { ...toggle('saved'), label: 'Сохранено' },
    ],
  }
  if (id === 'avatar' || id === 'avatar-group') {
    const standalone = id === 'avatar'
    const shape: PropControl = { ...select('shape', 'circle', avatarShapes), label: 'Форма', options: [
      { value: 'circle', label: 'Круг' }, { value: 'rounded', label: 'Скруглённый квадрат' },
    ] }
    return { ...base, component: standalone ? 'Avatar' : 'AvatarGroup', family: 'avatar', note: '',
      docs: standalone
        ? 'Передайте имя и URL фотографии. Пока фото загружается или если оно недоступно, компонент показывает инициалы. Проп fallback задаёт собственный текст.'
        : 'Передайте массив items с уникальными id и именами участников. Проп max ограничивает число видимых аватаров. Счётчик +N содержит имена скрытых участников.',
      controls: standalone ? [
        { ...text('name', 'Александр Морозов'), label: 'Имя' }, { ...text('src', avatarPhoto), label: 'URL фотографии' },
        { ...text('fallback'), label: 'Инициалы' }, select('size', 'xl', avatarSizes), shape, tone(),
      ] : [
        { ...text('label', 'Команда проекта'), label: 'Название группы' },
        { ...number('max', 4, 'layout'), label: 'Показывать аватаров' },
        { ...select('layout', 'stack', avatarGroupLayouts, 'layout'), label: 'Раскладка', options: [
          { value: 'stack', label: 'Стопка' }, { value: 'row', label: 'Ряд' },
        ] }, select('size', 'md', avatarSizes), shape,
      ],
    }
  }
  if (id === 'time-slot-picker') return {
    ...base, component: 'TimeSlotPicker', family: 'booking', note: '',
    docs: 'Передайте список slots с уникальными id и подписями label. v-model хранит ID выбранного слота. Недоступные слоты задаются через disabled. Слот slot изменяет содержимое карточки.',
    controls: [valueText('09:30'), text('label', 'Время записи'),
      { ...select('variant', 'soft', []), label: 'Стиль выбора', options: [
        { value: 'soft', label: 'Мягкая заливка' }, { value: 'solid', label: 'Сплошная заливка' },
      ] },
      { ...select('layout', 'grid', ['grid', 'list'], 'layout'), label: 'Раскладка' },
      { ...number('columns', 3, 'layout'), visibleWhen: { key: 'layout', value: 'grid' } }, toggle('disabled'), toggle('required')],
  }
  if (id === 'appointment-booking') return {
    ...base, component: 'AppointmentBooking', family: 'booking', note: '',
    docs: 'days содержит доступность по датам. v-model хранит дату и ID слота. v-model:view переключает неделю и месяц. confirm передаёт выбранный слот приложению.',
    controls: [
      { ...select('view', 'week', [], 'layout'), label: 'Вид календаря', options: [{ value: 'week', label: 'Неделя' }, { value: 'month', label: 'Месяц' }] },
      { ...select('weekStartsOn', '1', [], 'layout'), label: 'Первый день недели', options: [{ value: '1', label: 'Понедельник' }, { value: '0', label: 'Воскресенье' }] },
      toggle('showConfirm', true, 'behavior'),
      toggle('disabled'), toggle('pending'), text('error', '', 'state')],
  }
  const feedback = { ...base, family: 'feedback-component' as const, note: '' }
  if (id === 'progress') return { ...feedback, component: 'Progress',
    docs: 'value задаёт текущий прогресс, max — верхнюю границу. Передайте null, если объём работы неизвестен. buffer показывает буфер обычной полосы.',
    controls: [valueNumber(64), number('max', 100), select('variant', 'bar', ['bar', 'segmented', 'ring']), size(), tone(),
      toggle('showValue', true, 'appearance'), toggle('indeterminate', false, 'behavior'),
      { ...number('segments', 10), visibleWhen: { key: 'variant', value: 'segmented' } },
      { ...number('buffer', null), visibleWhen: { key: 'variant', value: 'bar' } }, text('label', 'Прогресс')] }
  if (id === 'route-progress') return { ...feedback, component: 'RouteProgress',
    docs: 'v-model:active запускает и завершает индикатор. Передайте value для точного прогресса. С position="fixed" полоса закрепляется вверху окна.',
    controls: [text('label', 'Загрузка страницы'), number('value', null), number('delay', 150), number('finishDelay', 220), tone()] }
  if (id === 'spinner') return { ...feedback, component: 'Spinner',
    docs: 'variant задаёт форму. active управляет показом, delay откладывает появление, speed задаёт множитель скорости.',
    controls: [text('label', 'Загрузка'), select('variant', 'sweeping-arc', ['ring', 'sweeping-arc', 'dots', 'bars', 'pulse', 'orbit', 'spokes']), size(), { ...tone(), initial: 'white' },
      toggle('active', true), number('speed', 1), number('delay', 0)] }
  if (id === 'tour') return { ...feedback, component: 'Tour',
    docs: 'Передайте steps с заголовками и целями подсветки. v-model открывает тур, v-model:step хранит индекс шага. Цель может быть селектором, элементом или функцией.',
    controls: [select('progress', 'fraction', ['fraction', 'dots', 'bar', 'none']), number('spotlightPadding', 8, 'appearance')] }
  if (id === 'setup-checklist') return { ...feedback, component: 'SetupChecklist',
    docs: 'Передайте задачи в items и массив завершённых ID в v-model. Задачи optional не входят в общий прогресс. Кнопки задач передают выбранный пункт в action и secondary-action.',
    controls: [text('title', 'Начало работы'), text('description', 'Настройте рабочее пространство за несколько шагов.'), select('variant', 'card', ['card', 'inline', 'floating']), toggle('collapsible', true, 'behavior'), toggle('dismissible', true, 'behavior')] }
  if (id === 'cookie-consent') return { ...feedback, component: 'CookieConsent',
    docs: 'Баннер показывается, пока v-model равен null. position размещает его в потоке страницы или у нижнего края экрана. v-model:settings открывает настройки. storageKey включает сохранение выбора, version задаёт версию настроек.',
    controls: [select('variant', 'bar', ['bar', 'card']), { ...select('position', 'inline', []), label: 'Положение баннера', options: [
      { value: 'inline', label: 'В предпросмотре' }, { value: 'fixed', label: 'У нижнего края экрана' },
    ] }, text('policyHref'), number('version', 1), text('storageKey', '', 'behavior')] }
  if (id === 'notification-bell') return { ...feedback, component: 'NotificationBell',
    docs: 'Передайте count с количеством непрочитанных. При увеличении счётчика колокольчик встряхивается. max ограничивает число на бейдже, событие click открывает ваш список уведомлений.',
    controls: [text('label', 'Уведомления'), number('count', 3, 'content'), number('max', 99), size(), { ...tone(), initial: 'red' }, toggle('animate', true, 'behavior'), toggle('disabled')] }
  if (id === 'comment-subscription-button') return { ...feedback, component: 'CommentSubscriptionButton',
    docs: 'v-model хранит состояние подписки. Обработчик update:modelValue может отправить запрос приложения, а pending блокирует кнопку на время запроса.',
    controls: [text('label', 'Подписка на комментарии'), { ...toggle('value', false, 'content'), prop: false }, toggle('pending'),
      toggle('disabled'), toggle('animate', true, 'behavior')] }
  if (id === 'data-filters') return { ...base, component: 'DataFilters', family: 'data-filters', note: '',
    docs: 'DataFilters редактирует дерево условий из v-model по схеме fields. Режим «Условия» показывает операторы, И/ИЛИ и группы. Режим «По полям» открывает список полей и варианты значений. compileFilter фильтрует локальные данные. Для запроса к API используйте событие apply.',
    controls: [{ ...select('variant', 'conditions', [], 'layout'), label: 'Режим фильтрации', options: [
      { value: 'conditions', label: 'Условия' }, { value: 'fields', label: 'По полям' },
    ] },
      size(), select('radius', 'sm', ['sm', 'md', 'full']), select('applyMode', 'instant', ['instant', 'apply'], 'behavior'),
      { ...number('maxChips', 0, 'layout'), label: 'Лимит чипов' }, toggle('allowOr', true, 'behavior'),
      toggle('allowGroups', true, 'behavior'), toggle('responsive', true, 'layout'), toggle('disabled'), toggle('loading'),
      { ...toggle('showResultCount', true, 'content'), label: 'Счётчик результатов', prop: false },
      { ...toggle('showViews', false, 'content'), label: 'Сохранённые представления', prop: false }] }
  if (id === 'file-upload' || id === 'file-dropzone' || id === 'image-upload') return {
    ...base, component: id === 'image-upload' ? 'ImageUpload' : id === 'file-dropzone' ? 'FileDropzone' : 'FileUpload', family: 'file-upload', note: '',
    docs: 'Свяжите список файлов через v-model. Передайте функцию upload для отправки файлов. Она получает AbortSignal и функцию onProgress. В песочнице используется демонстрационная загрузка.',
    controls: [
      text('label', id === 'image-upload' ? 'Изображения' : 'Загрузка файлов'),
      text('hint', ''),
      { ...text('accept', id === 'image-upload' ? 'image/*' : '.pdf,.png,.jpg,.jpeg,.txt'), label: 'Допустимые форматы' },
      { ...number('maxFiles', 5), label: 'Лимит файлов', visibleWhen: { key: 'multiple', value: true } },
      { ...number('maxFileSizeMb', 10), label: 'Размер файла, МБ', prop: false },
      { ...toggle('multiple', true, 'behavior'), label: 'Несколько файлов' },
      { ...toggle('autoUpload', id !== 'file-upload', 'behavior'), label: 'Загружать сразу' },
      ...(id === 'file-upload' ? [appearance(), size()] : []),
      toggle('disabled'),
    ],
  }
  if (id === 'tag-input') return {
    ...base, component: 'TagInput', family: 'tag-input', note: '',
    docs: 'v-model хранит массив тегов. Enter, запятая и точка с запятой завершают ввод. Стрелки выбирают подсказку, F2 редактирует тег, Escape отменяет редактирование.',
    controls: [
      { ...valueText(''), initial: ['Vue', 'TypeScript'], label: 'Теги' },
      { ...text('suggestions', 'Vue, TypeScript, Pinia, Vitest, Storybook', 'content', false), label: 'Подсказки для тегов' },
      { ...text('label', 'Теги'), label: 'Подпись поля' },
      { ...text('placeholder', 'Добавить тег'), label: 'Плейсхолдер' },
      { ...text('hint', 'Добавьте тег клавишей Enter или запятой.'), label: 'Подсказка поля' },
      appearance(), size(),
      { ...select('chipVariant', 'solid', []), label: 'Оформление тегов', options: [
        { value: 'solid', label: 'Заливка' }, { value: 'outline', label: 'Контур' },
      ] },
      { ...number('max', 8), label: 'Лимит тегов' },
      { ...select('backspace', 'edit', [], 'behavior'), label: 'Backspace в пустом поле', options: [
        { value: 'edit', label: 'Вернуть в поле' }, { value: 'select', label: 'Перейти к тегу' }, { value: 'remove', label: 'Удалить тег' },
      ] },
      { ...toggle('editable', true, 'behavior'), label: 'Редактировать теги' },
      { ...toggle('clearable', true, 'behavior'), label: 'Кнопка очистки' },
      { ...toggle('addOnBlur', true, 'behavior'), label: 'Добавлять при потере фокуса' },
      { ...toggle('addOnPaste', true, 'behavior'), label: 'Разделять вставленный список' },
      { ...toggle('allowDuplicates', false, 'behavior'), label: 'Разрешить дубли' },
      { ...toggle('restrictToSuggestions', false, 'behavior'), label: 'Только из подсказок' },
      { ...toggle('openOnFocus', false, 'behavior'), label: 'Подсказки при фокусе' },
      text('error', '', 'state'), toggle('required'), toggle('readonly'), toggle('disabled'),
    ],
  }
  if (id === 'input-group') return {
    ...base, component: 'InputGroup', family: 'input-group', note: '',
    docs: 'Слоты start и end добавляют текст, иконку, кнопку или Select. Слот по умолчанию содержит редактор и получает id, describedBy и состояния поля. showDividers управляет внутренними разделителями.',
    controls: [valueText('example.com'), ...metadata('Адрес сайта'), appearance(), size(),
      { ...select('start', 'select', []), label: 'Слева в поле', options: [
        { value: 'select', label: 'Список' }, { value: 'text', label: 'Текст' }, { value: 'icon', label: 'Иконка' }, { value: 'none', label: 'Пусто' },
      ] },
      { ...select('end', 'clear', []), label: 'Справа в поле', options: [
        { value: 'clear', label: 'Очистить' }, { value: 'text', label: 'Текст' }, { value: 'none', label: 'Пусто' },
      ] }, { ...toggle('showDividers', true, 'appearance'), label: 'Разделители' }],
  }
  if (id === 'country-select') return {
    ...base, component: 'CountrySelect', family: 'location-select', note: '',
    docs: 'v-model хранит двухбуквенный ISO-код страны или null. Пропс countries ограничивает список. Флаг, ISO-код и телефонный префикс настраиваются отдельно.',
    controls: [valueText('ES'), text('label', 'Страна'), text('placeholder'), appearance(), size(),
      { ...select('prefix', 'flag', []), label: 'Слева в поле', options: [
        { value: 'flag', label: 'Флаг' }, { value: 'icon', label: 'Иконка' }, { value: 'code', label: 'ISO-код' },
        { value: 'calling-code', label: 'Телефонный код' }, { value: 'none', label: 'Без префикса' },
      ] },
      { ...toggle('showFlag', true, 'appearance'), label: 'Флаги в списке' },
      { ...toggle('showCountryCode', true, 'appearance'), label: 'ISO-код' },
      { ...toggle('showCallingCode', true, 'appearance'), label: 'Телефонный код' },
      toggle('clearable', true, 'behavior'), toggle('required'), toggle('disabled'), toggle('error')],
  }
  if (id === 'time-zone-select') return {
    ...base, component: 'TimeZoneSelect', family: 'location-select', note: '',
    docs: 'v-model хранит идентификатор IANA или null. groupBy группирует список по региону или UTC. date задаёт момент расчёта смещения и местного времени. detect добавляет часовой пояс устройства, а suggestedZones поднимает рекомендуемые пояса.',
    controls: [valueText('Europe/Moscow'), text('label', 'Часовой пояс'), text('placeholder'), appearance(), size(),
      { ...select('groupBy', 'region', [], 'layout'), label: 'Группировка', options: [
        { value: 'region', label: 'По региону' }, { value: 'offset', label: 'По смещению UTC' }, { value: 'none', label: 'Без группировки' },
      ] },
      { ...select('prefix', 'icon', []), label: 'Слева в поле', options: [
        { value: 'icon', label: 'Иконка' }, { value: 'offset', label: 'Смещение UTC' }, { value: 'none', label: 'Без префикса' },
      ] },
      { ...toggle('showOffset', true, 'appearance'), label: 'Смещение UTC' },
      { ...toggle('showTime', false, 'appearance'), label: 'Местное время' },
      { ...toggle('searchable', true, 'behavior'), label: 'Поиск' },
      { ...toggle('detect', true, 'behavior'), label: 'Часовой пояс устройства' },
      { ...toggle('showSuggested', false, 'behavior'), label: 'Рекомендуемые часовые пояса', prop: false },
      { ...text('date', '', 'behavior', false), help: 'Дата в формате YYYY-MM-DD. Пустое поле использует текущее время.' },
      toggle('clearable', true, 'behavior'), toggle('required'), toggle('disabled'), toggle('error')],
  }
  if (id === 'date-picker') return {
    ...base, component: 'DatePicker', family: 'date-picker', note: '',
    docs: 'options.view переключает календарь и колёса. options.mode задаёт одну дату, диапазон или несколько дат. options.enableTime добавляет время к одной дате. Для диапазона доступны options.months, options.presets и options.confirm. options.clearable включает кнопку очистки.',
    controls: [valueText('2026-11-12'), text('label', 'Дата'), { ...text('placeholder'), visibleWhen: { key: 'inline', value: false } },
      toggle('inline', false, 'layout'), select('view', 'wheel', ['wheel', 'calendar'], 'layout'), appearance(), size(), select('format', 'locale', ['locale', 'iso', 'dmy', 'mdy']), toggle('enableTime', false, 'behavior'),
      { ...number('minuteStep', 1), visibleWhen: { key: 'enableTime', value: true } },
      text('minDate', '', 'behavior'), text('maxDate', '', 'behavior'),
      select('monthDisplay', 'short', ['long', 'short', 'narrow', 'numeric', '2-digit']),
      number('visibleRows', 3), toggle('loop', false, 'behavior'), toggle('clearable', false, 'behavior'), toggle('showNow', true, 'behavior'), toggle('disabled'),
      select('mode', 'single', ['single', 'range', 'multiple'], 'behavior'), select('months', '1', ['1', '2'], 'layout'),
      toggle('presets', false, 'behavior'), toggle('confirm', false, 'behavior'),
      toggle('showOutsideDays', true, 'appearance'), toggle('showWeekNumbers', false, 'appearance'), toggle('fixedWeeks', false, 'appearance'), toggle('monthYearNavigation', true, 'behavior'),
      { ...select('closeOnSelect', 'auto', ['auto', 'yes', 'no'], 'behavior'), visibleWhen: { key: 'inline', value: false } },
      toggle('showToday', true, 'behavior'), toggle('readOnly')],
  }
  if (id === 'time-picker') return {
    ...base, component: 'TimePicker', family: 'date-picker', note: '',
    docs: 'v-model принимает время в формате HH:mm или null. options.inline встраивает колёса, minuteStep задаёт шаг минут, minTime и maxTime ограничивают выбор.',
    controls: [valueText('13:25'), text('label', 'Время'), { ...text('placeholder'), visibleWhen: { key: 'inline', value: false } },
      toggle('inline', false, 'layout'), appearance(), size(), number('minuteStep', 1), text('minTime', '', 'behavior'), text('maxTime', '', 'behavior'),
      number('visibleRows', 3), toggle('loop', false, 'behavior'), toggle('clearable', false, 'behavior'), toggle('showNow', true, 'behavior'), toggle('disabled')],
  }
  if (id === 'period-picker') return {
    ...base, component: 'PeriodPicker', family: 'date-picker', note: '',
    docs: 'options.precision задаёт выбор месяца или года. v-model принимает YYYY-MM, YYYY или null. options.view переключает сетку и колёса, options.inline встраивает панель.',
    controls: [valueText('2026-11'), text('label', 'Период'),
      select('precision', 'month', ['month', 'year'], 'behavior'), select('view', 'calendar', ['calendar', 'wheel'], 'layout'),
      toggle('inline', false, 'layout'), appearance(), size(), number('visibleRows', 3), toggle('loop', false, 'behavior'),
      text('min', '', 'behavior'), text('max', '', 'behavior'),
      toggle('clearable', false, 'behavior'), toggle('readOnly'), toggle('disabled')],
  }
  if (id === 'color-picker') return {
    ...base, component: 'ColorPicker', family: 'misc', note: '',
    docs: 'v-model хранит цвет в HEX или null. Поле использует общие стили appearance и размеры size. radius задаёт радиус поля, а без него применяется радиус окружения. Выбор применяется по кнопке или Enter. clearable добавляет очистку, readonly и disabled блокируют редактирование. locale задаёт язык панели.',
    controls: [valueText('#7c5cff'), text('label', 'Цвет'), appearance(), size(), toggle('clearable', true, 'behavior'), toggle('readonly'), toggle('disabled')],
  }
  if (id === 'video-card') {
    const video = videoPlaylistItems[0]
    return {
      ...base, component: 'VideoCard', family: 'video-card', note: '',
      docs: 'variant задаёт оформление карточки. Передайте src для воспроизведения через VideoEmbed. playback выбирает запуск внутри карточки или в диалоге. Без src карточка поддерживает href и событие click. duration принимает секунды или ISO 8601.',
      controls: [
        text('title', video.title), text('description', 'Blender Studio'), text('src', video.src), text('thumbnail'),
        number('duration', typeof video.duration === 'number' ? video.duration : null, 'content'),
        { ...text('views', '1,2 млн просмотров', 'content', false), visibleWhen: { key: 'variant', value: 'publication' } },
        { ...select('variant', 'default', []), label: 'Стиль карточки', options: [
          { value: 'default', label: 'Базовый' }, { value: 'feature', label: 'Анонс' }, { value: 'filled', label: 'С заливкой' },
          { value: 'overlay', label: 'Витрина' }, { value: 'poster', label: 'Кинопостер' }, { value: 'embed', label: 'VideoEmbed' },
          { value: 'publication', label: 'Публикация' },
        ] },
        { ...select('layout', 'vertical', [], 'layout'), options: [{ value: 'vertical', label: 'Вертикально' }, { value: 'horizontal', label: 'Горизонтально' }] },
        { ...select('playback', 'inline', [], 'behavior'), label: 'Воспроизведение', options: [
          { value: 'inline', label: 'В карточке' }, { value: 'dialog', label: 'В модальном окне' },
        ] },
        select('provider', 'auto', ['auto', 'youtube', 'vimeo', 'file'], 'behavior'),
        select('mode', 'native', ['native', 'enhanced'], 'behavior'),
      ],
    }
  }
  if (id === 'video-embed') return {
    ...base, component: 'VideoEmbed', family: 'video-embed', note: '',
    docs: 'mode выбирает нативный плеер или расширенные контролы. Оба режима принимают ссылки YouTube, Vimeo и видеофайлы. Для ID или адреса файла без расширения задайте provider. poster задаёт обложку, duration принимает секунды или ISO 8601, ratio задаёт пропорции. showTitle показывает title под видео.',
    controls: [
      { ...select('example', 'youtube', [], 'content', false), options: [{ value: 'youtube', label: 'YouTube' }, { value: 'vimeo', label: 'Vimeo' }, { value: 'file', label: 'MP4' }] },
      text('src'), text('title'), { ...toggle('showTitle', false, 'content'), label: 'Показывать заголовок' }, text('poster'), text('duration'),
      select('provider', 'auto', ['auto', 'youtube', 'vimeo', 'file'], 'behavior'),
      select('mode', 'native', ['native', 'enhanced'], 'behavior'),
      select('ratio', '16:9', ['16:9', '4:3', '1:1', '9:16']),
    ],
  }
  if (id === 'video-playlist') return {
    ...base, component: 'VideoPlaylist', family: 'video-playlist', note: '', docs: videoPlaylistDocs,
    controls: [
      text('title', videoPlaylistTitle),
      { ...select('value', 'spring', [], 'content', false), options: videoPlaylistItems.map(item => ({ value: item.id, label: item.title })) },
      { ...select('layout', 'side', []), label: 'Расположение списка', options: [{ value: 'side', label: 'Справа' }, { value: 'bottom', label: 'Снизу горизонтально' }] },
      select('mode', 'native', ['native', 'enhanced'], 'behavior'),
    ],
  }
  if (id === 'image-color-reveal') return {
    ...base, component: 'ImageColorReveal', family: 'image-color-reveal', note: '', docs: imageColorRevealDocs,
    controls: [toggle('animate', true, 'behavior')],
  }
  if (id === 'expanding-gallery') return {
    ...base, component: 'ExpandingGallery', family: 'expanding-gallery', note: '', docs: expandingGalleryDocs,
    controls: [
      text('label', expandingGalleryLabel),
      { ...select('value', expandingGalleryItems[0].id, [], 'content', false), options: expandingGalleryItems.map(item => ({ value: item.id, label: item.title })) },
      { ...select('orientation', 'horizontal', []), options: [{ value: 'horizontal', label: 'Горизонтально' }, { value: 'vertical', label: 'Вертикально' }] },
      toggle('animate', true, 'behavior'),
    ],
  }
  if (id === 'carousel') return {
    ...base, component: 'Carousel', family: 'carousel', note: '', docs: carouselDocs,
    controls: [
      { ...select('layout', 'standard', [], 'layout'), label: 'Вид слайдов', options: [{ value: 'standard', label: 'Обычные слайды' }, { value: 'expand', label: 'Раскрывающиеся карточки' }] },
      { ...select('orientation', 'horizontal', [], 'layout'), options: [{ value: 'horizontal', label: 'Горизонтально' }, { value: 'vertical', label: 'Вертикально' }] },
      { ...number('viewportHeight', 380, 'layout'), help: 'Высота области слайдов в пикселях.', visibleWhen: { key: 'orientation', value: 'vertical' } },
      { ...number('slidesPerView', 1, 'layout'), help: 'Можно задать дробное значение, например 2.25.', visibleWhen: { key: 'layout', value: 'standard' } },
      { ...number('expandVisible', 2.5, 'layout'), help: 'Число видимых карточек. Можно указать дробное значение.', visibleWhen: { key: 'layout', value: 'expand' } },
      { ...number('expandRatio', 2.5, 'layout'), help: 'Во сколько раз активная карточка крупнее соседних.', visibleWhen: { key: 'layout', value: 'expand' } },
      { ...number('expandPeek', 32, 'layout'), help: 'Начальный отступ в пикселях.', visibleWhen: { key: 'layout', value: 'expand' } },
      select('slidesPerScroll', '1', ['1', '2', '3', 'auto'], 'layout'),
      number('gap', 12, 'layout'),
      toggle('peek', false, 'layout'),
      { ...select('arrows', 'always', []), options: [{ value: 'auto', label: 'При наведении' }, { value: 'always', label: 'Всегда' }, { value: 'never', label: 'Скрыты' }] },
      { ...select('arrowPosition', 'inside', []), label: 'Положение стрелок', options: carouselArrowPositions },
      { ...select('indicator', 'dots', []), options: carouselIndicators },
      { ...select('thumbnailPosition', 'bottom', []), options: [{ value: 'bottom', label: 'Снизу' }, { value: 'left', label: 'Слева' }, { value: 'right', label: 'Справа' }], visibleWhen: { key: 'indicator', value: 'thumbnails' } },
      { ...toggle('counter', false, 'appearance'), label: 'Показывать счётчик слайдов' },
      { ...select('progress', 'none', []), label: 'Таймер слайда', options: [{ value: 'none', label: 'Без таймера' }, { value: 'bar', label: 'Линия' }, { value: 'circle', label: 'Кольцо' }], visibleWhen: { key: 'autoplay', value: true } },
      select('transition', 'slide', CAROUSEL_TRANSITIONS, 'motion'),
      { ...number('transitionDuration', 400, 'motion'), help: 'Длительность перехода в миллисекундах.' },
      toggle('parallax', false, 'motion'),
      toggle('loop', false, 'behavior'),
      toggle('mouseDrag', true, 'behavior'),
      toggle('autoplay', true, 'behavior'),
      { ...select('autoplayMode', 'interval', [], 'behavior'), options: [{ value: 'interval', label: 'По интервалу' }, { value: 'continuous', label: 'Непрерывно' }], visibleWhen: { key: 'autoplay', value: true } },
      { ...number('interval', 7000), visibleWhen: { key: 'autoplay', value: true } },
      { ...number('scrollSpeed', 40), help: 'Скорость прокрутки в пикселях в секунду.', visibleWhen: { key: 'autoplay', value: true } },
      { ...select('scrollDirection', 'forward', [], 'behavior'), options: [{ value: 'forward', label: 'Вперёд' }, { value: 'backward', label: 'Назад' }], visibleWhen: { key: 'autoplay', value: true } },
      { ...toggle('pauseOnHover', true, 'behavior'), visibleWhen: { key: 'autoplay', value: true } },
      { ...toggle('pauseOnFocus', true, 'behavior'), visibleWhen: { key: 'autoplay', value: true } },
      { ...toggle('pauseOnInteraction', false, 'behavior'), visibleWhen: { key: 'autoplay', value: true } },
    ],
  }
  if (id === 'poll') return {
    ...base, component: 'Poll', family: 'poll', note: '',
    docs: 'Передайте варианты с числом голосов в options. Событие vote возвращает id выбранного варианта. Передайте обновлённые данные после голосования. v-model хранит выбранный ответ.',
    controls: [
      { ...text('question', pollQuestion), label: 'Вопрос' },
      size(),
      { ...select('tone', 'accent', []), options: [
        { value: 'accent', label: 'Акцентный' }, { value: 'neutral', label: 'Нейтральный' },
      ] },
      { ...toggle('animate', true, 'motion'), label: 'Анимация результатов' },
      { ...toggle('showResults'), label: 'Показать результаты' },
      toggle('disabled'),
    ],
  }
  if (id === 'popover') return {
    ...base, component: 'Popover', family: 'popover', note: '',
    docs: 'Поместите элементы управления в слот default, а кнопки действий в footer. Для своей кнопки передайте triggerProps из слота trigger. Открытием можно управлять через v-model:open.',
    controls: [
      { ...text('label', 'Настроить вид'), label: 'Текст кнопки' },
      text('title', 'Настройки таблицы'),
      text('description', 'Изменения применяются сразу.'),
      { ...select('side', 'bottom', [], 'layout'), label: 'Сторона', options: [
        { value: 'bottom', label: 'Снизу' }, { value: 'top', label: 'Сверху' },
        { value: 'left', label: 'Слева' }, { value: 'right', label: 'Справа' },
      ] },
      { ...select('align', 'center', [], 'layout'), label: 'Выравнивание', options: [
        { value: 'start', label: 'По началу' }, { value: 'center', label: 'По центру' }, { value: 'end', label: 'По концу' },
      ] },
      { ...toggle('showClose', true, 'appearance'), label: 'Кнопка закрытия' },
      { ...toggle('closeOnOutside', true, 'behavior'), label: 'Закрывать при уходе из панели' },
      toggle('disabled'),
    ],
  }
  if (id === 'tooltip') return {
    ...base, component: 'Tooltip', family: 'tooltip',
    note: 'Наведите курсор или переведите фокус на кнопку. Escape закрывает подсказку.',
    docs: 'Передайте Tooltip один триггер или используйте v-tooltip на элементе. Директива принимает строку или объект с text, placement, openDelay, closeDelay и disabled. Задержки задаются в миллисекундах. У края экрана подсказка может перейти на противоположную сторону.',
    controls: [
      text('text', 'Доступно участникам команды'),
      select('placement', 'top', ['top', 'right', 'bottom', 'left']),
      select('api', 'component', ['component', 'directive'], 'behavior', false),
      number('openDelay', 350), number('closeDelay', 120), toggle('disabled'),
    ],
  }
  if (id === 'search-input') return {
    ...base, component: 'SearchInput', family: 'search-input', note: '',
    docs: 'Слоты filters, dropdown и footer принимают query, loading и close. В dropdown можно вывести список или карточки. Слот clear задаёт содержимое кнопки очистки. Во время запроса loading заменяет лупу индикатором.',
    controls: [valueText(''), text('label', 'Поиск по каталогу'), text('placeholder', 'Найти компонент…'), appearance(), size(),
      toggle('clearable', true, 'behavior'),
      { ...select('clearContent', 'icon', ['icon', 'text'], 'appearance', false), visibleWhen: { key: 'clearable', value: true } },
      { ...select('resultMode', 'catalog', [], 'content', false), label: 'Формат результатов', options: [{ value: 'catalog', label: 'Список компонентов' }, { value: 'cards', label: 'Карточки' }] },
      { ...toggle('showFilters', false, 'behavior'), label: 'Фильтры поиска', prop: false },
      { ...toggle('showFooter', true, 'behavior'), label: 'Футер поиска', prop: false },
      { ...toggle('simulateRequest', true, 'behavior'), label: 'Имитация запроса', prop: false },
      toggle('disabled'), toggle('readonly')],
  }
  if (id === 'collapsible') return {
    ...base, component: 'Collapsible', family: 'disclosure', note: '',
    docs: 'Слот default содержит раскрываемую область. v-model:open управляет её состоянием, defaultOpen задаёт начальное состояние без модели. Содержимое сохраняется при закрытии.',
    controls: [text('label', 'Параметры проекта'), toggle('open'), toggle('disabled'), toggle('animate', true, 'behavior')],
  }
  if (id === 'accordion') return {
    ...base, component: 'Accordion', family: 'disclosure', note: '',
    docs: 'items задаёт разделы, v-model хранит ключи открытых разделов. multiple позволяет открыть несколько разделов. Вариант divided показывает строки без рамок, plus использует прозрачные строки, а circular добавляет разделители и круглый фон иконки. indicator задаёт иконку в любом варианте. Слоты trigger и item задают разметку заголовка и содержимого. Стрелки, Home и End перемещают фокус между заголовками.',
    controls: [
      { ...select('example', 'sections', [], 'content', false), options: [{ value: 'sections', label: 'Настройки проекта' }, { value: 'faq', label: 'FAQ' }] },
      select('variant', 'default', ['default', 'divided', 'plus', 'circular']),
      select('indicator', 'auto', ['auto', 'chevron', 'plus']),
      toggle('multiple', false, 'behavior'), toggle('animate', true, 'behavior'),
    ],
  }
  if (id === 'swap-panel') return {
    ...base, component: 'SwapPanel', family: 'swap-panel', note: '',
    docs: 'Поместите поля в слоты first и second. Порядок можно менять через v-model:swapped. animate управляет движением, а disabled отключает кнопку.',
    controls: [toggle('swapped'), toggle('disabled'), toggle('animate', true, 'behavior')],
  }
  if (id === 'rating-picker') return {
    ...base, component: 'RatingPicker', family: 'rating-picker', note: '',
    docs: 'Передайте целую оценку или null через v-model. compact показывает 1–10, nps показывает 0–10 и подсвечивает шкалу до выбранного числа. Home и End переходят к краям шкалы. bordered включает рамку, disabled блокирует выбор.',
    controls: [
      text('label', 'Оценка'), valueNumber(null),
      { ...text('minLabel', 'Маловероятно'), visibleWhen: { key: 'variant', value: 'nps' } },
      { ...text('maxLabel', 'Очень вероятно'), visibleWhen: { key: 'variant', value: 'nps' } },
      select('variant', 'compact', ['compact', 'nps']),
      toggle('bordered', false, 'appearance'), toggle('disabled'),
    ],
  }
  if (id === 'category-picker') return {
    ...base, component: 'CategoryPicker', family: 'category-picker', note: '',
    docs: 'options задаёт категории, v-model хранит выбранное значение. Стрелки появляются у краёв, если ряд можно прокрутить дальше. Для выбора с клавиатуры используйте стрелки, Home и End.',
    controls: [
      text('label', 'Категории видео'),
      { ...select('example', 'long', [], 'content', false), label: 'Список категорий', options: [
        { value: 'short', label: 'Короткий список' },
        { value: 'medium', label: 'Средний список' },
        { value: 'long', label: 'Длинный список' },
      ] },
      toggle('disabled'),
    ],
  }
  if (id === 'choice-chips') return {
    ...base, component: 'ChoiceChips', family: 'choice-chips', note: '',
    docs: 'В режиме multiple передавайте в v-model массив значений. В режиме single передавайте одно значение или null. options содержит подписи, значения, иконки и флаги disabled. Стрелки перемещают выбор в режиме single.',
    controls: [
      text('label', 'Эффекты'),
      select('variant', 'solid', ['solid', 'soft', 'outline']),
      select('mode', 'multiple', ['multiple', 'single'], 'behavior'),
      toggle('animate', true, 'behavior'),
      toggle('disabled'),
      { ...toggle('disableBounce'), prop: false },
    ],
  }
  if (id === 'slider') return {
    ...base, component: 'Slider', family: 'slider', note: '',
    docs: 'Slider принимает число или массив чисел через v-model. Вариант track поддерживает несколько бегунков, метки, вертикальную шкалу и подсказки. Событие commit передаёт значение после завершения действия.',
    controls: [
      text('label', 'Box size'), valueNumber(36),
      { ...valueNumber(92), key: 'endValue', label: 'Конец диапазона' },
      { ...select('variant', 'track', []), label: 'Оформление слайдера', options: [
        { value: 'track', label: 'Шкала' }, { value: 'elastic', label: 'Упругий' },
      ] },
      { ...toggle('range', true, 'behavior'), label: 'Два бегунка', prop: false },
      number('min', 16), number('max', 120), number('step', 1),
      { ...number('minStepsBetweenThumbs', 10), label: 'Минимальный отступ в шагах' },
      { ...select('orientation', 'horizontal', [], 'layout'), label: 'Ориентация', options: [
        { value: 'horizontal', label: 'Горизонтальная' }, { value: 'vertical', label: 'Вертикальная' },
      ] },
      { ...toggle('inverted', false, 'layout'), label: 'Обратное направление' },
      size(), select('tone', 'accent', ['accent', 'neutral', 'blue', 'green', 'yellow', 'red']),
      { ...select('showValue', 'auto', []), label: 'Подсказка значения', options: [
        { value: 'auto', label: 'При взаимодействии' }, { value: 'always', label: 'Всегда' }, { value: 'never', label: 'Никогда' },
      ] },
      { ...toggle('showValueLabel', true, 'appearance'), label: 'Значение рядом с подписью' },
      { ...toggle('marks', true, 'appearance'), label: 'Метки шкалы' },
      { ...toggle('showMarkLabels', true, 'appearance'), label: 'Подписи меток' },
      toggle('readonly'), toggle('disabled'),
    ],
  }
  if (id === 'buttons') return { ...base, component: 'Button', family: 'button', note: 'Попробуйте варианты, цветовые роли и состояния кнопки.', controls: [
    text('text', 'Продолжить', 'content', false), select('icon', 'none', ['none', 'plus', 'arrow', 'download', 'both'], 'content', false),
    select('variant', 'primary', ['primary', 'secondary', 'outline', 'ghost', 'danger', 'text']), buttonEffect(buttonEffects),
    { ...tone(), visibleWhen: { key: 'variant', value: 'primary' } }, size(), toggle('loading'), toggle('disabled'), toggle('fullWidth', false, 'appearance'),
  ] }
  if (id === 'icon-buttons') return { ...base, component: 'IconButton', family: 'button', note: 'Иконка передаётся через слот. Название действия обязательно для клавиатуры и скринридера.', docs: 'IconButton использует стили и поведение Button. Пропсы: label, variant, tone, effect, size, loading, disabled, type. Слот default содержит иконку. Размеры кнопки сохраняются при загрузке.', controls: [text('label', 'Добавить'), select('icon', 'plus', ['plus', 'search', 'close', 'settings', 'download'], 'content', false), select('variant', 'ghost', ['primary', 'secondary', 'outline', 'ghost', 'danger']), buttonEffect(iconButtonEffects), { ...tone(), visibleWhen: { key: 'variant', value: 'primary' } }, size(), toggle('loading'), toggle('disabled')] }
  if (id === 'fields') return {
    ...base, component: 'Input', family: 'input', note: '',
    docs: 'Input связывает строку через v-model. Field добавляет метку, подсказку и ошибку. Маска задаётся шаблоном mask, например 0000 0000. unmask хранит значение без разделителей. Ограничение длины задаёт maxlength, а Field может показывать счётчик текстом или с прогрессом. Вариант underline и направление underlineOrigin задаются на Field.',
    controls: [
      select('control', 'input', ['input', 'textarea', 'group'], 'content', false),
      valueText('Александр Морозов'), ...metadata('Название'), select('type', 'text', ['text', 'email', 'password', 'search', 'url', 'tel'], 'content'),
      select('leading', 'user', ['none', 'user', 'search', 'mail', 'text'], 'content', false), select('trailing', 'none', ['none', 'info', 'clear'], 'content', false),
      appearance(), size(), select('variant', 'standard', ['standard', 'underline']), select('underlineOrigin', 'center', ['left', 'center', 'right']),
      { ...toggle('masked', false, 'behavior'), prop: false, label: 'Включить маску' }, text('mask', '0000 0000', 'behavior'), toggle('unmask', false, 'behavior'),
      ...lengthControls('progress'),
    ],
  }
  if (id === 'password-input') return { ...base, component: 'PasswordInput', family: 'input', note: 'Сила пароля обновляется во время ввода.', docs: 'PasswordInput использует Input и Field. v-model хранит пароль, v-model:visible управляет показом. showStrength включает индикатор; strengthEstimator позволяет передать свою синхронную или асинхронную оценку 0–4. Пропсы userInputs и strengthLabels задают контекст и подписи. Есть слоты leading, trailing и strength. Пароль демо хранится локально и не попадает в URL или Code.', controls: [...metadata('Пароль'), appearance(), size(), select('variant', 'standard', ['standard', 'underline']), select('underlineOrigin', 'center', ['left', 'center', 'right']), select('autocomplete', 'new-password', ['current-password', 'new-password'], 'behavior'), toggle('showIcon', true, 'appearance'), toggle('showToggle', true, 'behavior'), toggle('visible', false, 'state'), toggle('showStrength', true, 'behavior'), select('strengthVariant', 'segments', ['segments', 'progress']), number('strengthDebounce', 0), ...lengthControls('off')] }
  if (id === 'numbers') return { ...base, component: 'NumberInput', family: 'input', note: 'Кнопки, стрелки и удержание используют точный десятичный шаг.', controls: [valueNumber(2), ...metadata('Количество'), appearance(), size(), ...stepperFields('end').map(field => field.key === 'min' ? { ...field, initial: 0 } : field.key === 'max' ? { ...field, initial: 10 } : field),
    { ...select('stepperAppearance', 'auto', []), label: 'Оформление кнопок', options: [
      { value: 'auto', label: 'По стилю поля' }, { value: 'hover', label: 'Фон при наведении' }, { value: 'none', label: 'Без фона' },
    ] }, select('wheel', 'off', ['off', 'focus', 'hover'], 'behavior'), toggle('wheelLoop', false, 'behavior')] }
  if (id === 'currency') return { ...base, component: 'CurrencyInput', family: 'input', note: 'В модели хранится число. Степперы цены включаются по желанию.', controls: [valueNumber(1250.5), ...metadata('Сумма'), select('currency', 'RUB', ['RUB', 'USD', 'EUR', 'GBP', 'JPY', 'CNY', 'CHF', 'KWD'], 'content'), select('locale', 'ru-RU', ['ru-RU', 'en-US', 'de-DE'], 'content'), select('currencyDisplay', 'narrowSymbol', ['narrowSymbol', 'symbol', 'code']), select('currencyPosition', 'auto', ['auto', 'start', 'end']), number('precision', null, 'appearance'), appearance(), size(), toggle('useGrouping', true, 'appearance'), ...stepperFields('none'), toggle('allowNegative', true, 'behavior')] }
  if (id === 'phone-input') return { ...base, component: 'PhoneInput', family: 'input', note: 'Выберите страну в компоненте: маска меняется вместе с ней.', controls: [valueText('+34612345678'), text('country', 'ES'), ...metadata('Телефон'), select('variant', 'combined', ['plain', 'split', 'combined']), select('countryDisplay', 'flag', ['code', 'flag']), select('prefix', 'none', ['none', 'phone', 'flag', 'code'], 'content', false), appearance(), size(), toggle('validate', true, 'behavior')] }
  if (id === 'email-input') return { ...base, component: 'EmailInput', family: 'input', note: 'Введите @, чтобы выбрать домен из предложенных.', controls: [valueText('alex@gmail.com'), ...metadata('Email'), text('domains', 'gmail.com, outlook.com, icloud.com, proton.me', 'behavior'), select('variant', 'plain', ['plain', 'combined']), select('localPartAlign', 'start', ['start', 'end']), appearance(), size(), toggle('showIcon', true, 'appearance'), toggle('suggestDomains', true, 'behavior')] }
  if (id === 'otp-input') return { ...base, component: 'OtpInput', family: 'input', note: 'Введите 123456 для успешной проверки или вставьте код целиком.', controls: [valueText(''), ...metadata('Код подтверждения'), number('length', 6, 'content'), select('type', 'numbers', ['numbers', 'letters', 'both'], 'content'), select('status', 'idle', ['idle', 'success', 'error'], 'state'), appearance(), size(), toggle('mask', false, 'behavior')] }
  if (id === 'select') return { ...base, component: 'Select', family: 'select', note: '', docs: 'variant переключает обычный режим и typeahead. В режиме typeahead поиск выполняется по первым буквам с клавиатуры. В обоих режимах доступны группы, каскад, множественный выбор и асинхронные опции.', controls: [
    { ...valueText(''), initial: null }, text('label', 'Выберите раздел'), text('placeholder', 'Выберите опцию'), select('scenario', 'single', ['single', 'multiple', 'groups', 'cascade', 'async'], 'content', false), select('variant', 'default', ['default', 'typeahead']), appearance(), size(), toggle('disabled'), toggle('error'), toggle('required'), toggle('searchable', true, 'behavior'), toggle('showSelectAll', true, 'behavior'), toggle('clearable', true, 'behavior'), toggle('toggleSelect', true, 'behavior'), toggle('alignItemWithTrigger', true, 'behavior'), toggle('nullable', true, 'behavior'), toggle('virtual', true, 'behavior'), number('maxTagRows', 1), toggle('optionIcon', false, 'content'), toggle('tagIcon', false, 'content'), toggle('failNext', false, 'behavior'),
  ] }
  if (id === 'overlays' || id === 'drawer') return { ...base, component: id === 'drawer' ? 'Drawer' : 'Dialog', family: 'overlay', note: 'Откройте пример. Escape, фокус и прокруткой управляет компонент.', docs: 'Vue и Vanilla JS используют один независимый движок @palmui/modal. Выберите реализацию, проверьте параметры и скопируйте соответствующий пример.', controls: [{ ...select('renderer', 'vue', [], 'behavior', false), label: 'Реализация', options: [{ value: 'vue', label: 'Vue' }, { value: 'vanilla', label: 'Vanilla JS' }] }, text('title', id === 'drawer' ? 'Настройки пространства' : 'Новый проект'), text('description', 'Настройте детали и сохраните изменения.'), text('trigger', id === 'drawer' ? 'Открыть панель' : 'Открыть модальное окно', 'content', false), ...(id === 'drawer' ? [select('side', 'right', ['left', 'right', 'top', 'bottom']), text('size', '400px', 'appearance')] : [text('width', '520px', 'appearance')]), select('api', 'declarative', ['declarative', 'imperative'], 'behavior', false), toggle('compact', false, 'appearance'), toggle('persistent'), toggle('closeOnEsc', true, 'behavior'), toggle('closeOnBackdrop', true, 'behavior'), toggle('lockScroll', true, 'behavior'), toggle('focusTrap', true, 'behavior'), toggle('returnFocus', true, 'behavior'), toggle('keepMounted', false, 'behavior'), toggle('preventClose', false, 'behavior')] }
  if (id === 'tone-picker') return { ...base, component: 'TonePicker', family: 'misc', note: 'Выберите тон мышью или стрелками. Палитра передаётся через options.', docs: 'v-model: TonePickerValue. Пропсы: label, options: readonly TonePickerOption[], disabled, readonly. У каждой опции есть value, label и необязательный disabled. Это семантические тоны, без смешанных цветов; null означает отсутствие выбранного тона. Свойств size и radius у компонента нет.', controls: [select('value', 'accent', ['white', 'blue', 'accent', 'green', 'yellow', 'red'], 'content', false), text('label', 'Тон'), select('palette', 'all', ['all', 'brand', 'status'], 'content', false), { ...toggle('disableRed', false, 'behavior'), prop: false }, toggle('disabled'), toggle('readonly')] }
  if (id === 'switcher' || id === 'checkbox') return {
    ...base, component: id === 'checkbox' ? 'Checkbox' : 'Switch', family: 'misc',
    controls: [{ ...toggle('value', true, 'content'), prop: false }, text('label', 'Уведомления'),
      ...(id === 'checkbox' ? [{ ...select('variant', 'outline', []), options: [
        { value: 'outline', label: 'Контур' }, { value: 'bounce', label: 'Bounce' },
      ] }] : []), toggle('disabled')],
  }
  if (id === 'radio') return {
    ...base, component: 'Radio', family: 'misc',
    controls: [valueText('email'), text('label', 'Уведомления'), toggle('disabled')],
  }
  if (id === 'feedback') return { ...base, component: 'Badge / Alert', family: 'misc', docs: 'Badge — компонент Vue; Alert — CSS-примитив с подходящей семантической разметкой. Оба используют общие семантические тона.', controls: [select('control', 'badge', ['badge', 'alert'], 'content', false), text('text', 'Изменения сохранены', 'content', false), text('title', 'Всё готово', 'content', false), tone(), toggle('icon', true, 'appearance')] }
  if (id === 'cards') return { ...base, component: 'Card', family: 'misc', docs: 'Card — CSS-примитив для группировки содержимого, а не отдельный экспортируемый Vue-компонент. Используйте palm-ui-card с семантической HTML-разметкой.', controls: [text('title', 'Palm UI', 'content', false), text('description', 'Общие компоненты для продуктов команды.', 'content', false), text('badge', 'В работе', 'content', false), text('action', 'Отслеживать', 'content', false), tone(), toggle('following', false, 'state'), toggle('showAvatar', true, 'appearance')] }
  if (id === 'dropdown-menu') return {
    ...base, component: 'DropdownMenu', family: 'dropdown-menu',
    note: '',
    docs: 'Передайте группы в groups и обработайте событие select. activation="context" открывает меню по правому клику. Для внешнего элемента отключите встроенную кнопку через :trigger="false" и передайте ссылку на меню директиве v-dropdown-menu.',
    controls: [text('label', 'Действия'), select('align', 'start', ['start', 'center', 'end']),
      { ...select('activation', 'click', [], 'behavior'), label: 'Открытие меню', options: [
        { value: 'click', label: 'Обычный клик' }, { value: 'context', label: 'Правый клик' },
      ] }, select('api', 'component', ['component', 'directive'], 'behavior', false), toggle('disabled', false, 'state')],
  }
  if (id === 'breadcrumb') return { ...base, component: 'Breadcrumb', family: 'breadcrumb', note: 'Путь из ссылок, заменяемых разделителей и текущей страницы.', docs: 'Составной API: Breadcrumb, List, Item, Link, Page, Separator и Ellipsis. Для RouterLink передайте компонент в as у BreadcrumbLink. Текущий пункт — текст с aria-current="page". Направление LTR; меню является отдельной композицией.', controls: [text('home', 'Главная', 'content', false), text('section', 'Компоненты', 'content', false), text('page', 'Breadcrumb', 'content', false), text('label', 'Хлебные крошки'), select('variant', 'basic', ['basic', 'collapsed', 'dropdown'], 'appearance', false), select('separator', 'chevron', ['chevron', 'slash', 'dot'], 'appearance', false)] }
  if (id === 'tabs') return { ...base, component: 'Tabs', family: 'misc', docs: 'Четыре варианта: underline, pill, segmented и segmented-flush без внешней рамки и внутреннего зазора. Один индикатор плавно меняет положение и ширину. Стрелки, Home и End переключают вкладки с пропуском недоступных.', controls: [valueText('overview'), text('label', 'Вкладки проекта'), text('first', 'Обзор', 'content', false), text('second', 'Настройки', 'content', false), text('third', 'История', 'content', false), text('text', 'Всё важное о вашем проекте.', 'content', false), select('variant', 'underline', ['underline', 'pill', 'segmented', 'segmented-flush']), size(), toggle('fullWidth', false, 'appearance'), toggle('animateContent', true, 'behavior'), toggle('disableLast', false, 'state')] }
  if (id === 'top-menu') return { ...base, component: 'NavMenu', family: 'navigation', docs: 'Навигация с общей или отдельными панелями, мегаменю, группами и внешними ссылками. На узком контейнере — мобильное меню с раскрывающимися разделами. Содержимое расширяется типизированными слотами.', note: 'Откройте раздел мышью или стрелкой вниз. Escape закрывает панель и возвращает фокус.', controls: [text('brand','palm.','content',false),text('action','Начать','content',false),text('label','Основная навигация'),valueText('inputs'),text('currentPath',''),select('indicator','pill',['pill','underline','underline-reveal','none']),{...select('underlineOrigin','center',['left','center','right']),visibleWhen:{key:'indicator',value:'underline-reveal'}},select('size','md',['sm','md']),select('align','start',['start','center','end']),{...select('layout','featured',['list','grid','featured'],'content',false),help:'Оформление панели «Продукт».'},select('listStyle','icons',['plain','icons','cards','bulleted','numbered'],'content',false),toggle('viewport',true,'appearance'),toggle('showActions',true,'content'),toggle('defaultMobileOpen',false,'state'),toggle('modal',true,'behavior'),number('mobileBreakpoint',600),number('delayDuration',150),number('skipDelayDuration',300)] }
  return { ...base, component: id === 'colors' ? 'Color system' : 'Typography', family: 'foundation', note: id === 'colors' ? 'Нажмите на цвет, чтобы скопировать CSS-переменную.' : 'Шкала типографики и токены текста Palm UI.', controls: [] }
}

export function definitionFor(id: string): PlaygroundDefinition {
  const definition = baseDefinition(id)
  if (!supportsNative(id)) return definition
  return { ...definition, controls: [{ ...select('renderer', 'vue', [], 'behavior', false), label: 'Реализация', options: [{value:'vue',label:'Vue'},{value:'vanilla',label:'Vanilla JS'}] }, ...definition.controls] }
}

export function defaultsFor(definition: PlaygroundDefinition): PlaygroundValues {
  return Object.fromEntries(definition.controls.map(field => [field.key, Array.isArray(field.initial) ? [...field.initial] : field.initial]))
}
