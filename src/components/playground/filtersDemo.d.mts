import type { FilterExpression } from '@palmui/filters'
import type { NativeDataFiltersOptions, mountDataFilters } from '@palmui/filters/dom'
import type { compileFilter } from '@palmui/filters'
export interface FiltersDemoConfig extends Omit<NativeDataFiltersOptions,'labels'|'value'|'onChange'|'onApply'> {
  locale: string
  value: FilterExpression
  labels: Omit<import('@palmui/filters').DataFiltersLabels,'results'>
  rows: readonly Record<string,string|number|boolean|string[]>[]
  showResultCount: boolean
  demoLabels: Record<string,string>
}
export function mountFiltersDemo(host:HTMLElement,config:FiltersDemoConfig,ports:{mountDataFilters:typeof mountDataFilters;compileFilter:typeof compileFilter}):{update(config:FiltersDemoConfig):void;destroy():void}
