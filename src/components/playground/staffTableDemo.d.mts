import type { mountTable, TableBulkActionsOptions } from '@palmui/table'
import type { mountSelect } from '@palmui/select'
import type { mountModalHost } from '@palmui/modal'
import type { TableExampleRow } from './tableExample'
export interface StaffTableDemoConfig {
  locale: string
  caption: string
  rows: readonly TableExampleRow[]
  columns: readonly { key: string; label: string; sortable?: boolean; rowHeader?: boolean; align?: 'start'|'center'|'end'; headerAriaLabel?: string }[]
  striped: boolean
  gridLines: boolean
  modifierRowSelection: boolean
  empty: boolean
  bulkActionsOptions: TableBulkActionsOptions
  labels: Record<string,string>
}
export function mountStaffTableDemo(host:HTMLElement,config:StaffTableDemoConfig,ports:{mountTable:typeof mountTable;mountSelect:typeof mountSelect;mountModalHost:typeof mountModalHost}):{update(config:StaffTableDemoConfig):void;destroy():void}
