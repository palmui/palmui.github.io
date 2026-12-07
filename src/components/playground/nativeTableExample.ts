import { mountTable } from '@palmui/table'
import { mountSelect } from '@palmui/select'
import { mountModalHost } from '@palmui/modal'
import { mountStaffTableDemo, type StaffTableDemoConfig } from './staffTableDemo.mjs'
import staffSource from './staffTableDemo.mjs?raw'
import staffStyles from './staffTableDemo.css?raw'
import flagSource from './nativeFlagAssets.mjs?raw'
import { example, json } from './nativeExampleFactory'
import { tableExampleRows, tableExampleColumnOptions } from './tableExample'
import type { PlaygroundValues } from './types'

export function nativeTableExample(values:PlaygroundValues,t:(message:string)=>string,locale:string){
  function settings(values:PlaygroundValues,t:(message:string)=>string,locale:string):StaffTableDemoConfig{
    const caption=String(values.caption??'').trim()||t('Сотрудники')
    return {
      locale:locale==='ru'?'ru-RU':'en-US',caption,rows:tableExampleRows(locale==='ru'?'ru-RU':'en-US',t),
      columns:tableExampleColumnOptions.map(column=>({...column,label:t(column.label),...('headerAriaLabel' in column?{headerAriaLabel:t(column.headerAriaLabel)}:{})})),
      striped:values.striped===true,gridLines:values.gridLines===true,modifierRowSelection:values.modifierRowSelection===true,empty:values.empty===true,
      bulkActionsOptions:{position:values.bulkActionsPosition==='inline'?'inline':'fixed',align:values.bulkActionsAlign==='start'||values.bulkActionsAlign==='end'?values.bulkActionsAlign:'center',showClear:values.showBulkClear===true},
      labels:Object.fromEntries(Object.entries({search:'Поиск сотрудников',clearSearch:'Очистить поиск',role:'Роль',country:'Страна',restore:'Вернуть скрытых',edit:'Редактировать',remove:'Удалить',hide:'Скрыть',editName:'Редактировать {name}',removeName:'Удалить {name}',selectName:'Выбрать {name}',selectAll:'Выбрать все видимые строки',empty:'Нет данных',notFound:'Сотрудники не найдены',bulkLabel:'Действия с выбранными строками',clearSelection:'Снять выбор',selected:'Выбрано: {count}',editTitle:'Редактировать сотрудника',removeTitle:'Удалить сотрудника',removeSelectedTitle:'Удалить выбранных сотрудников?',removeQuestion:'Удалить {name} из таблицы?',removeCount:'Будет удалено записей: {count}',employeeName:'Имя сотрудника',employeeEmail:'Электронная почта',cancel:'Отмена',save:'Сохранить'}).map(([key,message])=>[key,t(message)])),
    }
  }
  const config=settings(values,t,locale)
  let mounted:ReturnType<typeof mountStaffTableDemo>|undefined
  const ports={mountTable,mountSelect,mountModalHost}
  const markup='<section data-demo="staff" class="staff-table-preview"></section>'
  const generated=[
    "import { mountSelect } from '@palmui/select'",
    "import { mountModalHost } from '@palmui/modal'",
    '// Demo-only layout styles; the table itself uses package CSS.',
    "const style = document.createElement('style'); style.textContent = "+json(staffStyles)+"; root.append(style)",
    staffSource.replace('export function mountStaffTableDemo','function mountStaffTableDemo'),
    flagSource.replaceAll('export function ', 'function '),
    'const config = '+json(config),
    'config.rows = config.rows.map(row => ({ ...row, flag: flagUrl(row.country) }))',
    'const demo = mountStaffTableDemo(el("staff"), config, { mountTable, mountSelect, mountModalHost })',
    '// demo.destroy() when unmounting',
  ].join('\n')
  return {
    ...example('table',['mountTable'],markup,generated,(_,el)=>{
      const demo=mountStaffTableDemo(el('staff'),config,ports);mounted=demo
      return ()=>{if(mounted===demo)mounted=undefined;demo.destroy()}
    },['@palmui/select/styles.css','@palmui/modal/styles.css','@palmui/popover/dropdown-menu.css','@palmui/forms/search-input.css']),
    update(values:PlaygroundValues,t:(message:string)=>string,locale:string){mounted?.update(settings(values,t,locale))},
  }
}
