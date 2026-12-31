import { engineExampleCode } from './engineExampleCode'
import routeLoadingSource from './useRouteLoading.ts?raw'
import type { PlaygroundDefinition, PlaygroundValues, PreviewEnvironment, PropValue } from './types'
import type { GalleryLanguage } from '../../data/galleryPreferences'
import { inputCounterMode, inputLengthLimit, visibleControls, tonePickerOptions } from './controls'
import { dropdownExampleGroups, dropdownExampleIconNames } from './dropdownExample'
import { navMenuExample, navMenuLabels } from './navMenuExample'
import { choiceChipsExample } from './choiceChipsExample'
import { categoryPickerLabels, categoryPickerOptions } from './categoryPickerExample'
import { exampleDate, exampleDays, exampleSlots } from './bookingExample'
import { checklistExample, checklistLabels, consentExample, consentLabels, tourExample, tourLabels } from './feedbackExample'
import { passwordInputLabels } from './passwordInputExample'
import { emailExampleLabels, otpExampleLabels } from './formExampleLabels'
import { exampleFilterLabels, exampleOperatorLabels, filterExampleFields, filterExampleRows, initialFilter } from './dataFiltersExample'
import { localizedAccordionExample } from './disclosureExample'
import { selectDemoLoaderSource, selectExample, selectExampleLabels, selectedParticipants } from './selectExample'
import { countrySelectValue, suggestedTimeZones, timeZoneExampleDate } from './locationSelectExample'
import { videoEmbedExample } from './videoEmbedExample'
import { publicationDetails, videoCardLabels } from './videoCardExample'
import { videoPlaylistExample, videoPlaylistItems } from './videoPlaylistExample'
import { posterImages, posterSetup } from './imageColorRevealExample'
import { expandingGalleryExample } from './expandingGalleryExample'
import { carouselLabel, carouselLabels, carouselSettings, localizedCarouselItems } from './carouselExample'
import { searchCards, searchCatalog, searchScopes } from './searchInputExample'
import searchResultGroupStyles from './searchResultGroups.css?raw'
import lazyTreeStyles from './lazyTreeDemo.css?raw'
import { calendarMode, dateSelectionCode, datePickerOptions, datePickerValue, periodPickerOptions, periodPickerValue, timePickerOptions, timePickerValue } from './datePickerExample'
import { avatarGroupExample } from './avatarExample'
import { profileCardPhoto, profileCardStats } from './profileCardExample'
import { tableExampleColumnOptions, tableExampleRows } from './tableExample'
import { localizedLinkPreviewLabels } from './linkExample'
import { localizedTagInputLabels, tagInputItems } from './tagInputExample'
import { timelineExample, timelineExampleLabels, treeDemoNodesSource, treeDemoLoaderSource, treeExampleLabels } from './structureExample'
import { pollExampleLabels, pollOptions, pollQuestion } from './pollExample'
import { localizedFileUploadLabels } from './fileUploadExample'
import { nativeOverlayOptions, overlayCloseLabel } from './overlayExample'
const js = (value: unknown) => JSON.stringify(value, null, 2)?.replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029') ?? 'null'
const html = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const kebab = (key: string) => key.replace(/[A-Z]/g, char => `-${char.toLowerCase()}`)
function nativeOverlayCode(id: string, values: PlaygroundValues, t: (message: string) => string): string {
  const options = nativeOverlayOptions(id, values, t)
  return [
    "import '@palmui/tokens/palm.css'",
    "import '@palmui/styles/index.css'",
    "import '@palmui/modal/styles.css'",
    "import { mountModalHost } from '@palmui/modal'",
    '',
    "const host = mountModalHost(document.body)",
    "const trigger = document.createElement('button')",
    "trigger.type = 'button'",
    "trigger.className = 'palm-ui-button palm-ui-button--primary'",
    'trigger.textContent = ' + js(String(values.trigger ?? '')),
    '',
    "let input",
    "function render(content) {",
    "  const label = document.createElement('label')",
    "  label.className = 'palm-ui-field'",
    "  const caption = document.createElement('span')",
    "  caption.className = 'palm-ui-field__label'",
    '  caption.textContent = ' + js(t('Название')),
    "  input = document.createElement('input')",
    "  input.className = 'palm-ui-input'",
    "  input.value = 'Palm Studio'",
    "  label.append(caption, input)",
    "  content.append(label)",
    "}",
    "function renderFooter(footer, { close, cancel }) {",
    "  const save = document.createElement('button')",
    "  save.type = 'button'",
    "  save.className = 'palm-ui-button palm-ui-button--primary'",
    '  save.textContent = ' + js(t('Сохранить')),
    "  save.onclick = () => close(input.value)",
    "  const dismiss = document.createElement('button')",
    "  dismiss.type = 'button'",
    "  dismiss.className = 'palm-ui-button palm-ui-button--secondary'",
    '  dismiss.textContent = ' + js(t('Отмена')),
    "  dismiss.onclick = () => cancel()",
    "  footer.append(dismiss, save)",
    "}",
    '',
    'const options = ' + js(options),
    'let handle',
    'trigger.onclick = async () => {',
    '  if (handle) { handle.focus(); return }',
    '  handle = host.service.open({',
    '    ...options, render, renderFooter,',
    ...(values.preventClose ? ['    beforeClose: () => false,'] : []),
    '  })',
    '  try { console.log(await handle.closed) } finally { handle = undefined }',
    '}',
    'document.body.append(trigger)',
    '',
    '// On teardown: host.destroy(); trigger.remove()',
  ].join('\n')
}

/** Keep shared CSS first and avoid repeated side-effect imports in copied SFCs. */
function standaloneStyles(script: string, required: readonly string[]): string {
  const styles = new Set(required)
  const rest = script.replace(/^import ['"]([^'"]+\.css)['"];?\s*$/gm, (_, path: string) => {
    styles.add(path)
    return ''
  })
  return [...styles].map(path => "import '" + path + "'").join('\n') + '\n' + rest.trimStart()
}

