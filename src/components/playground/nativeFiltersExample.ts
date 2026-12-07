import { mountDataFilters } from '@palmui/filters/dom'
import { compileFilter } from '@palmui/filters'
import { mountFiltersDemo, type FiltersDemoConfig } from './filtersDemo.mjs'
import demoSource from './filtersDemo.mjs?raw'
import demoStyles from './filtersDemo.css?raw'
import { example, json } from './nativeExampleFactory'
import { filterExampleFields, filterExampleRows, initialFilter, exampleFilterLabels, exampleOperatorLabels } from './dataFiltersExample'
import type { PlaygroundValues } from './types'

export function nativeFiltersExample(values:PlaygroundValues,t:(message:string)=>string,locale:string){
  function settings(values:PlaygroundValues,t:(message:string)=>string,locale:string):FiltersDemoConfig{
    return {
      fields:filterExampleFields(t),value:initialFilter,rows:filterExampleRows(t),locale:locale==='en'?'en-US':'ru-RU',
      labels:exampleFilterLabels(t),operatorLabels:exampleOperatorLabels(t),
      variant:values.variant==='fields'?'fields':'conditions',applyMode:values.applyMode==='apply'?'apply':'instant',
      size:values.size==='sm'||values.size==='lg'?values.size:'md',radius:values.radius==='full'||values.radius==='md'?values.radius:'sm',
      maxChips:typeof values.maxChips==='number'?values.maxChips:0,allowOr:values.allowOr===true,allowGroups:values.allowGroups===true,responsive:values.responsive===true,
      disabled:values.disabled===true,loading:values.loading===true,showResultCount:values.showResultCount===true,
      views:values.showViews===true?[{id:'popular',label:t('Популярные'),filter:initialFilter}]:undefined,
      demoLabels:Object.fromEntries(Object.entries({heading:'Материалы',title:'Заголовок',status:'Статус',views:'Просмотры',date:'Дата публикации',published:'Опубликовано',draft:'Черновик',empty:'Нет материалов по этим условиям',results:'Результатов'}).map(([key,message])=>[key,t(message)])),
    }
  }
  const config=settings(values,t,locale)
  const ports={mountDataFilters,compileFilter}
  let mounted:ReturnType<typeof mountFiltersDemo>|undefined
  const markup='<section data-demo="filters" class="data-filters-demo"></section>'
  const generated=[
    "import { mountDataFilters } from '@palmui/filters/dom'",
    '// Demo-only layout styles; the editor uses the independent package CSS.',
    "const style = document.createElement('style'); style.textContent = "+json(demoStyles)+"; root.append(style)",
    demoSource.replace('export function mountFiltersDemo','function mountFiltersDemo'),
    'const config = '+json(config),
    'const demo = mountFiltersDemo(el("filters"), config, { mountDataFilters, compileFilter })',
    '// demo.destroy() when unmounting',
  ].join('\n')
  return {
    ...example('filters',['compileFilter'],markup,generated,(_,el)=>{
      const demo=mountFiltersDemo(el('filters'),config,ports);mounted=demo
      return ()=>{if(mounted===demo)mounted=undefined;demo.destroy()}
    },['@palmui/forms/styles.css','@palmui/select/styles.css','@palmui/popover/styles.css','@palmui/modal/styles.css','@shelamkoff/date-picker/style.css']),
    update(values:PlaygroundValues,t:(message:string)=>string,locale:string){mounted?.update(settings(values,t,locale))},
  }
}
