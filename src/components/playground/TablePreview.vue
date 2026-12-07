<script setup lang="ts">
import { IconCalendar, IconEyeOff, IconMail, IconMap, IconPencil, IconTrash, IconWallet } from '@tabler/icons-vue'
import { computed, shallowRef, useId, useTemplateRef } from 'vue'
import { useGalleryPreferences } from '../../data/galleryPreferences'
import Avatar from '../ui/Avatar.vue'
import Badge from '../ui/Badge.vue'
import Button from '../ui/Button.vue'
import Dialog from '../ui/Dialog.vue'
import Field from '../ui/Field.vue'
import IconButton from '../ui/IconButton.vue'
import Input from '../ui/Input.vue'
import SearchInput from '../ui/SearchInput.vue'
import Select from '../ui/select/Select.vue'
import { Table } from '@palmui/vue-table'
import type { DropdownMenuGroup, SelectModelValue, TableBulkActionsOptions, TableRowAction, TableRowKey } from '../ui'
import { phoneFlag } from '../ui/phone-input/flags'
import { tableExampleColumnOptions, tableExampleRows, type TableExampleRow } from './tableExample'
import type { PlaygroundValues } from './types'
import { usePreviewValues } from './usePreviewValues'

const props = defineProps<{ values: PlaygroundValues }>()
const { language, t } = useGalleryPreferences()
const { text, flag, choice } = usePreviewValues(() => props.values, () => {})
const locale = computed(() => language.value === 'ru' ? 'ru-RU' : 'en-US')
const caption = computed(() => text('caption').trim() || t('Сотрудники'))
const bulkActionsOptions = computed<TableBulkActionsOptions>(() => ({
  position: choice('bulkActionsPosition', ['fixed', 'inline'], 'fixed'),
  align: choice('bulkActionsAlign', ['start', 'center', 'end'], 'center'),
  showClear: flag('showBulkClear'),
}))
const selected = shallowRef<readonly TableRowKey[]>([])
const search = shallowRef('')
const searchControl = useTemplateRef<InstanceType<typeof SearchInput>>('searchControl')
const role = shallowRef<SelectModelValue>(null)
const country = shallowRef<SelectModelValue>(null)
const changes = shallowRef<Record<string, Pick<TableExampleRow, 'name' | 'email'> | null>>({})
const hidden = shallowRef<ReadonlySet<TableRowKey>>(new Set())
const allRows = computed(() => tableExampleRows(locale.value, t).flatMap(row => {
  const change = changes.value[row.id]
  return change === null ? [] : [{ ...row, ...change }]
}))
const roleOptions = computed(() => [...new Map(allRows.value.map(row => [row.roleKey, row.role]))].map(([value, label]) => ({ value, label })))
const countryOptions = computed(() => [...new Map(allRows.value.map(row => [row.country, row.countryName]))].map(([value, label]) => ({ value, label })))
const rows = computed(() => {
  if (flag('empty')) return []
  const query = search.value.trim().toLocaleLowerCase(locale.value)
  return allRows.value.filter(row =>
    !hidden.value.has(row.id) && (!role.value || row.roleKey === role.value) && (!country.value || row.country === country.value)
    && [row.name, row.email, row.phone, row.role, row.countryName, row.city].some(value => value.toLocaleLowerCase(locale.value).includes(query)),
  )
})
const columns = computed(() => tableExampleColumnOptions.map(column => ({
  ...column,
  label: t(column.label),
  headerAriaLabel: 'headerAriaLabel' in column ? t(column.headerAriaLabel) : undefined,
  value: (row: TableExampleRow) => column.key === 'actions' ? null : row[column.key],
})))
const headerIcons = { email: IconMail, registered: IconCalendar, countryName: IconMap, salary: IconWallet }
const rowMenu = computed<readonly DropdownMenuGroup[]>(() => [
  { id: 'edit', items: [{ id: 'edit', label: t('Редактировать'), icon: IconPencil }] },
  { id: 'remove', items: [{ id: 'remove', label: t('Удалить'), icon: IconTrash, danger: true }] },
])
const date = computed(() => new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium', timeZone: 'UTC' }))
const time = computed(() => new Intl.DateTimeFormat(locale.value, { timeStyle: 'short', timeZone: 'UTC' }))
const amounts = computed(() => new Intl.NumberFormat(locale.value))

const dialogOpen = shallowRef(false)
const formId = useId()
const activeRow = shallowRef<TableExampleRow>()
const deletion = shallowRef<{ keys: readonly TableRowKey[]; name?: string }>()
let focusAfterRemoval = false
const name = shallowRef('')
const email = shallowRef('')
const actionLabel = (action: string, row: TableExampleRow) => t(action).replace('{name}', row.name)
const countLabel = (label: string, count: number) => t(label).replace('{count}', String(count))
const dialogTitle = computed(() => t(!deletion.value ? 'Редактировать сотрудника'
  : deletion.value.name ? 'Удалить сотрудника' : 'Удалить выбранных сотрудников?'))

function openEditor(row: TableExampleRow) {
  activeRow.value = row
  deletion.value = undefined
  name.value = row.name
  email.value = row.email
  dialogOpen.value = true
}

function requestDeletion(keys: readonly TableRowKey[], name?: string) {
  deletion.value = { keys: [...keys], name }
  dialogOpen.value = true
}

function onRowAction({ row, item }: TableRowAction<TableExampleRow>) {
  if (item.id === 'edit') openEditor(row)
  if (item.id === 'remove') requestDeletion([row.id], row.name)
}

function hideRows(keys: readonly TableRowKey[], clearSelection: () => void) {
  hidden.value = new Set([...hidden.value, ...keys])
  clearSelection()
}

function removeRows() {
  if (!deletion.value) return
  const keys = new Set(deletion.value.keys)
  changes.value = { ...changes.value, ...Object.fromEntries([...keys].map(key => [key, null])) }
  selected.value = selected.value.filter(key => !keys.has(key))
  hidden.value = new Set([...hidden.value].filter(key => !keys.has(key)))
  focusAfterRemoval = true
  dialogOpen.value = false
}

function onDialogClosed() {
  if (!focusAfterRemoval) return
  focusAfterRemoval = false
  searchControl.value?.focus({ preventScroll: true })
}

function save() {
  const row = activeRow.value
  if (!row || !name.value.trim() || !email.value.trim()) return
  changes.value = { ...changes.value, [row.id]: { name: name.value.trim(), email: email.value.trim() } }
  dialogOpen.value = false
}
</script>

<template>
  <section class="staff-table-preview">
    <header class="staff-table-preview__heading">
      <h2>{{ caption }}</h2><Badge>{{ rows.length }}</Badge>
    </header>
    <div class="staff-table-preview__tools">
      <SearchInput ref="searchControl" v-model="search" class="staff-table-preview__search" :label="t('Поиск сотрудников')"
        :placeholder="t('Поиск сотрудников')" :clear-label="t('Очистить поиск')" size="sm" />
      <Select v-model="role" :options="roleOptions" :aria-label="t('Должность')" :placeholder="t('Роль')" size="sm" clearable />
      <Select v-model="country" :options="countryOptions" :aria-label="t('Страна')" :placeholder="t('Страна')" size="sm" clearable />
      <Button v-if="hidden.size" class="staff-table-preview__restore" variant="ghost" size="sm" @click="hidden = new Set()">
        {{ t('Вернуть скрытых') }}
      </Button>
    </div>
    <Table v-model:selected-keys="selected" :caption="caption" :rows="rows" :columns="columns" :row-key="row => row.id"
      :row-menu="() => rowMenu" @row-action="onRowAction"
      :locale="locale" :striped="flag('striped')" :grid-lines="flag('gridLines')" hide-caption selectable
      :row-selection-label="row => actionLabel('Выбрать {name}', row)" :select-all-label="t('Выбрать все видимые строки')"
      :bulk-actions-options="bulkActionsOptions" :modifier-row-selection="flag('modifierRowSelection')"
      :bulk-actions-label="t('Действия с выбранными строками')" :clear-selection-label="t('Снять выбор')"
      :selected-count-label="count => countLabel('Выбрано: {count}', count)"
      :empty-text="flag('empty') ? t('Нет данных') : t('Сотрудники не найдены')">
      <template #bulk-actions="{ selectedKeys, clearSelection, pending }">
        <Button variant="secondary" size="sm" :disabled="pending" @click="hideRows(selectedKeys, clearSelection)">
          <template #leading><IconEyeOff :size="16" /></template>{{ t('Скрыть') }}
        </Button>
        <Button variant="danger" size="sm" :disabled="pending" @click="requestDeletion(selectedKeys)">
          <template #leading><IconTrash :size="16" /></template>{{ t('Удалить') }}
        </Button>
      </template>
      <template v-for="(icon, key) in headerIcons" :key="key" #[`header-${key}`]="{ column }">
        <component :is="icon" :size="16" aria-hidden="true" />{{ column.label }}
      </template>
      <template #cell-name="{ row }">
        <div class="staff-table-preview__identity">
          <Avatar :src="row.avatar" :name="row.name" size="sm" aria-hidden="true" />
          <span class="staff-table-preview__detail"><strong>{{ row.name }}</strong><small>{{ row.role }}</small></span>
        </div>
      </template>
      <template #cell-email="{ row }">
        <span class="staff-table-preview__detail">{{ row.email }}<small>{{ row.phone }}</small></span>
      </template>
      <template #cell-registered="{ row }">
        <span class="staff-table-preview__detail">{{ date.format(new Date(row.registered)) }}<small>{{ time.format(new Date(row.registered)) }}</small></span>
      </template>
      <template #cell-countryName="{ row }">
        <div class="staff-table-preview__location">
          <img :src="phoneFlag(row.country)" alt="" width="16" height="12" />
          <span class="staff-table-preview__detail">{{ row.countryName }}<small>{{ row.city }}</small></span>
        </div>
      </template>
      <template #cell-salary="{ row }">
        <span class="staff-table-preview__detail">{{ amounts.format(row.salary) }}<small>USD</small></span>
      </template>
      <template #cell-actions="{ row }">
        <div class="staff-table-preview__actions">
          <IconButton variant="ghost" effect="bloom" size="sm" :label="actionLabel('Редактировать {name}', row)" :title="t('Редактировать')" @click="openEditor(row)"><IconPencil :size="16" /></IconButton>
          <IconButton variant="ghost" effect="bloom" size="sm" :label="actionLabel('Удалить {name}', row)" :title="t('Удалить')" @click="requestDeletion([row.id], row.name)"><IconTrash :size="16" /></IconButton>
        </div>
      </template>
    </Table>
    <Dialog v-model="dialogOpen" :title="dialogTitle" width="26rem" @after-close="onDialogClosed">
      <p v-if="deletion">{{ deletion.name ? t('Удалить {name} из таблицы?').replace('{name}', deletion.name)
        : countLabel('Будет удалено записей: {count}', deletion.keys.length) }}</p>
      <form v-else :id="formId" class="staff-table-preview__form" @submit.prevent="save">
        <Field v-slot="{ id }" :label="t('Имя сотрудника')" required><Input :id="id" v-model="name" required /></Field>
        <Field v-slot="{ id }" :label="t('Электронная почта')" required><Input :id="id" v-model="email" type="email" required /></Field>
      </form>
      <template #footer="{ close }">
        <Button variant="secondary" @click="close()">{{ t('Отмена') }}</Button>
        <Button v-if="deletion" variant="danger" @click="removeRows">{{ t('Удалить') }}</Button>
        <Button v-else type="submit" :form="formId">{{ t('Сохранить') }}</Button>
      </template>
    </Dialog>
  </section>
</template>
