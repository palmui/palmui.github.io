// @ts-check
import { mountSearchInput } from '@palmui/forms/search'
import { mountChoiceChips } from '@palmui/choice'
import { mountAvatar } from '@palmui/cards'
import { mountVideoCard } from '@palmui/media/card'

/** @typedef {'catalog'|'cards'} SearchMode */
/** @typedef {{id:string,title:string,keywords:string,scope:string,href?:string,description?:string,thumbnail?:string,duration?:number,initials?:string}} SearchItem */
/** @typedef {{value:string,label:string}} SearchScope */
/** @typedef {{catalog:readonly SearchItem[],cards:readonly SearchItem[],scopes:Record<SearchMode,readonly SearchScope[]>}} SearchData */
/** @typedef {{query:string,mode:SearchMode,scopes:readonly (string|number)[]}} SearchRequest */
/** @typedef {{clear:string,clearLabel:string,panel:string,loading:string,scope:string,results:string,popular:string,empty:string,repository:string}} SearchLabels */
/** @typedef {{value:string,label:string,placeholder:string,appearance:NonNullable<import('@palmui/forms/search').SearchInputOptions['appearance']>,size:NonNullable<import('@palmui/forms/search').SearchInputOptions['size']>,clearable:boolean,disabled:boolean,readonly:boolean,clearText:boolean,mode:SearchMode,showFilters:boolean,showFooter:boolean,simulateRequest:boolean,data:SearchData,labels:SearchLabels}} SearchDemoOptions */
/** @typedef {import('@palmui/forms/search').SearchPanelContext} PanelContext */

/** The demo's catalog is application data, not a component responsibility.
 * @param {SearchRequest} request
 * @param {SearchData} data
 * @param {(text:string)=>string} [translate]
 */
export function matchSearchResults(request, data, translate = text => text) {
  const { query, mode, scopes } = request
  const source = data[mode]
  const items = scopes.length ? source.filter(item => scopes.includes(item.scope)) : source
  if (!query) {
    if (mode === 'cards') return items
    return !scopes.length || scopes.length === data.scopes.catalog.length
      ? items.filter(item => ['fields', 'select', 'tabs'].includes(item.id)) : items.slice(0, 5)
  }
  const byTitle = items.filter(item => translate(item.title).toLocaleLowerCase().includes(query))
  const byKeyword = items.filter(item => !byTitle.includes(item) && (translate(item.description ?? '') + ' ' + item.keywords).toLocaleLowerCase().includes(query))
  const results = [...byTitle, ...byKeyword]
  return mode === 'cards' ? results : results.slice(0, 5)
}

