import type { Appearance, FieldSize } from '../types'
import type { SelectValue } from '../select/types'

export interface TypeaheadSelectOption {
  value: SelectValue
  label: string
  disabled?: boolean
}
export interface TypeaheadSelectGroup<T extends TypeaheadSelectOption = TypeaheadSelectOption> {
  label?: string
  options: readonly T[]
}
export interface TypeaheadSelectProps<T extends TypeaheadSelectOption = TypeaheadSelectOption> {
  options?: readonly T[]
  groups?: readonly TypeaheadSelectGroup<T>[]
  label?: string
  id?: string
  name?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
  clearable?: boolean
  clearAriaLabel?: string
  error?: boolean
  size?: FieldSize
  appearance?: Appearance
  /** Align the selected row over the trigger, in the classic item-aligned layout. */
  alignItemWithTrigger?: boolean
  /** Show the placeholder as an option that clears the selection. */
  nullable?: boolean
  dir?: 'ltr' | 'rtl'
}
