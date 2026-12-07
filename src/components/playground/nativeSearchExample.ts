import { mountSearchDemo } from './searchDemo.mjs'
import searchSource from './searchDemo.mjs?raw'
import resultCss from './searchResultGroups.css?raw'
import { searchCatalog, searchCards, searchScopes } from './searchInputExample'
import { json, type NativeExample } from './nativeExampleFactory'
import type { PlaygroundValues, PropValue } from './types'
import './searchResultGroups.css'

type Translate = (message:string)=>string
type Config=Parameters<typeof mountSearchDemo>[1]
const text=(v:PlaygroundValues,key:string)=>typeof v[key]==='string'?String(v[key]):''
const flag=(v:PlaygroundValues,key:string)=>v[key]===true
const choice=<const T extends string>(v:PlaygroundValues,key:string,items:readonly T[],fallback:T):T=>items.find(item=>item===v[key])??fallback
function settings(v:PlaygroundValues,t:Translate):Config {
 const translateItems=(items:typeof searchCatalog)=>items.map(item=>({...item,title:t(item.title),description:t(item.description??'')}))
 const translateScopes=(items:typeof searchScopes.catalog|typeof searchScopes.cards)=>items.map(item=>({...item,label:t(item.label)}))
 return {
   value:text(v,'value'),label:text(v,'label'),placeholder:text(v,'placeholder'),
   appearance:choice(v,'appearance',['subtle','filled','transparent','transparent-strong','borderless','borderless-raised'],'filled'),
   size:choice(v,'size',['sm','md','lg'],'md'),clearable:flag(v,'clearable'),disabled:flag(v,'disabled'),readonly:flag(v,'readonly'),
   clearText:v.clearContent==='text',mode:v.resultMode==='cards'?'cards':'catalog',showFilters:flag(v,'showFilters'),showFooter:flag(v,'showFooter'),simulateRequest:flag(v,'simulateRequest'),
   data:{catalog:translateItems(searchCatalog),cards:translateItems(searchCards),scopes:{catalog:translateScopes(searchScopes.catalog),cards:translateScopes(searchScopes.cards)}},
   labels:{clear:t('Очистить'),clearLabel:t('Очистить поиск'),panel:t('Панель поиска'),loading:t('Идёт поиск…'),scope:t('Область поиска'),results:t('Результаты поиска'),popular:t('Популярные компоненты'),empty:t('Ничего не найдено'),repository:t('Поиск в репозитории')},
 }
}
export function nativeSearchExample(values:PlaygroundValues,t:Translate,onUpdate:(key:string,value:PropValue)=>void,navigate:(id:string)=>void):NativeExample {
 const initial=settings(values,t)
 let binding:ReturnType<typeof mountSearchDemo>|undefined
 const source=[
   "import '@palmui/tokens/palm.css'",
   "import '@palmui/styles/index.css'",
   "import '@palmui/forms/styles.css'",
   "import '@palmui/popover/dropdown-menu.css'",
   "import '@palmui/choice/styles.css'",
   "import '@palmui/cards/styles.css'",
   "import '@palmui/media/styles.css'",
   "import '@palmui/modal/styles.css'",
   '',
   searchSource,
   '// Demo styles (application-owned result layout).',
   'const style=document.createElement("style");style.textContent='+json(".search-preview { min-inline-size: 0; }\n.search-preview__heading { margin: var(--palm-space-2) var(--palm-space-2) var(--palm-space-1); color: var(--palm-dropdown-menu-muted); font-size: var(--palm-font-size-xs); }\n.search-preview__results { margin: 0; padding: 0; list-style: none; }\n.search-preview__results a, .search-preview__footer-link { box-sizing: border-box; justify-content: space-between; text-decoration: none; }\n.search-preview__results a svg { color: var(--palm-dropdown-menu-muted); }\n.search-preview { inline-size: min(100%, 23rem); }\n")+'; document.head.append(style)',
   'const resultStyle=document.createElement("style");resultStyle.textContent='+json(resultCss)+';document.head.append(resultStyle)',
   '// HTML: <div id="palm-example"></div>',
   'const demo = mountSearchDemo(document.querySelector("#palm-example"), '+json(initial)+', query=>console.log(query))',
   '// demo.destroy(); style.remove(); resultStyle.remove() when unmounting',
 ].join('\n')
 return {source,mount(root){binding=mountSearchDemo(root,initial,value=>onUpdate('value',value),navigate);return ()=>{binding?.destroy();binding=undefined}},update(v,tr){binding?.update(settings(v,tr))}}
}