// Tabler Icons, MIT. Only these trusted, constant paths are used.
const paths = {
  fields:['M12 3a3 3 0 0 0 -3 3v12a3 3 0 0 0 3 3','M6 3a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3','M13 7h7a1 1 0 0 1 1 1v8a1 1 0 0 1 -1 1h-7','M5 7h-1a1 1 0 0 0 -1 1v8a1 1 0 0 0 1 1h1','M17 12h.01','M13 12h.01'],
  navigation:['M8 16l2 -6l6 -2l-2 6l-6 2','M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0','M12 3l0 2','M12 19l0 2','M3 12l2 0','M19 12l2 0'],
  other:['M4 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0','M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0','M18 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0'],
  video:['M15 10l4.553 -2.276a1 1 0 0 1 1.447 .894v6.764a1 1 0 0 1 -1.447 .894l-4.553 -2.276v-4','M3 8a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2l0 -8'],
  articles:['M14 3v4a1 1 0 0 0 1 1h4','M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2','M9 9l1 0','M9 13l6 0','M9 17l6 0'],
  people:['M5 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0','M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2','M16 3.13a4 4 0 0 1 0 7.75','M21 21v-2a4 4 0 0 0 -3 -3.85'],
  arrow:['M17 7l-10 10','M8 7l9 0l0 9'], plus:['M12 5l0 14','M5 12l14 0'], check:['M5 12l5 5l10 -10']
}
/** @param {Document} document @param {keyof typeof paths} name @param {number} [size] */
function icon(document,name,size=14) {
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg')
  for(const [key,value] of Object.entries({width:String(size),height:String(size),viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'2','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(key,value)
  for(const d of paths[name]){const path=document.createElementNS(ns,'path');path.setAttribute('d',d);svg.append(path)}
  return svg
}
/** @param {Document} document */
function choiceMark(document){
  const svg=icon(document,'plus');svg.classList.add('palm-ui-choice-chip__mark')
  const ns='http://www.w3.org/2000/svg'
  const unselected=document.createElementNS(ns,'g'),selected=document.createElementNS(ns,'g')
  unselected.dataset.choiceMark='unselected';selected.dataset.choiceMark='selected'
  unselected.append(...svg.childNodes);selected.append(...icon(document,'check').childNodes)
  svg.append(selected,unselected);return svg
}
let sequence=0
/** @param {HTMLElement} host @param {SearchDemoOptions} initial
 * @param {(value:string)=>void} [onChange]
 * @param {(id:string)=>void} [navigate]
 */
export function mountSearchDemo(host, initial, onChange = () => {}, navigate) {
  const document=host.ownerDocument
  const container=document.createElement('div');container.className='search-preview';host.append(container)
  let config=initial,disposed=false
  /** @type {readonly (string|number)[]} */
  let scopes=[]
  /** @type {ReturnType<typeof setTimeout>|undefined} */
  let timer
  /** @type {ReturnType<typeof mountSearchInput>|undefined} */
  let binding
  /** @returns {SearchRequest} */
  const request=()=>({query:config.value.trim().toLocaleLowerCase(),mode:config.mode,scopes:config.showFilters?scopes:[]})
  let resolved=request(),requested=JSON.stringify(resolved),loading=false
  const cancel=()=>{if(timer!==undefined)clearTimeout(timer);timer=undefined}
  /** @template {keyof HTMLElementTagNameMap} K @param {K} tag @param {string} [classes] @returns {HTMLElementTagNameMap[K]} */
  function make(tag,classes=''){const element=document.createElement(tag);element.className=classes;return element}
  /** @param {string} message */
  function paragraph(message){const p=make('p','search-preview__heading');p.textContent=message;return p}
  /** @param {MouseEvent} event */
  const exact=event=>!event.ctrlKey&&!event.metaKey&&!event.altKey&&!event.shiftKey&&event.button===0
  /** @param {HTMLElement} panel @param {PanelContext} initialContext */
  function renderPanel(panel,initialContext){
    let context=initialContext,filterKey='',resultsKey='',footerKey=''
    /** @type {ReturnType<typeof mountChoiceChips>|undefined} */
    let chips
    /** @type {(()=>void)[]} */
    let resultCleanups=[]
    const filters=make('div','palm-ui-search-input__filters'),results=make('div'),footer=make('div','palm-ui-search-input__footer')
    panel.append(results)
    const groupId='palm-search-demo-'+(++sequence)
    function releaseResults(){for(const destroy of resultCleanups.splice(0).reverse())destroy();results.replaceChildren()}
    function refreshFilters(){
      const key=JSON.stringify([config.showFilters,config.mode,config.labels.scope,config.data.scopes[config.mode]])
      if(key===filterKey)return
      filterKey=key;chips?.destroy();chips=undefined;filters.replaceChildren()
      if(!config.showFilters){filters.remove();return}
      if(filters.parentNode!==panel)panel.prepend(filters)
      const group=make('div','palm-ui-choice-chips');group.dataset.variant='soft';group.setAttribute('aria-label',config.labels.scope);filters.append(group)
      const buttons=config.data.scopes[config.mode].map(option=>{
        const button=make('button','palm-ui-choice-chip'),glyph=make('span','palm-ui-choice-chip__icon'),label=make('span','palm-ui-choice-chip__label')
        button.type='button';glyph.setAttribute('aria-hidden','true')
        if(Object.hasOwn(paths,option.value))glyph.append(icon(document,/** @type {keyof typeof paths} */(option.value)))
        label.textContent=option.label;button.append(glyph,label,choiceMark(document));group.append(button);return {value:option.value,button}
      })
      chips=mountChoiceChips(group,buttons,{value:[...scopes],mode:'multiple',onChange(value){scopes=Array.isArray(value)?[...value]:[];applyRequest()}})
    }
    /** @param {readonly SearchItem[]} matches */
    function renderCatalog(matches){
      const label=context.query.trim()?config.labels.results:config.labels.popular
      results.append(paragraph(label))
      const list=make('ul','search-preview__results');list.setAttribute('role','list');list.setAttribute('aria-label',label);results.append(list)
      for(const item of matches){
        const li=make('li'),link=make('a','palm-ui-dropdown-menu__item'),text=make('span')
        link.href=item.href??'#'+item.id;text.textContent=item.title;link.append(text,icon(document,'arrow'))
        link.addEventListener('click',event=>{if(!exact(event))return;if(navigate){event.preventDefault();context.close();navigate(item.id)}else context.close()})
        li.append(link);list.append(li)
      }
    }
    /** @param {SearchItem} item */
    function resultText(item){
      const text=make('span','search-result-groups__text'),title=make('strong'),description=make('small')
      title.textContent=item.title;description.textContent=item.description??'';text.append(title,description);return text
    }
    /** @param {readonly SearchItem[]} matches */
    function renderCards(matches){
      const groups=make('div','search-result-groups');results.append(groups)
      for(const scope of config.data.scopes.cards){
        const items=matches.filter(item=>item.scope===scope.value);if(!items.length)continue
        const section=make('section','search-result-groups__section'),heading=make('h2','search-result-groups__heading')
        heading.id=groupId+'-'+scope.value;heading.textContent=scope.label;section.setAttribute('aria-labelledby',heading.id);section.append(heading);groups.append(section)
        const list=make('ul',scope.value==='video'?'search-result-groups__videos':'search-result-groups__list');list.setAttribute('role','list');section.append(list)
        for(const item of items){
          const li=make('li');list.append(li)
          if(scope.value==='video'){
            const card=mountVideoCard(li,{title:item.title,description:item.description,thumbnail:item.thumbnail,duration:item.duration,href:item.href,onClick(event){if(exact(event))context.close()}})
            resultCleanups.push(()=>card.destroy())
          }else if(scope.value==='articles'){
            const link=make('a','palm-ui-dropdown-menu__item search-result-groups__row'),file=make('span','search-result-groups__file')
            link.href=item.href??'#';file.setAttribute('aria-hidden','true');file.append(icon(document,'articles',18))
            const arrow=icon(document,'arrow');arrow.classList.add('search-result-groups__arrow')
            link.append(file,resultText(item),arrow);link.addEventListener('click',event=>{if(exact(event))context.close()});li.append(link)
          }else{
            li.className='search-result-groups__row search-result-groups__person'
            const avatar=mountAvatar(li,{name:item.title,fallback:item.initials});avatar.element.setAttribute('aria-hidden','true');li.append(resultText(item));resultCleanups.push(()=>avatar.destroy())
          }
        }
      }
    }
    function refreshResults(){
      const matches=context.loading?[]:matchSearchResults(resolved,config.data)
      const key=JSON.stringify([config.mode,config.labels,context.loading,Boolean(context.query.trim()),matches])
      if(key===resultsKey)return
      resultsKey=key;releaseResults()
      // The wrappers only provide stable ownership, not new layout boxes.
      results.style.display='contents'
      if(context.loading){results.append(paragraph(config.labels.loading));return}
      if(!matches.length){const empty=paragraph(config.labels.empty);empty.setAttribute('role','status');results.append(empty);return}
      if(config.mode==='cards')renderCards(matches);else renderCatalog(matches)
    }
    function refreshFooter(){
      const value=context.query.trim(),key=JSON.stringify([config.showFooter,value,config.labels.repository])
      if(key===footerKey)return
      footerKey=key;footer.replaceChildren()
      if(!config.showFooter||!value){footer.remove();return}
      if(footer.parentNode!==panel)panel.append(footer)
      const link=make('a','palm-ui-dropdown-menu__item search-preview__footer-link'),label=make('span')
      link.href='https://github.com/palmui/palmui.github.io/search?'+new URLSearchParams({q:value});link.target='_blank';link.rel='noopener'
      label.textContent=config.labels.repository;link.append(label,icon(document,'arrow'));link.addEventListener('click',event=>{if(exact(event))context.close()});footer.append(link)
    }
    /** @param {PanelContext} next */
    function update(next){context=next;refreshFilters();refreshResults();refreshFooter()}
    update(initialContext)
    return {update,destroy(){chips?.destroy();releaseResults();filters.remove();results.remove();footer.remove()}}
  }
  /** @param {Document} document */
  let clearText=document=>document.createTextNode(config.labels.clear)
  function present(){
    binding?.update({value:config.value,label:config.label,placeholder:config.placeholder,appearance:config.appearance,size:config.size,
      clearable:config.clearable,disabled:config.disabled,readonly:config.readonly,loading,loadingLabel:config.labels.loading,
      clearLabel:config.labels.clearLabel,dropdownLabel:config.labels.panel,renderClear:config.clearText?clearText:undefined})
  }
  function applyRequest(){
    const next=request(),key=JSON.stringify(next)
    if(key!==requested||(!config.simulateRequest&&loading)){
      cancel();requested=key
      loading=Boolean(next.query&&config.simulateRequest)
      if(!loading)resolved=next
      else timer=setTimeout(()=>{timer=undefined;if(disposed)return;resolved=next;loading=false;present()},240)
    }
    present()
  }
  try{binding=mountSearchInput(container,{value:config.value,label:config.label,placeholder:config.placeholder,appearance:config.appearance,size:config.size,
    clearable:config.clearable,disabled:config.disabled,readonly:config.readonly,clearLabel:config.labels.clearLabel,dropdownLabel:config.labels.panel,
    loadingLabel:config.labels.loading,renderClear:config.clearText?clearText:undefined,renderPanel,onChange(value){config={...config,value};applyRequest();onChange(value)}})
  }catch(cause){container.remove();throw cause}
  return {
    /** @param {SearchDemoOptions} next */
    update(next){if(disposed)return;if(next.mode!==config.mode)scopes=[];if(next.labels.clear!==config.labels.clear)clearText=document=>document.createTextNode(next.labels.clear);config=next;applyRequest()},
    destroy(){if(disposed)return;disposed=true;cancel();try{binding?.destroy()}finally{binding=undefined;container.remove()}}
  }
}
