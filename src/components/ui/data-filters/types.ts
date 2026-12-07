import type { Component } from 'vue'
import type { FieldSize, Tone } from '../types'
import type { FilterField as CoreFilterField, FilterOption as CoreFilterOption, FilterOperator, FilterValue, FilterView } from '@palmui/filters'
export type { FilterCombinator, FilterOperator, FilterScalar, FilterValue, FilterRule, FilterExpression, FilterGroup, FilterNode, FilterView } from '@palmui/filters'

export type FilterField = CoreFilterField<Component, Tone>
export type FilterOption = CoreFilterOption<Tone>
export interface DataFiltersLabels {
  filters: string; active: string; add: string; addGroup: string; chooseField: string; searchFields: string; noFields: string;
  clear: string; cancel: string; apply: string; done: string; back: string; close: string; field: string; operator: string;
  value: string; lower: string; upper: string; and: string; or: string; group: string; edit: string; remove: string;
  empty: string; invalid: string; yes: string; no: string; loading: string; views: string; all: string; results: (count: number) => string;
  invalidRange?: string;
  searchOptions: string; noOptions: string; noMatches: string; selectAll: string; clearSelection: string;
  advanced: string; anySelected: string; allSelected: string; pendingChanges: string;
}
export interface DataFiltersProps {
  fields: readonly FilterField[]
  variant?: 'conditions' | 'fields'
  applyMode?: 'instant' | 'apply'
  size?: FieldSize
  radius?: 'sm' | 'md' | 'full'
  tone?: Tone
  allowOr?: boolean
  allowGroups?: boolean
  responsive?: boolean
  disabled?: boolean
  loading?: boolean
  resultCount?: number | null
  maxChips?: number
  locale?: string
  views?: readonly FilterView[]
  labels?: Partial<DataFiltersLabels>
  operatorLabels?: Partial<Record<FilterOperator, string>>
}
export interface FilterValueSlot { field: FilterField; operator: FilterOperator; value: FilterValue; disabled: boolean; setValue: (value: FilterValue) => void }