/** Export a small, standalone example, not the playground implementation. */
export function exampleCode(definition: PlaygroundDefinition, values: PlaygroundValues, t: (message: string) => string = message => message, language: GalleryLanguage = 'ru', previewRadius?: PreviewEnvironment['radius']): string {
  const engineCode = engineExampleCode(definition.id, values, 'vue')
  if (engineCode !== undefined) return engineCode
  if (definition.family === 'overlay' && values.renderer === 'vanilla') return nativeOverlayCode(definition.id, values, t)
  const imports = new Set<string>(), vue = new Set<string>(), declarations: string[] = []
  const id = definition.id, str = (key: string) => String(values[key] ?? '')
  const activeKeys = new Set(visibleControls(definition, values).map(field => field.key))
  function attrs(keys: string[]) { return keys.flatMap(key => {
    if (!activeKeys.has(key)) return []
    const value = values[key]; if (value === null || value === undefined || value === '') return []
    return [typeof value === 'string' ? `${kebab(key)}="${html(value)}"` : `:${kebab(key)}='${html(js(value))}'`]
  }).join(' ') }
  function model(initial: PropValue = values.value ?? null) {
    vue.add('shallowRef')
    const type = id === 'tone-picker' ? 'TonePickerValue' : definition.family === 'select' ? 'SelectModelValue' : id === 'numbers' || id === 'currency' ? 'number | null' : typeof initial === 'boolean' ? 'boolean' : 'string'
    if (type === 'SelectModelValue') imports.add('type SelectModelValue')
    if (type === 'TonePickerValue') imports.add('type TonePickerValue')
    declarations.push(`const value = shallowRef<${type}>(${js(initial)})`)
    return 'v-model="value"'
  }
  function component(name: string, keys: string[], binding = '', content?: string) {
    imports.add(name)
    const opening = [name, binding.trim(), attrs(keys)].filter(Boolean).join(' ')
    return content === undefined ? `<${opening} />` : `<${opening}>${content}</${name}>`
  }
  const meta = ['label', 'hint', 'error', 'required', 'readonly', 'disabled', 'appearance', 'size']
  const stepperLabels = `decrement-label="${html(t('Уменьшить значение'))}" increment-label="${html(t('Увеличить значение'))}"`
  const steps = ['steppers', 'step', 'largeStep', 'min', 'max', 'holdToRepeat']
  let template = '', extraImports = '', extraStyles = ''
  if (definition.family === 'timeline') {
    imports.add('type TimelineEvent')
    declarations.push(`const items: TimelineEvent[] = ${js(values.empty ? [] : timelineExample(t))}`)
    const locale = language === 'en' ? ' locale="en" :labels="labels"' : ''
    if (locale) declarations.push(`const labels = ${js(timelineExampleLabels(t))}`)
    template = component('Timeline', ['variant', 'timePosition', 'groupByDay', 'stickyDays', 'loading'], `:items="items"${locale}`)
  } else if (definition.family === 'tree-view') {
    imports.add('type TreeNode')
    declarations.push(`const items: TreeNode[] = ${treeDemoNodesSource(values, t)}`)
    const bindings = [':items="items"']
    if (language === 'en') { declarations.push(`const labels = ${js(treeExampleLabels(t))}`); bindings.push(':labels="labels"') }
    if (values.lazyLoad === true) { imports.add('type TreeLoadContext'); declarations.push(treeDemoLoaderSource(t, true)); bindings.push(':load-children="loadChildren"') }
    if (values.virtualized === true) bindings.push(':virtual="{ height: 320 }"')
    if (values.virtualized === true && values.lazyLoad === true) {
      bindings.push('class="lazy-tree-demo"')
      extraStyles = lazyTreeStyles.trim()
    }
    template = component('TreeView', ['label', 'selectionMode', 'searchable'], bindings.join(' '))
  } else if (definition.family === 'link') {
    declarations.push(`const label = ${js(str('text'))}`)
    const bindings = values.newTab === true ? ['target="_blank"'] : []
    if (values.preview === true && language === 'en') {
      declarations.push(`const previewLabels = ${js(localizedLinkPreviewLabels(t))}`)
      bindings.push(':preview-labels="previewLabels"')
    }
    template = component('Link', ['href', 'variant', 'underline', 'underlineStyle', 'external', 'preview'], bindings.join(' '), '{{ label }}')
  } else if (definition.family === 'pagination') {
    vue.add('shallowRef')
    declarations.push(`const page = shallowRef(${js(Number(values.page ?? 1))})`)
    const bindings = ['v-model="page"', `:total="${js(Number(values.total ?? 0))}"`]
    if (language === 'en') {
      declarations.push(`const labels = ${js({
        navigation: t('Страницы'), previous: t('Назад'), next: t('Далее'), page: t('Страница'), of: t('из'),
      })}`)
      bindings.push(':labels="labels"')
    }
    template = component('Pagination', ['variant', 'animated', 'disabled', 'showPrevious', 'showNext'], bindings.join(' '))
  } else if (definition.family === 'date-picker') {
    const time = id === 'time-picker'
    const period = id === 'period-picker'
    const mode = calendarMode(values)
    const dateOptions = datePickerOptions(values, language)
    const timeOptions = timePickerOptions(values, language)
    const periodOptions = periodPickerOptions(values, language)
    const valueCode = time ? js(timePickerValue(str('value'), timeOptions))
      : period ? js(periodPickerValue(str('value'), periodOptions))
        : dateSelectionCode(datePickerValue(str('value'), dateOptions))
    if (mode === 'range') imports.add('type CalendarRange')
    vue.add('shallowRef')
    declarations.push(`const value = shallowRef<${time || period ? 'string | null' : mode === 'range' ? 'CalendarRange' : mode === 'multiple' ? 'readonly Date[]' : 'Date | null'}>(${valueCode})`)
    if (!time && !period && (dateOptions.minDate || dateOptions.maxDate)) {
      const { minDate, maxDate, ...otherOptions } = dateOptions
      const bounds = [minDate && `  minDate: ${dateSelectionCode(minDate)}`, maxDate && `  maxDate: ${dateSelectionCode(maxDate)}`].filter(Boolean)
      declarations.push(`const options = ${js(otherOptions).slice(0, -2)},\n${bounds.join(',\n')}\n} as const`)
    } else {
      declarations.push(`const options = ${js(time ? timeOptions : period ? periodOptions : dateOptions)} as const`)
    }
    template = component(definition.component, ['label', 'format', 'appearance', 'size'], 'v-model="value" :options="options"')
  } else if (definition.family === 'booking') {
    vue.add('shallowRef')
    if (id === 'time-slot-picker') {
      declarations.push(`const value = shallowRef<string | null>(${js(str('value') || null)})`, `const slots = ${js(exampleSlots)}`)
      template = component('TimeSlotPicker', ['label', 'variant', 'layout', 'columns', 'disabled', 'required'],
        `v-model="value" :slots="slots" empty-label="${html(t('Нет доступных слотов'))}" unavailable-label="${html(t('Недоступно'))}"`)
    } else {
      imports.add('type AppointmentRequest')
      imports.add('type AppointmentSelection')
      vue.add('watch')
      declarations.push(
        `const selection = shallowRef<AppointmentSelection | null>({ date: ${js(exampleDate)}, slotId: null })`,
        `const days = ${js(exampleDays)}`,
        'const result = shallowRef<AppointmentRequest>()',
        'watch(selection, () => { result.value = undefined })',
      )
      template = component('AppointmentBooking', ['view', 'showConfirm', 'disabled', 'pending', 'error'],
        `v-model="selection" :days="days" locale="${language}" :week-starts-on="${values.weekStartsOn === '0' ? 0 : 1}" @confirm="result = $event"`)
        + `\n<p v-if="result" role="status">${html(t('Выбрано'))} {{ result.date }} · {{ result.slot.label }}</p>`
    }
  } else if (id === 'table') {
    imports.add('Avatar')
    imports.add('type DropdownMenuGroup')
    imports.add('type TableBulkActionsOptions')
    imports.add('type TableColumn')
    imports.add('type TableRowAction')
    imports.add('type TableRowKey')
    imports.add('IconButton')
    extraImports = "import { IconPencil, IconTrash } from '@tabler/icons-vue'\n"
    vue.add('shallowRef')
    const locale = language === 'ru' ? 'ru-RU' : 'en-US'
    const columnLines = tableExampleColumnOptions.map(column => {
      const fields = Object.entries({ ...column, label: t(column.label),
        ...('headerAriaLabel' in column ? { headerAriaLabel: t(column.headerAriaLabel) } : {}),
      }).map(([key, value]) => `${key}: ${js(value)}`)
      const value = column.key === 'actions' ? '() => null' : `row => row.${column.key}`
      return `  { ${fields.join(', ')}, value: ${value} }`
    })
    declarations.push(
      `const rows = ${js(tableExampleRows(locale, t))}`,
      `const columns: TableColumn<(typeof rows)[number]>[] = [\n${columnLines.join(',\n')}\n]`,
      `const caption = ${js(str('caption').trim() || t('Сотрудники'))}`,
      `const emptyText = ${js(t('Нет данных'))}`,
      `const locale = ${js(locale)}`,
      `const selectAllLabel = ${js(t('Выбрать все видимые строки'))}`,
      `const selectRow = (row: (typeof rows)[number]) => ${js(t('Выбрать {name}'))}.replace('{name}', row.name)`,
      `const bulkLabel = ${js(t('Действия с выбранными строками'))}`,
      `const clearLabel = ${js(t('Снять выбор'))}`,
      `const selectedLabel = (count: number) => ${js(t('Выбрано: {count}'))}.replace('{count}', String(count))`,
      `const editLabel = (name: string) => ${js(t('Редактировать {name}'))}.replace('{name}', name)`,
      `const removeLabel = (name: string) => ${js(t('Удалить {name}'))}.replace('{name}', name)`,
      `const bulkOptions: TableBulkActionsOptions = ${js({
        position: values.bulkActionsPosition,
        align: values.bulkActionsAlign,
        showClear: values.showBulkClear,
      })}`,
      'const selected = shallowRef<readonly TableRowKey[]>([])',
      `const rowMenu: DropdownMenuGroup[] = [
  { id: 'edit', items: [{ id: 'edit', label: ${js(t('Редактировать'))}, icon: IconPencil }] },
  { id: 'remove', items: [{ id: 'remove', label: ${js(t('Удалить'))}, icon: IconTrash, danger: true }] },
]`,
      "const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' })",
      "const time = new Intl.DateTimeFormat(locale, { timeStyle: 'short', timeZone: 'UTC' })",
      'const amount = new Intl.NumberFormat(locale)',
      "const emit = defineEmits<{ edit: [row: (typeof rows)[number]]; remove: [row: (typeof rows)[number]]; 'bulk-hide': [keys: readonly TableRowKey[]]; 'bulk-remove': [keys: readonly TableRowKey[]] }>()",
      `function onRowAction({ row, item }: TableRowAction<(typeof rows)[number]>) {
  if (item.id === 'edit') emit('edit', row)
  if (item.id === 'remove') emit('remove', row)
}`,
    )
    imports.add('Button')
    template = component('Table', ['striped', 'gridLines', 'modifierRowSelection'], `selectable v-model:selected-keys="selected" :row-menu="() => rowMenu" @row-action="onRowAction" :select-all-label="selectAllLabel" :row-selection-label="selectRow" :bulk-actions-label="bulkLabel" :clear-selection-label="clearLabel" :selected-count-label="selectedLabel" :bulk-actions-options="bulkOptions" :caption="caption" :columns="columns" :rows="${values.empty ? '[]' : 'rows'}" :row-key="row => row.id" :locale="locale" :empty-text="emptyText"`, `
  <template #bulk-actions="{ selectedKeys, pending }">
    <Button size="sm" variant="secondary" :disabled="pending" @click="emit('bulk-hide', selectedKeys)">${html(t('Скрыть'))}</Button>
    <Button size="sm" variant="danger" :disabled="pending" @click="emit('bulk-remove', selectedKeys)">${html(t('Удалить'))}</Button>
  </template>
  <template #cell-name="{ row }">
    <span class="employee"><Avatar :name="row.name" :src="row.avatar" size="sm" aria-hidden="true" />
      <span>{{ row.name }}<br/><small>{{ row.role }}</small></span></span>
  </template>
  <template #cell-email="{ row }">{{ row.email }}<br/><small>{{ row.phone }}</small></template>
  <template #cell-registered="{ row }">{{ date.format(new Date(row.registered)) }}<br/><small>{{ time.format(new Date(row.registered)) }}</small></template>
  <template #cell-countryName="{ row }">{{ row.countryName }}<br/><small>{{ row.city }}</small></template>
  <template #cell-salary="{ row }">{{ amount.format(row.salary) }}<br/><small>USD</small></template>
  <template #cell-actions="{ row }">
    <IconButton size="sm" variant="ghost" effect="scale-fill" :label="editLabel(row.name)" @click="emit('edit', row)"><IconPencil :size="16" /></IconButton>
    <IconButton size="sm" variant="ghost" effect="scale-fill" :label="removeLabel(row.name)" @click="emit('remove', row)"><IconTrash :size="16" /></IconButton>
  </template>
`)
    extraStyles = '.employee { display: flex; align-items: center; gap: var(--palm-space-2); }'
  } else if (id === 'profile-card') {
    vue.add('shallowRef')
    imports.add('type ProfileCardStat')
    declarations.push(`const saved = shallowRef(${values.saved === true})`, `const stats: ProfileCardStat[] = ${js(profileCardStats(str, t))}`)
    const photo = html(profileCardPhoto(str('imageSrc')))
    const labels = language === 'en' ? ' contact-label="Get in touch" save-label="Save profile" verified-label="Verified profile"' : ''
    template = component('ProfileCard', ['name', 'description', 'verified'], `v-model:saved="saved" image-src="${photo}" :stats="stats"${labels}`)
  } else if (id === 'avatar') {
    template = component('Avatar', ['name', 'src', 'fallback', 'size', 'shape', 'tone'])
  } else if (id === 'avatar-group') {
    imports.add('type AvatarGroupItem')
    declarations.push(`const items: AvatarGroupItem[] = ${js(avatarGroupExample(t))}`)
    if (language === 'en') declarations.push(`const moreLabel = (count: number) => ${js(t('Ещё {count}'))}.replace('{count}', String(count))`)
    template = component('AvatarGroup', ['label', 'max', 'size', 'shape', 'layout'], `:items="items"${language === 'en' ? ' :more-label="moreLabel"' : ''}`)
  } else if (definition.family === 'feedback-component') {
    if (id === 'progress') {
      template = component('Progress', ['max', 'variant', 'size', 'tone', 'label', 'showValue', 'buffer', 'segments'],
        `:value="${values.indeterminate ? 'null' : js(values.value)}"`)
    } else if (id === 'spinner') {
      template = component('Spinner', ['label', 'variant', 'size', 'tone', 'active', 'speed', 'delay'])
    } else if (id === 'route-progress') {
      imports.add('Button')
      declarations.push(routeLoadingSource.replace('export function ', 'function '), 'const { loading, setLoading } = useRouteLoading()')
      template = component('RouteProgress', ['label', 'value', 'delay', 'finishDelay', 'tone'], 'v-model:active="loading"')
        + `\n<div ref="commands">
  <Button :disabled="loading" @click="setLoading(true)">${html(t('Начать загрузку'))}</Button>
  <Button :disabled="!loading" @click="setLoading(false)">${html(t('Завершить загрузку'))}</Button>
</div>`
    } else if (id === 'tour') {
      vue.add('shallowRef')
      imports.add('Button')
      declarations.push('const open = shallowRef(false)', 'const step = shallowRef(0)', `const steps = ${js(tourExample(t))}`, `const labels = ${js(tourLabels(t))}`)
      template = `<Button id="tour-example-search">${html(t('Поиск'))}</Button>\n<Button id="tour-example-create">${html(t('Новый проект'))}</Button>\n<Button @click="step = 0; open = true">${html(t('Начать тур'))}</Button>\n`
        + component('Tour', ['progress', 'spotlightPadding'], 'v-model="open" v-model:step="step" :steps="steps" :labels="labels"')
    } else if (id === 'cookie-consent') {
      vue.add('shallowRef')
      imports.add('Button')
      imports.add('type ConsentSelection')
      declarations.push('const consent = shallowRef<ConsentSelection | null>(null)', 'const settings = shallowRef(false)',
        `const categories = ${js(consentExample(t))}`, `const labels = ${js(consentLabels(t))}`)
      template = component('CookieConsent', ['variant', 'position', 'policyHref', 'version', 'storageKey'], 'v-model="consent" v-model:settings="settings" :categories="categories" :labels="labels"')
        + `\n<Button v-if="consent !== null" @click="settings = true">${html(t('Настройки cookie'))}</Button>`
    } else if (id === 'setup-checklist') {
      vue.add('shallowRef')
      imports.add('type SetupChecklistItem')
      extraImports = "import { IconBell, IconFolderPlus, IconUser, IconUsers } from '@tabler/icons-vue'\n"
      declarations.push(
        "const completed = shallowRef<readonly string[]>(['profile'])",
        'const icons = { profile: IconUser, team: IconUsers, project: IconFolderPlus, notifications: IconBell }',
        `const tasks = ${js(checklistExample(t))} satisfies (Omit<SetupChecklistItem, 'id' | 'icon'> & { id: keyof typeof icons })[]`,
        'const items = tasks.map(task => ({ ...task, icon: icons[task.id] }))',
        `const labels = ${js(checklistLabels(t))}`,
        'function completeTask(item: SetupChecklistItem) {\n  if (!completed.value.includes(item.id)) completed.value = [...completed.value, item.id]\n}',
      )
      template = component('SetupChecklist', ['title', 'description', 'variant', 'collapsible', 'dismissible'],
        'v-model="completed" :items="items" :labels="labels" @action="completeTask" @secondary-action="completeTask"')
    } else if (id === 'comment-subscription-button') {
      template = component('CommentSubscriptionButton', ['label', 'pending', 'disabled', 'animate'], model())
    } else {
      vue.add('shallowRef')
      imports.add('Button')
      const count = typeof values.count === 'number' && Number.isFinite(values.count) ? Math.max(0, Math.floor(values.count)) : 0
      declarations.push(`const count = shallowRef(${js(count)})`)
      template = component('NotificationBell', ['label', 'max', 'size', 'tone', 'animate', 'disabled'], `:count="count" unread-label="${html(t('непрочитанных'))}" @click="count++"`)
        + `\n<Button @click="count++">${html(t('Новое уведомление'))}</Button>`
    }
  } else if (id === 'data-filters') {
    extraImports += "import '@palmui/forms/styles.css'\nimport '@palmui/select/styles.css'\nimport '@palmui/popover/styles.css'\nimport '@palmui/modal/styles.css'\nimport '@shelamkoff/date-picker/style.css'\n"
    vue.add('computed')
    vue.add('shallowRef')
    imports.add('type FilterExpression')
    imports.add('type FilterField')
    imports.add('compileFilter')
    declarations.push(
      `const fields = ${js(filterExampleFields(t))} satisfies FilterField[]`,
      `const initialFilter: FilterExpression = ${js(initialFilter)}`,
      'const filter = shallowRef<FilterExpression>(initialFilter)',
      `const rows = ${js(filterExampleRows(t))}`,
      'const filteredRows = computed(() => rows.filter(compileFilter(filter.value, fields, (row, field) => row[field as keyof typeof row])))',
      `const labels = { ...${js(exampleFilterLabels(t))}, results: (count: number) => ${js(t('Результатов'))} + ' ' + count }`,
      `const operatorLabels = ${js(exampleOperatorLabels(t))}`,
    )
    if (values.showViews === true) declarations.push(`const views = [{ id: 'popular', label: ${js(t('Популярные'))}, filter: initialFilter }]`)
    const bindings = ['v-model="filter"', ':fields="fields"', ':labels="labels"', ':operator-labels="operatorLabels"', `locale="${language === 'en' ? 'en-US' : 'ru-RU'}"`]
    if (values.showViews === true) bindings.push(':views="views"')
    if (values.showResultCount === true) bindings.push(':result-count="filteredRows.length"')
    template = component('DataFilters', ['variant', 'applyMode', 'size', 'radius', 'maxChips', 'allowOr', 'allowGroups', 'responsive', 'disabled', 'loading'], bindings.join(' '))
      + '\n<ul><li v-for="row in filteredRows" :key="row.title">{{ row.title }}</li></ul>'
  } else if (id === 'tag-input') {
    extraImports += "import '@palmui/forms/styles.css'\nimport '@palmui/popover/dropdown-menu.css'\n"
    vue.add('shallowRef')
    declarations.push(`const tags = shallowRef<readonly string[]>(${js(tagInputItems(values.value))})`)
    const bindings = ['v-model="tags"']
    const suggestions = tagInputItems(values.suggestions)
    if (suggestions.length) {
      declarations.push(`const suggestions = ${js(suggestions)}`)
      bindings.push(':suggestions="suggestions"')
    }
    if (language === 'en') {
      declarations.push(`const labels = ${js(localizedTagInputLabels(t))}`)
      bindings.push(':labels="labels"')
    }
    template = component('TagInput', [...meta, 'placeholder', 'max', 'chipVariant', 'backspace', 'editable', 'clearable',
      'addOnBlur', 'addOnPaste', 'allowDuplicates', 'restrictToSuggestions', 'openOnFocus'], bindings.join(' '))
  } else if (id === 'input-group') {
    const binding = model(str('value'))
    const start = str('start'), end = str('end')
    const icons: string[] = []
    imports.add('Input')
    let leading = '', trailing = ''
    if (start === 'select') {
      imports.add('Select')
      imports.add('type SelectModelValue')
      declarations.push("const protocol = shallowRef<SelectModelValue>('https://')",
        "const protocols = ['https://', 'http://'].map(value => ({ value, label: value }))")
      leading = `  <template #start="{ disabled, readonly }">\n    <Select v-model="protocol" :options="protocols" aria-label="${html(t('Протокол'))}" list-aria-label="${html(t('Список опций'))}" :disabled="disabled || readonly" :searchable="false" :clearable="false" :toggle-select="false" />\n  </template>\n`
    } else if (start === 'text' || start === 'icon') {
      if (start === 'icon') icons.push('IconLink')
      leading = `  <template #start><span class="palm-ui-input-group__addon">${start === 'icon' ? '<IconLink :size="16" aria-hidden="true" />' : 'https://'}</span></template>\n`
    }
    if (end === 'clear') {
      icons.push('IconX')
      vue.add('useTemplateRef')
      declarations.push("const input = useTemplateRef<InstanceType<typeof Input>>('input')", "function clear() {\n  value.value = ''\n  input.value?.focus()\n}")
      trailing = `  <template #end="{ disabled, readonly }">\n    <button type="button" class="palm-ui-input-group__action" aria-label="${html(t('Очистить'))}" :disabled="disabled || readonly || !value" @click="clear"><IconX :size="16" aria-hidden="true" /></button>\n  </template>\n`
    } else if (end === 'text') {
      trailing = '  <template #end><span class="palm-ui-input-group__addon">:443</span></template>\n'
    }
    if (icons.length) extraImports = `import { ${icons.join(', ')} } from '@tabler/icons-vue'\n`
    template = component('InputGroup', [...meta, 'showDividers'], '', `\n${leading}  <template #default="{ id, describedBy, invalid, required, disabled, readonly }">\n    <Input :id="id" ${binding}${end === 'clear' ? ' ref="input"' : ''} ${attrs(['placeholder'])} :required="required" :disabled="disabled" :readonly="readonly" :aria-describedby="describedBy" :aria-invalid="invalid" />\n  </template>\n${trailing}`)
  } else if (definition.family === 'location-select') {
    extraImports += "import '@palmui/select/styles.css'\n"
    const country = id === 'country-select'
    vue.add('shallowRef')
    if (country) imports.add('type PhoneCountry')
    declarations.push(`const value = shallowRef<${country ? 'PhoneCountry' : 'string'} | null>(${js(country ? countrySelectValue(str('value')) : str('value').trim() || null)})`)
    const date = country ? undefined : timeZoneExampleDate(str('date'))
    if (date) declarations.push(`const date = new Date(${js(date.toISOString())})`)
    const suggested = !country && values.showSuggested === true
    if (suggested) declarations.push(`const suggestedZones = ${js(suggestedTimeZones)}`)
    template = component(definition.component, [
      'label', 'placeholder', 'appearance', 'size', 'prefix', 'clearable', 'required', 'disabled', 'error',
      ...(country ? ['showFlag', 'showCountryCode', 'showCallingCode'] : ['groupBy', 'searchable', 'showOffset', 'showTime', 'detect']),
    ], `v-model="value" locale="${language}"${date ? ' :date="date"' : ''}${suggested ? ' :suggested-zones="suggestedZones"' : ''}`)
  } else if (id === 'color-picker') {
    vue.add('shallowRef')
    declarations.push(`const value = shallowRef<string | null>(${js(str('value') || null)})`)
    const radius = previewRadius ? ` radius="${previewRadius}"` : ''
    template = component('ColorPicker', ['label', 'appearance', 'size', 'clearable', 'readonly', 'disabled'], `v-model="value" locale="${language}"${radius}`)
  } else if (id === 'video-card') {
    const source = str('src').trim()
    const target = source ? attrs(['src', 'playback', 'mode', ...(str('provider') === 'auto' ? [] : ['provider'])])
      : `href="${html(videoPlaylistItems[0].src)}"`
    const isPublication = values.variant === 'publication'
    const publication = isPublication ? publicationDetails(values) : undefined
    if (source) declarations.push(`const labels = ${js(videoCardLabels(t))}`)
    if (publication) declarations.push(`const publication = ${js(publication)}`)
    const binding = `title="${html(str('title'))}" ${target}${source ? ' :labels="labels"' : ''}${publication ? ' :publication="publication"' : ''}`
    template = component('VideoCard', ['thumbnail', 'description', 'duration', 'layout', 'variant'], binding)
  } else if (id === 'video-embed') {
    imports.add('VideoEmbed')
    declarations.push(`const video = ${js(videoEmbedExample(values))} as const`)
    template = '<VideoEmbed v-bind="video" />'
  } else if (id === 'video-playlist') {
    const { items, modelValue, ...options } = videoPlaylistExample(values)
    imports.add('VideoPlaylist')
    imports.add('type VideoPlaylistItem')
    vue.add('shallowRef')
    declarations.push(`const items: VideoPlaylistItem[] = ${js(items)}`)
    declarations.push(`const value = shallowRef(${js(modelValue)})`)
    declarations.push(`const options = ${js(options)} as const`)
    template = '<VideoPlaylist v-model="value" :items="items" v-bind="options" />'
  } else if (id === 'image-color-reveal') {
    declarations.push('// ' + t(posterSetup), `const image = ${js(posterImages[0])}`)
    template = component('ImageColorReveal', ['animate'], 'v-bind="image"')
  } else if (id === 'expanding-gallery') {
    const example = expandingGalleryExample(values, t)
    imports.add('type ExpandingGalleryItem')
    vue.add('shallowRef')
    declarations.push(`const items: ExpandingGalleryItem[] = ${js(example.items)}`)
    declarations.push(`const value = shallowRef(${js(example.modelValue)})`)
    declarations.push(`const label = ${js(example.label)}`)
    template = component('ExpandingGallery', ['orientation', 'animate'], 'v-model="value" :items="items" :label="label"')
  } else if (id === 'carousel') {
    imports.add('type CarouselItem')
    declarations.push(`const items: CarouselItem[] = ${js(localizedCarouselItems(t))}`)
    declarations.push(`const label = ${js(t(carouselLabel))}`)
    declarations.push(`const options = ${js(carouselSettings(values))} as const`)
    declarations.push(`const labels = ${js(carouselLabels(t))}`)
    template = component('Carousel', [], ':items="items" :label="label" :labels="labels" v-bind="options"')
  } else if (id === 'tone-picker') {
    imports.add('type TonePickerOption')
    declarations.push(`const options: TonePickerOption[] = ${js(tonePickerOptions(values))}`)
    template = component('TonePicker', ['label', 'disabled', 'readonly'], `${model()} :options="options"`)
  } else if (id === 'icon-buttons') {
    const icons: Record<string, string> = { plus: 'IconPlus', search: 'IconSearch', close: 'IconX', settings: 'IconSettings', download: 'IconDownload' }
    const icon = icons[str('icon')] ?? 'IconPlus'
    extraImports = `import { ${icon} } from '@tabler/icons-vue'\n`
    template = component('IconButton', ['variant', 'tone', 'effect', 'size', 'loading', 'disabled'], `label="${html(str('label'))}"`, `<${icon} :size="18" />`)
  } else if (id === 'buttons') {
    declarations.push(`const text = ${js(str('text'))}`)
    const leading = str('icon') === 'download' ? 'IconDownload' : ['plus', 'both'].includes(str('icon')) ? 'IconPlus' : ''
    const trailing = ['arrow', 'both'].includes(str('icon')) ? 'IconArrowRight' : ''
    const icons = [leading, trailing].filter(Boolean)
    if (icons.length) extraImports = `import { ${icons.join(', ')} } from '@tabler/icons-vue'\n`
    template = component('Button', ['variant', 'tone', 'effect', 'size', 'loading', 'disabled'], values.fullWidth ? 'style="width: 100%"' : '', `${leading ? `<template #leading><${leading} :size="18" /></template>` : ''}{{ text }}${trailing ? `<template #trailing><${trailing} :size="18" /></template>` : ''}`)
  } else if (id === 'fields' || id === 'numbers') {
    imports.add('Field')
    const fieldKeys = ['label', 'hint', 'error', 'required', 'appearance', 'size']
    const limited = inputLengthLimit(values) !== undefined
    if (limited) fieldKeys.push('maxlength')
    const control = id === 'numbers' ? 'number' : str('control') || 'input'
    const binding = `${model()} :id="field.id" :aria-describedby="field.describedBy" :aria-invalid="field.invalid"`
    const limitedBinding = `${binding}${limited ? ' :maxlength="field.maxlength"' : ''}`
    let input = ''
    if (control === 'number') input = component('NumberInput', ['placeholder', 'disabled', 'readonly', 'required', ...steps, 'stepperAppearance', 'wheelLoop'], `${binding} ${stepperLabels} :wheel="${str('wheel') === 'hover' ? "'hover'" : str('wheel') === 'focus' ? "'focus'" : 'false'}"`)
    else if (control === 'textarea') input = `<textarea class="palm-ui-textarea" ${limitedBinding} ${attrs(['disabled', 'readonly', 'required', 'placeholder'])} />`
    else {
      const glyphs: string[] = [], slots: string[] = []
      if (activeKeys.has('leading') && str('leading') !== 'none' && str('leading')) {
        const icon = ({ user: 'IconUser', search: 'IconSearch', mail: 'IconMail' } as Record<string, string>)[str('leading')]
        if (icon) glyphs.push(icon)
        slots.push(`<template #leading>${icon ? `<${icon} :size="16" aria-hidden="true" />` : '<span>https://</span>'}</template>`)
      }
      if (activeKeys.has('trailing') && str('trailing') !== 'none' && str('trailing')) {
        if (str('trailing') === 'info') { glyphs.push('IconInfoCircle'); slots.push('<template #trailing><IconInfoCircle :size="16" aria-hidden="true" /></template>') }
        else { glyphs.push('IconX'); slots.push(`<template #trailing="{ disabled, readonly, focus }"><button type="button" class="palm-ui-input-action" aria-label="${html(t('Очистить поле'))}" :disabled="disabled || readonly" @click="value = ''; focus()"><IconX :size="16" aria-hidden="true" /></button></template>`) }
      }
      if (glyphs.length) extraImports = `import { ${glyphs.join(', ')} } from '@tabler/icons-vue'\n`
      input = component('Input', ['type', 'disabled', 'readonly', 'required', 'placeholder', 'mask', 'unmask'], limitedBinding, slots.length ? slots.join('') : undefined)
      if (control === 'group') input = `<div class="palm-ui-input-group"><span class="palm-ui-input-group__addon">palm /</span>${input}</div>`
    }
    template = `<Field v-slot="field" ${attrs(fieldKeys)}${inputCounterMode(values) ? ` :value="value" limit-message="${html(t('Достигнут лимит: {limit} символов.'))}" ${attrs(['counter'])}` : ''}${activeKeys.has('underlineOrigin') ? ` ${attrs(['variant', 'underlineOrigin'])}` : ''}>\n  ${input}\n</Field>`
  } else if (id === 'search-input') {
    const binding = model(str('value'))
    const fields = ['label', 'placeholder', 'appearance', 'size', 'clearable', 'disabled', 'readonly']
    const simulate = values.simulateRequest === true
    const mode = values.resultMode === 'cards' ? 'cards' : 'catalog'
    const showFilters = values.showFilters === true
    const iconNames = new Set<string>()
    vue.add('computed')
    const exampleItems = mode === 'cards' ? searchCards : searchCatalog
    declarations.push(`const items = ${js(exampleItems.map(({ id, title, keywords, scope, description, href, thumbnail, duration, initials }) => ({
      id, title: t(title), keywords, scope, description: t(description ?? ''), href, thumbnail, duration, initials: initials && t(initials),
    })))}`)
    if (showFilters || mode === 'cards') {
      declarations.push(`const scopes = ${js(searchScopes[mode].map(option => ({ ...option, label: t(option.label) })))}`)
    }
    if (showFilters) {
      imports.add('ChoiceChips')
      imports.add('type ChoiceChipValue')
      imports.add('type ChoiceChipsValue')
      const icons = mode === 'cards'
        ? { video: 'IconVideo', articles: 'IconFileText', people: 'IconUsers' }
        : { fields: 'IconForms', navigation: 'IconCompass', other: 'IconDots' }
      const entries = Object.entries(icons)
      for (const [, icon] of entries) iconNames.add(icon)
      declarations.push(`const chipIcons: Record<ChoiceChipValue, Component> = { ${entries.map(([key, icon]) => `${key}: ${icon}`).join(', ')} }`)
      vue.add('type Component')
      declarations.push('const selectedScopes = shallowRef<ChoiceChipsValue>([])')
    }
    declarations.push(`const request = computed(() => ({ query: value.value.trim().toLocaleLowerCase()${showFilters ? ', scopes: Array.isArray(selectedScopes.value) ? selectedScopes.value : []' : ''} }))`)
    if (simulate) {
      vue.add('watch')
      declarations.push(`const resolved = shallowRef(request.value)
const loading = computed(() => request.value.query !== '' && resolved.value !== request.value)
watch(request, (next, _, onCleanup) => {
  if (!next.query) {
    resolved.value = next
    return
  }
  const timer = setTimeout(() => { resolved.value = next }, 240)
  onCleanup(() => clearTimeout(timer))
})`)
    }
    // Match the gallery catalog's popular items and title-first ranking.
    const popular = "visible.filter(item => ['fields', 'select', 'tabs'].includes(item.id))"
    const emptyResult = mode === 'cards' ? 'visible' : showFilters
      ? `selected.length && selected.length < scopes.length ? visible.slice(0, 5) : ${popular}`
      : popular
    declarations.push(`const results = computed(() => {
  const { query${showFilters ? ', scopes: selected' : ''} } = ${simulate ? 'resolved' : 'request'}.value
  const visible = ${showFilters ? 'selected.length ? items.filter(item => selected.includes(item.scope)) : items' : 'items'}
  if (!query) return ${emptyResult}
  const byTitle = visible.filter(item => item.title.toLocaleLowerCase().includes(query))
  const byKeyword = visible.filter(item => !byTitle.includes(item) && (item.description + ' ' + item.keywords).toLocaleLowerCase().includes(query))
  return [...byTitle, ...byKeyword]${mode === 'cards' ? '' : '.slice(0, 5)'}
})`)
    if (mode === 'cards') {
      vue.add('useId')
      imports.add('Avatar')
      imports.add('VideoCard')
      for (const icon of ['IconArrowUpRight', 'IconFileText']) iconNames.add(icon)
      declarations.push(`const groupId = useId()
const groups = computed(() => scopes
  .map(scope => ({ ...scope, items: results.value.filter(item => item.scope === scope.value) }))
  .filter(group => group.items.length > 0))`)
      extraStyles = searchResultGroupStyles.trim()
    }
    if (iconNames.size) extraImports = `import { ${[...iconNames].join(', ')} } from '@tabler/icons-vue'\n`
    const clear = values.clearable && values.clearContent === 'text' ? `\n  <template #clear>${html(t('Очистить'))}</template>` : ''
    const filters = showFilters ? `
  <template #filters>
    <ChoiceChips v-model="selectedScopes" :options="scopes" label="${html(t('Область поиска'))}" mode="multiple" variant="soft">
      <template #icon="{ option }"><component :is="chipIcons[option.value]" :size="14" /></template>
    </ChoiceChips>
  </template>` : ''
    const resultText = '<span class="search-result-groups__text"><strong>{{ item.title }}</strong><small>{{ item.description }}</small></span>'
    const resultsMarkup = mode === 'cards' ? `<div v-if="!pending && groups.length" class="search-result-groups">
      <section v-for="group in groups" :key="group.value" class="search-result-groups__section" :aria-labelledby="groupId + '-' + group.value">
        <h2 :id="groupId + '-' + group.value" class="search-result-groups__heading">{{ group.label }}</h2>
        <ul v-if="group.value === 'video'" class="search-result-groups__videos" role="list">
          <li v-for="item in group.items" :key="item.id">
            <VideoCard :href="item.href" :thumbnail="item.thumbnail" :title="item.title"
              :description="item.description" :duration="item.duration" @click.exact="close" />
          </li>
        </ul>
        <ul v-else-if="group.value === 'articles'" class="search-result-groups__list" role="list">
          <li v-for="item in group.items" :key="item.id">
            <a :href="item.href" class="palm-ui-dropdown-menu__item search-result-groups__row" @click.exact="close">
              <span class="search-result-groups__file" aria-hidden="true"><IconFileText :size="18" /></span>
              ${resultText}
              <IconArrowUpRight :size="14" class="search-result-groups__arrow" aria-hidden="true" />
            </a>
          </li>
        </ul>
        <ul v-else class="search-result-groups__list" role="list">
          <li v-for="item in group.items" :key="item.id" class="search-result-groups__row search-result-groups__person">
            <Avatar :name="item.title" :fallback="item.initials" aria-hidden="true" />
            ${resultText}
          </li>
        </ul>
      </section>
    </div>` : `<ul v-if="!pending && results.length">
      <li v-for="item in results" :key="item.id">
        <button type="button" @click="value = item.title; close()">{{ item.title }}</button>
      </li>
    </ul>`
    const footer = values.showFooter === true ? `
  <template v-if="value.trim()" #footer="{ query, close }">
    <a :href="'https://github.com/palmui/palmui.github.io/search?q=' + encodeURIComponent(query.trim())" target="_blank" rel="noopener" @click="close">${html(t('Поиск в репозитории'))}</a>
  </template>` : ''
    template = component('SearchInput', fields, `${binding}${simulate ? ' :loading="loading"' : ''} clear-label="${html(t('Очистить поиск'))}" dropdown-label="${html(t('Панель поиска'))}" loading-label="${html(t('Идёт поиск…'))}"`, `${clear}${filters}
  <template #dropdown="{ loading: pending, close }">
    ${resultsMarkup}
    <p v-else-if="!pending" role="status">${html(t('Ничего не найдено'))}</p>
  </template>${footer}
`)
  } else if (definition.family === 'file-upload') {
    vue.add('shallowRef')
    imports.add('type FileUploadTransport')
    declarations.push('const files = shallowRef<readonly File[]>([])', `const upload: FileUploadTransport = async (file, { signal }) => {
  const body = new FormData()
  body.append('file', file)
  const response = await fetch('/api/uploads', { method: 'POST', body, signal })
  if (!response.ok) throw new Error(${js(t('Не удалось загрузить'))})
}`)
    if (language === 'en') declarations.push(`const labels = ${js(localizedFileUploadLabels(t))}`)
    const hint = str('hint') ? ` hint="${html(t(str('hint')))}"` : ''
    const bytes = typeof values.maxFileSizeMb === 'number' ? ` :max-file-size="${values.maxFileSizeMb * 1024 ** 2}"` : ''
    const translated = language === 'en' ? ' locale="en" :labels="labels"' : ''
    const label = str('label') || (id === 'image-upload' ? 'Изображения' : 'Загрузка файлов')
    template = component(definition.component, ['accept', 'multiple', 'maxFiles', 'autoUpload', 'disabled', 'appearance', 'size'],
      `v-model="files" label="${html(t(label))}" :upload="upload"${hint}${bytes}${translated}`)
  } else if (definition.family === 'poll') {
    vue.add('shallowRef')
    imports.add('type PollOption')
    declarations.push(
      `const options = shallowRef<readonly PollOption[]>(${js(pollOptions.map(option => ({ ...option, label: t(option.label) })))})`,
      `function recordVote(id: string) {
  options.value = options.value.map(option => option.id === id
    ? { ...option, votes: (option.votes ?? 0) + 1 }
    : option)
}`,
    )
    if (language === 'en') declarations.push(`const labels = ${js(pollExampleLabels(t))}`)
    const translated = language === 'en' ? ' locale="en" :labels="labels"' : ''
    template = component('Poll', ['size', 'tone', 'animate', 'showResults', 'disabled'],
      `question="${html(t(str('question') || pollQuestion))}" :options="options" @vote="recordVote"${translated}`)
  } else if (definition.family === 'popover') {
    imports.add('Switch')
    imports.add('Button')
    vue.add('shallowRef')
    declarations.push('const compact = shallowRef(false)', 'const separators = shallowRef(true)')
    const label = html(t(str('label') || 'Настроить вид'))
    const headings = ['title', 'description'].filter(key => str(key)).map(key => `${key}="${html(t(str(key)))}"`)
    template = component('Popover', ['side', 'align', 'disabled', 'showClose', 'closeOnOutside'],
      `label="${label}" ${headings.join(' ')} close-label="${html(t('Закрыть панель'))}"`, `
  <div class="popover-options">
    <Switch v-model="compact" label="${html(t('Компактные строки'))}" />
    <Switch v-model="separators" label="${html(t('Разделители строк'))}" />
  </div>
  <template #footer="{ close }">
    <Button size="sm" @click="close">${html(t('Готово'))}</Button>
  </template>
`)
    extraStyles = `.popover-options { display: grid; gap: var(--palm-space-2); }
.popover-options > .palm-ui-switch { flex-direction: row-reverse; justify-content: space-between; min-block-size: var(--palm-control-height-sm); }
@media (pointer: coarse) {
  .popover-options > .palm-ui-switch { min-block-size: var(--palm-control-height); }
}`
  } else if (id === 'tooltip') {
    const options = { text: str('text'), placement: str('placement'), openDelay: values.openDelay ?? undefined, closeDelay: values.closeDelay ?? undefined, disabled: values.disabled === true }
    declarations.push(`const options = ${js(options)} as const`)
    if (values.api === 'directive') {
      imports.add('vTooltip')
      template = `<button v-tooltip="options" type="button" class="palm-ui-button palm-ui-button--secondary">${html(t('Показать подсказку'))}</button>`
    } else {
      imports.add('Tooltip')
      imports.add('Button')
      template = `<Tooltip v-bind="options">\n  <Button variant="secondary">${html(t('Показать подсказку'))}</Button>\n</Tooltip>`
    }
  } else if (id === 'collapsible') {
    vue.add('shallowRef')
    imports.add('Field')
    imports.add('Input')
    declarations.push(`const open = shallowRef(${values.open === true})`, "const project = shallowRef('Palm UI')")
    template = component('Collapsible', ['label', 'disabled', 'animate'], 'v-model:open="open"', [
      `\n  <Field v-slot="{ id }" label="${html(t('Название проекта'))}">`,
      '    <Input :id="id" v-model="project" />',
      '  </Field>\n',
    ].join('\n'))
  } else if (id === 'accordion') {
    const { title, open, items } = localizedAccordionExample(values.example === 'faq' ? 'faq' : 'sections', t)
    vue.add('shallowRef')
    imports.add('type AccordionItem')
    declarations.push(`const open = shallowRef<readonly string[]>(${js(open)})`, `const items: readonly AccordionItem[] = ${js(items)}`)
    const keys = ['variant', 'multiple', 'animate']
    if (values.indicator === 'chevron' || values.indicator === 'plus') keys.push('indicator')
    template = component('Accordion', keys, 'v-model="open" :items="items"')
    if (title) {
      vue.add('useId')
      declarations.push('const titleId = useId()', `const title = ${js(title)}`)
      template = `<section :aria-labelledby="titleId">\n  <h2 :id="titleId">{{ title }}</h2>\n  ${template}\n</section>`
    }
  } else if (id === 'swap-panel') {
    vue.add('shallowRef')
    imports.add('CurrencyInput')
    declarations.push(
      `const swapped = shallowRef(${values.swapped === true})`,
      'const euros = shallowRef<number | null>(100)',
      'const dollars = shallowRef<number | null>(125)',
    )
    template = component('SwapPanel', ['disabled', 'animate'], 'v-model:swapped="swapped"', [
      `\n  <template #first><CurrencyInput v-model="euros" label="${html(t('Евро'))}" currency="EUR" /></template>`,
      `\n  <template #second><CurrencyInput v-model="dollars" label="${html(t('Доллар США'))}" currency="USD" /></template>\n`,
    ].join(''))
  } else if (id === 'rating-picker') {
    vue.add('shallowRef')
    declarations.push(`const rating = shallowRef<number | null>(${js(values.value ?? null)})`)
    const endpoints = values.variant === 'nps'
      ? ` min-label="${html(str('minLabel'))}" max-label="${html(str('maxLabel'))}"`
      : ''
    template = component('RatingPicker', ['variant', 'bordered', 'disabled'], `v-model="rating" label="${html(str('label') || 'Оценка')}"${endpoints}`)
  } else if (id === 'category-picker') {
    vue.add('shallowRef')
    imports.add('type ChoiceChipValue')
    declarations.push(
      "const value = shallowRef<ChoiceChipValue | null>('all')",
      `const options = ${js(categoryPickerOptions(values.example, t))}`,
      `const scrollLabels = ${js(categoryPickerLabels(t))}`,
    )
    template = component('CategoryPicker', ['disabled'], `v-model="value" :options="options" label="${html(str('label') || t('Категории видео'))}" :scroll-labels="scrollLabels"`)
  } else if (id === 'choice-chips') {
    vue.add('shallowRef')
    imports.add('type ChoiceChipsValue')
    declarations.push(
      `const value = shallowRef<ChoiceChipsValue>(${js(values.mode === 'single' ? 'glide' : ['glide'])})`,
      `const options = ${js(choiceChipsExample(values.disableBounce === true))}`,
    )
    template = component('ChoiceChips', ['mode', 'variant', 'animate', 'disabled'], `v-model="value" :options="options" label="${html(str('label') || 'Эффекты')}"`)
  } else if (id === 'slider') {
    vue.add('shallowRef')
    const rangeValue = values.variant !== 'elastic' && values.range === true
    declarations.push(rangeValue
      ? `const value = shallowRef<readonly number[]>(${js([values.value ?? 36, values.endValue ?? 92])})`
      : `const value = shallowRef(${js(values.value ?? 36)})`)
    const range = ['min', 'max', 'step'].map((key, index) => `:${key}="${js(values[key] ?? [16, 120, 1][index])}"`).join(' ')
    template = component('Slider', ['variant', 'disabled', 'readonly', 'orientation', 'inverted', 'size', 'tone',
      'minStepsBetweenThumbs', 'showValue', 'showValueLabel', 'marks', 'showMarkLabels'], `v-model="value" locale="${language}" label="${html(str('label') || 'Box size')}" ${range}`)
  } else if (definition.family === 'input') {
    const keys = [...meta, 'placeholder']
    let binding = model(id === 'password-input' ? '' : values.value ?? null)
    if (id === 'currency') binding += ` ${stepperLabels} currency-label="${html(t('Валюта'))}"`
    if (id === 'currency') keys.push('currency', 'locale', 'currencyDisplay', 'currencyPosition', 'precision', 'useGrouping', 'allowNegative', ...steps)
    if (id === 'email-input') { keys.push('variant', 'localPartAlign', 'showIcon', 'suggestDomains'); declarations.push(`const emailLabels = ${js(emailExampleLabels(t))}`); binding += ' v-bind="emailLabels"'; if (activeKeys.has('domains')) { declarations.push(`const domains = ${js(str('domains').split(',').map(v => v.trim()).filter(Boolean))}`); binding += ' :domains="domains"' } }
    if (id === 'phone-input') {
      keys.push('variant', 'countryDisplay', 'validate'); vue.add('shallowRef'); declarations.push(`const country = shallowRef<PhoneCountry>(${js(str('country'))} as PhoneCountry)`); imports.add('type PhoneCountry'); binding += ` v-model:country="country" locale="${language}" country-label="${html(t('Страна телефона'))}" country-list-label="${html(t('Список опций'))}"`
    }
    if (id === 'otp-input') { keys.splice(keys.indexOf('placeholder'), 1); keys.push('length', 'type', 'status', 'mask'); declarations.push(`const otpLabels = ${js(otpExampleLabels(t))}`); binding += ' v-bind="otpLabels"' }
    if (id === 'password-input') {
      // Never embed a password typed into the demo in its copyable source.
      keys.push('variant', 'underlineOrigin', 'autocomplete', 'showIcon', 'showToggle', 'showStrength', 'strengthVariant', 'strengthDebounce')
      if (inputLengthLimit(values) !== undefined) keys.push('maxlength')
      if (inputCounterMode(values)) keys.push('counter')
      declarations.push(`const visible = shallowRef(${values.visible === true})`)
      binding += ' v-model:visible="visible"'
      if (language === 'en') {
        declarations.push(`const labels = ${js(passwordInputLabels(t))}`)
        binding += ' v-bind="labels"'
      }
    }
    let content: string | undefined
    if (id === 'phone-input' && activeKeys.has('prefix') && str('prefix') !== 'none') {
      if (str('prefix') === 'phone') extraImports = "import { IconPhone } from '@tabler/icons-vue'\n"
      content = `<template #prefix${str('prefix') === 'phone' ? '' : '="slot"'}>${str('prefix') === 'phone' ? '<IconPhone :size="16" aria-hidden="true" />' : str('prefix') === 'flag' ? '<img :src="slot.flag" :alt="slot.country.name" width="20" height="15" />' : '<strong>+{{ slot.country.callingCode }}</strong>'}</template>`
    }
    template = component(definition.component, keys, binding, content)
  } else if (definition.family === 'select') {
    const scenario = str('scenario')
    const example = selectExample(t)
    let binding = model()
    if (language === 'en') {
      declarations.push(`const labels = ${js(selectExampleLabels(t))}`)
      binding += ' v-bind="labels"'
      if (scenario === 'multiple') {
        declarations.push("const multipleText = (count: number) => count + ' selected'", "const removeAriaLabel = (label: string) => 'Remove ' + label")
        binding += ' :multiple-text="multipleText" :remove-aria-label="removeAriaLabel"'
      }
    }
    if (scenario === 'cascade') {
      declarations.push(`const cascadeOptions = ${js(example.cascade)}`)
      binding += ' cascade :cascade-options="cascadeOptions"'
    } else {
      binding += ' :options="options"'
      if (scenario === 'async') {
        imports.add('type AsyncOptionsFn')
        declarations.push(selectDemoLoaderSource(t, values.failNext === true, true), 'const options = page(0)')
        const selectedOptions = selectedParticipants(values.value, t)
        if (selectedOptions) {
          declarations.push(`const selectedOptions = ${js(selectedOptions)}`)
          binding += ' :selected-options="selectedOptions"'
        }
      } else {
        declarations.push(`const options = ${js(example.options)}`)
        if (scenario === 'multiple') binding += ' multiple'
        if (scenario === 'groups') {
          declarations.push(`const groups = [{ label: ${js(example.groups[0].label)}, options: options.slice(0, 2) }, { label: ${js(example.groups[1].label)}, options: options.slice(2) }]`)
          binding += ' :groups="groups"'
        }
      }
    }
    const slots = [activeKeys.has('optionIcon') && values.optionIcon ? '<template #option-prefix><IconLayersIntersect :size="16" aria-hidden="true" /></template>' : '', activeKeys.has('tagIcon') && values.tagIcon ? '<template #tag-prefix><IconLayersIntersect :size="14" aria-hidden="true" /></template>' : ''].filter(Boolean).join('\n')
    if (slots) extraImports = "import { IconLayersIntersect } from '@tabler/icons-vue'\n"
    template = component('Select', ['label', 'placeholder', 'variant', 'appearance', 'size', 'disabled', 'error', 'required', 'searchable', 'showSelectAll', 'clearable', 'toggleSelect', 'alignItemWithTrigger', 'nullable', 'virtual', 'maxTagRows'].filter(key => key !== 'searchable' || str('variant') !== 'typeahead'), binding, slots || undefined)
  } else if (definition.family === 'overlay') {
    vue.add('shallowRef'); declarations.push('const open = shallowRef(false)')
    extraImports = "import '@palmui/tokens/palm.css'\nimport '@palmui/styles/index.css'\nimport '@palmui/modal/styles.css'\n"
    declarations.push(`const trigger = ${js(str('trigger'))}`)
    let binding = 'v-model="open"', click = 'open = true'
    if (language === 'en') binding += ` close-label="${html(overlayCloseLabel(id, t))}"`
    if (str('api') === 'imperative') { vue.add('useTemplateRef'); imports.add('type ModalControls'); declarations.push("const overlay = useTemplateRef<ModalControls>('overlay')"); binding += ' ref="overlay"'; click = 'overlay?.open()' }
    const body = '<label class="palm-ui-field"><span class="palm-ui-field__label">' + html(t('Название')) + '</span><input class="palm-ui-input" /></label>'
    template = `<button type="button" class="palm-ui-button palm-ui-button--primary" @click="${click}">{{ trigger }}</button>\n` + component(definition.component, ['title', 'description', 'compact', 'persistent', 'closeOnEsc', 'closeOnBackdrop', 'lockScroll', 'focusTrap', 'returnFocus', 'keepMounted', ...(id === 'drawer' ? ['side', 'size'] : ['width'])], `${binding}${values.preventClose ? ' :before-close="() => false"' : ''}`, `\n  ${body}\n  <template #footer="{ close }"><button type="button" class="palm-ui-button palm-ui-button--secondary" @click="close()">${html(t('Готово'))}</button></template>\n`)
  } else if (id === 'breadcrumb') {
    for (const name of ['Breadcrumb', 'BreadcrumbList', 'BreadcrumbItem', 'BreadcrumbLink', 'BreadcrumbPage', 'BreadcrumbSeparator']) imports.add(name)
    declarations.push(`const home = ${js(str('home'))}`, `const section = ${js(str('section'))}`, `const page = ${js(str('page'))}`)
    const icon = str('separator') === 'slash' ? 'IconSlash' : str('separator') === 'dot' ? 'IconPoint' : undefined
    if (icon) extraImports = `import { ${icon} } from '@tabler/icons-vue'\n`
    const separator = icon ? `<BreadcrumbSeparator><${icon} :size="16" /></BreadcrumbSeparator>` : '<BreadcrumbSeparator />'
    let middle = ''
    if (str('variant') !== 'basic') {
      imports.add('BreadcrumbEllipsis')
      middle = '<BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>'
      if (str('variant') === 'dropdown') {
        vue.add('useTemplateRef'); vue.add('shallowRef'); vue.add('onMounted'); vue.add('onScopeDispose')
        declarations.push(`const menu = useTemplateRef<HTMLDetailsElement>('menu')\nconst expanded = shallowRef(false)\nfunction close(focus = true) { expanded.value = false; if (menu.value?.open) { menu.value.open = false; if (focus) menu.value.querySelector('summary')?.focus() } }\nfunction onEscape(event: KeyboardEvent) {\n  if (!menu.value?.open) return\n  event.preventDefault()\n  event.stopPropagation()\n  close()\n}\nfunction focusOut(event: FocusEvent) { if (!menu.value?.contains(event.relatedTarget as Node | null)) close(false) }\nfunction outside(event: PointerEvent) { if (!menu.value?.contains(event.target as Node)) close(false) }\nlet documentOwner: Document | undefined\nonMounted(() => { documentOwner = menu.value?.ownerDocument; documentOwner?.addEventListener('pointerdown', outside, true) })\nonScopeDispose(() => documentOwner?.removeEventListener('pointerdown', outside, true))`)
        middle = `<BreadcrumbItem><details ref="menu" class="palm-ui-breadcrumb-disclosure" @keydown.esc="onEscape" @focusout="focusOut" @toggle="expanded = !!menu?.open"><summary role="button" aria-label="${html(t('Показать скрытые разделы'))}" :aria-expanded="expanded"><BreadcrumbEllipsis /></summary><ul><li><BreadcrumbLink href="#docs" @click="close()">${html(t('Документация'))}</BreadcrumbLink></li><li><BreadcrumbLink href="#buttons" @click="close()">${html(t('Кнопки'))}</BreadcrumbLink></li></ul></details></BreadcrumbItem>`
      }
      middle += `\n    ${separator}\n    `
    }
    template = `<Breadcrumb ${attrs(['label'])}>\n  <BreadcrumbList>\n    <BreadcrumbItem><BreadcrumbLink href="#home">{{ home }}</BreadcrumbLink></BreadcrumbItem>\n    ${separator}\n    ${middle}<BreadcrumbItem><BreadcrumbLink href="#buttons">{{ section }}</BreadcrumbLink></BreadcrumbItem>\n    ${separator}\n    <BreadcrumbItem><BreadcrumbPage>{{ page }}</BreadcrumbPage></BreadcrumbItem>\n  </BreadcrumbList>\n</Breadcrumb>`
  } else if (id === 'tabs') {
    declarations.push(`const items = ${js([{ value: 'overview', label: str('first') }, { value: 'settings', label: str('second') }, { value: 'history', label: str('third'), disabled: !!values.disableLast }])}`, `const text = ${js(str('text'))}`)
    imports.add('Switch'); vue.add('shallowRef')
    declarations.push('const notifications = shallowRef(true)', 'const autosave = shallowRef(true)')
    template = component('Tabs', ['label', 'variant', 'size', 'fullWidth', 'animateContent'], `${model()} :items="items" v-slot="{ value: tab }"`, `
  <section style="min-height: 272px; padding-block: 12px">
    <template v-if="tab === 'overview'"><h2>${html(t('Обзор проекта'))}</h2><p>{{ text }}</p><ul><li>${html(t('Компоненты Vue'))}</li><li>${html(t('Единые токены'))}</li><li>${html(t('Управление клавиатурой'))}</li></ul></template>
    <template v-else-if="tab === 'settings'"><h2>${html(t('Настройки проекта'))}</h2><p>${html(t('Выберите, как работает ваше пространство.'))}</p><div style="display: grid; gap: 24px"><Switch v-model="notifications" label="${html(t('Уведомления'))}" /><Switch v-model="autosave" label="${html(t('Автосохранение'))}" /></div></template>
    <template v-else><h2>${html(t('История изменений'))}</h2><ul><li>${html(t('Добавлены компоненты ввода'))}</li><li>${html(t('Обновлены токены оформления'))}</li><li>${html(t('Настроена клавиатурная навигация'))}</li></ul></template>
  </section>
`)
  } else if (id === 'switcher' || id === 'checkbox') {
    template = component(definition.component, ['label', 'variant', 'disabled'], model())
  } else if (id === 'radio') {
    vue.add('useId')
    declarations.push(`const label = ${js(str('label'))}`, 'const groupName = useId()',
      `const choices = ${js({ email: 'Email', push: 'Push', none: t('Не получать') })}`)
    const option = component('Radio', ['disabled'],
      `v-for="(text, option) in choices" :key="option" :name="groupName" :value="option" :label="text" ${model()}`)
    template = `<fieldset>\n  <legend>{{ label }}</legend>\n  ${option}\n</fieldset>`
  } else if (id === 'feedback') {
    declarations.push(`const text = ${js(str('text'))}`)
    if (str('control') === 'alert') declarations.push(`const title = ${js(str('title'))}`)
    if (values.icon) extraImports = `import { ${str('control') === 'badge' ? 'IconCheck' : 'IconBell'} } from '@tabler/icons-vue'\n`
    template = str('control') === 'badge' ? component('Badge', ['tone'], '', `${values.icon ? '<IconCheck :size="14" aria-hidden="true" />' : ''}{{ text }}`) : `<div class="palm-ui-alert palm-ui-alert--tone palm-ui-tone--${html(str('tone'))}" role="status">${values.icon ? '<IconBell :size="20" aria-hidden="true" />' : ''}<div><strong>{{ title }}</strong><p>{{ text }}</p></div></div>`
  } else if (id === 'cards') {
    declarations.push(`const title = ${js(str('title'))}`, `const description = ${js(str('description'))}`, `const badge = ${js(str('badge'))}`, `const action = ${js(str('action'))}`); vue.add('shallowRef'); declarations.push(`const following = shallowRef(${!!values.following})`)
    declarations.push(`const followingLabel = ${js(t('Отслеживается'))}`)
    extraImports = "import { IconCheck, IconPlus } from '@tabler/icons-vue'\n"
    const action = component('Button', [], ':variant="following ? \'secondary\' : \'primary\'" @click="following = !following"',
      '<template #leading><IconCheck v-if="following" :size="16" /><IconPlus v-else :size="16" /></template>{{ following ? followingLabel : action }}')
    if (values.showAvatar) imports.add('Avatar')
    template = `<article class="palm-ui-card">${values.showAvatar ? '<Avatar name="Palm UI" aria-hidden="true" />' : ''}${component('Badge', ['tone'], '', '{{ badge }}')}<h2>{{ title }}</h2><p>{{ description }}</p>${action}</article>`
  } else if (id === 'dropdown-menu') {
    const directive = str('api') === 'directive'
    const groups = dropdownExampleGroups.map(group => {
      const fields = 'label' in group ? `id: ${js(group.id)}, label: ${js(t(group.label))}` : `id: ${js(group.id)}`
      const items = group.items.map(item => {
        const data = Object.entries({ ...item, label: t(item.label) }).map(([key, value]) => `${key}: ${js(value)}`).join(', ')
        return `{ ${data}, icon: ${dropdownExampleIconNames[item.id]} }`
      })
      return `  { ${fields}, items: [\n    ${items.join(',\n    ')}\n  ] }`
    })
    imports.add('type DropdownMenuGroup')
    vue.add('shallowRef')
    extraImports = `import { ${Object.values(dropdownExampleIconNames).join(', ')}${directive ? ', IconChevronDown' : ''} } from '@tabler/icons-vue'\n`
    declarations.push(
      `const groups: DropdownMenuGroup[] = [\n${groups.join(',\n')}\n]`,
      'const selected = shallowRef(\'\')',
    )
    let trigger = ''
    if (directive) {
      imports.add('vDropdownMenu')
      imports.add('type DropdownMenuControls')
      vue.add('useTemplateRef')
      declarations.push("const menu = useTemplateRef<DropdownMenuControls>('menu')", `const label = ${js(str('label') || 'Действия')}`)
      trigger = `<button v-dropdown-menu="menu" type="button" class="palm-ui-button palm-ui-button--secondary" ${attrs(['disabled'])}>
  <span class="palm-ui-button__content">{{ label }} <IconChevronDown :size="16" aria-hidden="true" /></span>
</button>\n`
    }
    template = trigger + component('DropdownMenu', ['label', 'align', 'activation', 'disabled'], `${directive ? 'ref="menu" :trigger="false" ' : ''}:groups="groups" @select="selected = $event.label"`) + '\n<p aria-live="polite">{{ selected }}</p>'
  } else if (id === 'top-menu') {
    imports.add('NavMenu'); imports.add('type NavMenuItem'); vue.add('shallowRef')
    if (language === 'en') declarations.push(`const menuLabels = ${js(navMenuLabels(t))}`)
    declarations.push(`const value = shallowRef<string | null>(${js(str('value'))})`, `const brand = ${js(str('brand'))}`)
    if (values.showActions) declarations.push(`const action = ${js(str('action'))}`)
    declarations.push(`const items: NavMenuItem[] = ${js(navMenuExample(str('layout'), str('listStyle'), {}, t))}`)
    template = `<NavMenu v-model="value" :items="items"${language === 'en' ? ' v-bind="menuLabels"' : ''} ${attrs(['label','indicator','underlineOrigin','viewport','size','align','mobileBreakpoint','delayDuration','skipDelayDuration','modal','defaultMobileOpen','currentPath'])}>\n  <template #brand><a href="#home">{{ brand }}</a></template>\n  ${values.showActions ? `<template #actions>${component('Button', [], 'size="sm"', '{{ action }}')}</template>` : ''}\n</NavMenu>`
  } else return '<!-- Стили и CSS-переменные подключаются из @palmui/tokens/palm.css и @palmui/styles/index.css -->'
  const migrated = new Set(['Dialog', 'Drawer', 'ModalProvider', 'createModalService', 'useModal', 'useModalContext', 'type ModalControls', 'type ModalCloseReason', 'type ModalGuardContext', 'type ModalResult'])
  const modalImports = [...imports].filter(name => migrated.has(name))
  for (const name of modalImports) imports.delete(name)
  const primitiveNames = new Set(['Checkbox', 'Radio', 'Switch', 'type CheckboxProps', 'type RadioProps', 'type SwitchProps', "Button","IconButton","Breadcrumb","BreadcrumbList","BreadcrumbItem","BreadcrumbLink","BreadcrumbPage","BreadcrumbSeparator","BreadcrumbEllipsis","type ButtonProps","type IconButtonProps","type ButtonVariant","type ButtonSize","type ButtonEffect","type IconButtonEffect","type ButtonSlotContext","type BreadcrumbProps","type BreadcrumbLinkProps","buttonEffects","iconButtonEffects","underlineButtonEffects","isUnderlineButtonEffect", 'Avatar', 'AvatarGroup', 'Badge', 'Progress', 'Spinner', 'type AvatarProps', 'type AvatarGroupProps', 'type AvatarGroupItem', 'type AvatarGroupLayout', 'type AvatarShape', 'type AvatarSize', 'type BadgeProps', 'type ProgressProps', 'type SpinnerProps', 'type ProgressVariant', 'type SpinnerVariant', 'type FeedbackSize', 'type FeedbackTone', 'type Tone'])
  const primitiveImports = [...imports].filter(name => primitiveNames.has(name))
  for (const name of primitiveImports) imports.delete(name)
  const formsNames = new Set(["TagInput","type TagInputProps","type TagInputSuggestion","type TagInputLabels","type TagInputRejectReason","type TagInputBackspace","EmailInput","type EmailInputProps","type EmailInputState","type EmailInputVariant","PhoneInput","type PhoneCountry","type PhoneCountryOption","type PhoneCountryDisplay","type PhoneInputVariant","type PhoneInputProps","type PhoneInputState","OtpInput","type OtpInputProps","type OtpInputType","type OtpInputStatus","PasswordInput","type PasswordInputProps","type PasswordInputSlotContext","type PasswordStrengthScore","type PasswordStrengthVariant","type PasswordStrengthState","type PasswordStrengthContext","type PasswordStrengthEstimator","Field","Input","InputGroup","NumberInput","CurrencyInput","SearchInput","type NumberInputProps","type CurrencyInputProps","type InputGroupProps","type InputAdornmentContext"])
  const formsImports = [...imports].filter(name => formsNames.has(name))
  for (const name of formsImports) imports.delete(name)
  const popoverNames = new Set(['Link','type LinkProps','type LinkPreviewLabels','linkPreviewLabels',"Popover","DropdownMenu","Tooltip","vDropdownMenu","vTooltip","type PopoverProps","type PopoverControls","type DropdownMenuItem","type DropdownMenuGroup","type DropdownMenuControls","type TooltipOptions"])
  const popoverImports = [...imports].filter(name => popoverNames.has(name))
  for (const name of popoverImports) imports.delete(name)
  const selectNames = new Set(["CountrySelect","TimeZoneSelect","type CountrySelectProps","type TimeZoneSelectProps","Select","SelectOption","SelectGroup","type SelectProps","type SelectModelValue","type ModelValue","type SelectValue","type SelectOptionItem","type SelectGroupDef","type CascadeOptionDef","type CascadeConfig","type AsyncOptionsFn","type AsyncSearchFn","type AsyncResult","type SyncSearchFn","type SelectLoadContext"])
  const selectImports = [...imports].filter(name => selectNames.has(name))
  for (const name of selectImports) imports.delete(name)
  const componentPackages = {
    'media': ['VideoCard','VideoEmbed','VideoPlaylist','type VideoCardProps','type VideoCardLayout','type VideoCardVariant','type VideoCardPlayback','type VideoCardPublication','type VideoEmbedProps','type VideoEmbedMode','type VideoEmbedProvider','type VideoEmbedRatio','type VideoPlaylistItem','type VideoPlaylistLayout','type VideoPlaylistProps','ImageColorReveal','ExpandingGallery','type ImageColorRevealProps','type ExpandingGalleryItem','type ExpandingGalleryOrientation','type ExpandingGalleryProps'],
    'carousel': ['Carousel','type CarouselItem','type CarouselProps','type CarouselIndicator','type CarouselArrowPosition','type CarouselAutoplayMode'],
    'cards': ['ProfileCard','type ProfileCardStat','type ProfileCardProps'],
    'color-picker': ['ColorPicker','type ColorPickerProps'],
    'date-picker': ['DatePicker','CalendarDatePicker','TimePicker','PeriodPicker','type DatePickerOptions','type DatePickerProps','type DatePickerValue','type CalendarDatePickerProps','type CalendarPickerOptions','type TimePickerOptions','type TimePickerProps','type PeriodPickerOptions','type PeriodPickerProps','type DateRangePreset','type CalendarRange','type CalendarSelectionMode','type CalendarSelectionValue'],
    'booking': ['TimeSlotPicker','AppointmentBooking','type TimeSlot','type TimeSlotPickerProps','type BookingDay','type AppointmentSelection','type AppointmentRequest','type AppointmentBookingLabels'],
    "filters": ["DataFilters","type DataFiltersProps","type DataFiltersLabels","type FilterField","type FilterOption","type FilterValueSlot"],
    "upload": ["FileUpload","FileDropzone","ImageUpload","type FileDropzoneProps","type FileUploadContext","type FileUploadItem","type FileUploadLabels","type FileUploadProps","type FileUploadRejection","type FileUploadRejectReason","type FileUploadStatus","type FileUploadTransport","type ImageUploadProps","type FileUploadEvents","type FileUploadSlots"],
    "table": ["Table","type TableBulkActionsOptions","type TableBulkActionsSlot","type TableCellSlot","type TableColumn","type TableProps","type TableRowAction","type TableRowKey","type TableSort","type TableValue"],
    "feedback": ["Poll","type PollProps","type PollLabels","type PollOption","type PollOptionSlot","Timeline","Tour","CookieConsent","SetupChecklist","RouteProgress","NotificationBell","CommentSubscriptionButton","type TimelineEvent","type TimelineLabels","type TimelineProps","type TimelineStatus","type TimelineVariant","type TourProgress","type TourStep","type ConsentCategory","type ConsentSelection","type SetupChecklistItem"],

    "navigation": [
      "Tabs",
      "NavMenu",
      "NavMenuPanel",
      "Pagination",
      "TreeView",
      "type TabItem",
      "type TabsProps",
      "type TabsVariant",
      "type NavMenuItem",
      "type NavMenuProps",
      "type NavMenuLink",
      "type NavMenuEntry",
      "type NavMenuGroup",
      "type NavMenuIndicator",
      "type NavMenuListStyle",
      "type NavMenuPanel",
      "type PaginationProps",
      "type PaginationLabels",
      "type PaginationVariant",
      "type TreeNode",
      "type TreeViewProps",
      "type TreeViewLabels",
      "type TreeSelectionMode",
    "type TreeLoadContext"
    ],
    "disclosure": [
      "SwapPanel",
      "Collapsible",
      "Accordion",
      "type AccordionItem",
      "type AccordionProps",
      "type AccordionVariant",
      "type DisclosureHeadingLevel",
      "type DisclosureIndicator"
    ],
    "choice": [
      "ChoiceChips",
      "RatingPicker",
      "TonePicker",
      "CategoryPicker",
      "DEFAULT_TONE_OPTIONS",
      "type ChoiceChipOption",
      "type ChoiceChipValue",
      "type ChoiceChipsValue",
      "type ChoiceChipsMode",
      "type ChoiceChipsVariant",
      "type ChoiceChipsProps",
      "type TonePickerProps",
      "type TonePickerOption",
      "type TonePickerValue",
      "type CategoryPickerProps"
    ],
    "slider": [
      "Slider",
      "type SliderProps",
      "type SliderValue",
      "type SliderMark",
      "type SliderOrientation"
    ]
  }
  const componentImports: string[] = []
  const requiredStyles = new Set(['@palmui/tokens/palm.css', '@palmui/styles/index.css'])
  const addStyle = (family: string) => requiredStyles.add('@palmui/' + family + '/styles.css')
  if (modalImports.length) addStyle('modal')
  if (formsImports.length) addStyle('forms')
  if (selectImports.length || formsImports.some(name => ['PhoneInput', 'SearchInput', 'EmailInput'].includes(name))) addStyle('select')
  if (popoverImports.length || formsImports.some(name => ['PhoneInput', 'SearchInput', 'EmailInput'].includes(name))) addStyle('popover')
  const filterImports = [...imports].filter(name => ["compileFilter","emptyFilter","filterOperators","parseFilter","serializeFilter","type FilterCombinator","type FilterExpression","type FilterGroup","type FilterNode","type FilterOperator","type FilterRule","type FilterScalar","type FilterValue","type FilterView"].includes(name))
  for (const name of filterImports) imports.delete(name)
  if (filterImports.length) componentImports.push(`import { ${filterImports.join(', ')} } from '@palmui/filters'\n`)
  for (const [family, names] of Object.entries(componentPackages)) {
    const group = [...imports].filter(name => names.includes(name))
    if (!group.length) continue
    for (const name of group) imports.delete(name)
    // A component may compose controls from another family internally.
    if (['date-picker', 'booking', 'color-picker', 'navigation', 'filters'].includes(family)) addStyle('forms')
    if (['navigation', 'table', 'filters'].includes(family)) addStyle('popover')
    if (family === 'filters') addStyle('select')
    if (family === 'navigation' && group.includes('NavMenu') || family === 'feedback' && group.some(name => ['Tour', 'CookieConsent'].includes(name))) addStyle('modal')
    componentImports.push(`import { ${group.join(', ')} } from '@palmui/vue-${family}'\nimport '@palmui/${family}/styles.css'\n`)
    if (family === 'media' && group.includes('VideoCard')) componentImports.push("import '@palmui/modal/styles.css'\n")
    if (family === 'booking' && group.includes('AppointmentBooking')) componentImports.push("import '@palmui/date-picker/styles.css'\n")
    if (family === 'date-picker' || family === 'color-picker' || family === 'booking' && group.includes('AppointmentBooking')) componentImports.push("import '@palmui/popover/dropdown-menu.css'\n")
  }
  const scriptWithoutStyles = `${vue.size ? `import { ${[...vue].join(', ')} } from 'vue'\n` : ''}${extraImports}${imports.size ? `import { ${[...imports].join(', ')} } from '@/components/ui'\n` : ''}${modalImports.length ? `import { ${modalImports.join(', ')} } from '@palmui/vue-modal'\n` : ''}${primitiveImports.length ? `import { ${primitiveImports.join(', ')} } from '@palmui/vue-primitives'\n` : ''}${formsImports.length ? `import { ${formsImports.join(', ')} } from '@palmui/vue-forms'\n` : ''}${popoverImports.length ? `import { ${popoverImports.join(', ')} } from '@palmui/vue-popover'\n${popoverImports.includes('Link') ? "import '@palmui/popover/link-preview.css'\n" : ''}` : ''}${selectImports.length ? `import { ${selectImports.join(', ')} } from '@palmui/vue-select'\n` : ''}${componentImports.join('')}${declarations.length ? `\n${declarations.join('\n')}\n` : ''}`
  const script = standaloneStyles(scriptWithoutStyles, [...requiredStyles])
  const style = extraStyles ? `\n\n<style>\n${extraStyles}\n</style>` : ''
  return `<script setup lang="ts">\n${script}</script>\n\n<template>\n${template.split('\n').map(line => `  ${line}`).join('\n')}\n</template>${style}`
}
