// Framework-independent staff demo. All application data changes remain outside the table renderer.
export function mountStaffTableDemo(host, initial, ports) {
  const {mountTable,mountSelect,mountModalHost}=ports,document=host.ownerDocument
  let config=initial,labels=config.labels,locale=config.locale,disposed=false,role=null,country=null,query=''
  const hidden=new Set(),changes=new Map(),cache=new Map()
  const make=(tag,cls='',value)=>{const node=document.createElement(tag);node.className=cls;if(value!==undefined)node.textContent=String(value);return node}
  const icons={search:'M3 10a7 7 0 1 0 14 0a7 7 0 1 0-14 0M21 21l-6-6',x:'M18 6l-12 12M6 6l12 12',edit:'M15 5l4 4M4 20l4-1L20 7a2.8 2.8 0 0 0-4-4L4 15z',remove:'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',hide:'M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9 5a11 11 0 0 1 12 7 12 12 0 0 1-3 4M6.5 6.5A13 13 0 0 0 3 12c2 5 6 7 9 7 1.6 0 3-.4 4-1',email:'M4 4h16v16H4zM4 7l8 6 8-6',registered:'M4 6h16v14H4zM8 3v6M16 3v6M4 11h16',countryName:'M9 18l-6 3V6l6-3 6 3 6-3v15l-6 3zM9 3v15M15 6v15',salary:'M4 6h16v14H4zM4 6l13-3M20 11h-5v4h5'}
  function icon(name){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','16');svg.setAttribute('height','16');svg.setAttribute('fill','none')
    svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','2');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true')
    const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',icons[name]);svg.append(p);return svg
  }
  function button(label,variant='secondary',glyph,iconOnly=false){
    const node=make('button','palm-ui-button palm-ui-button--sm palm-ui-button--'+variant+(iconOnly?' palm-ui-button--icon':''))
    node.type='button';node.setAttribute('aria-label',label)
    const content=make('span','palm-ui-button__content')
    if(glyph){const mark=make('span','palm-ui-button__icon');mark.setAttribute('aria-hidden','true');mark.append(icon(glyph));content.append(mark)}
    if(!iconOnly)content.append(document.createTextNode(label))
    node.append(content);if(iconOnly)node.dataset.effect='bloom';return node
  }
  const heading=make('header','staff-table-preview__heading'),title=make('h2'),badge=make('span','palm-ui-badge palm-ui-badge--neutral')
  heading.append(title,badge)
  const tools=make('div','staff-table-preview__tools'),searchRoot=make('div','staff-table-preview__search palm-ui-search-input palm-ui-field-appearance--filled')
  const shell=make('span','palm-ui-input-shell'),leading=make('span','palm-ui-input-adornment palm-ui-input-adornment--leading'),trailing=make('span','palm-ui-input-adornment palm-ui-input-adornment--trailing')
  shell.dataset.adorned='true';shell.style.setProperty('--palm-input-leading-width','16px');leading.append(icon('search'))
  const search=make('input','palm-ui-input palm-ui-field-size--sm');search.type='search';search.autocomplete='off'
  const clear=make('button','palm-ui-input-action palm-ui-search-input__clear');clear.type='button';clear.append(icon('x'));trailing.append(clear);trailing.hidden=true
  shell.append(leading,search,trailing);searchRoot.append(shell)
  const roleHost=make('div'),countryHost=make('div'),restore=button(labels.restore,'ghost');restore.classList.add('staff-table-preview__restore');restore.hidden=true
  tools.append(searchRoot,roleHost,countryHost,restore)
  const tableHost=make('div','staff-table-preview__table'),dialogHost=make('div','staff-table-preview__dialogs')
  host.append(heading,tools,tableHost,dialogHost)
  const modal=mountModalHost(dialogHost)
  let binding,roleSelect,countrySelect,columns,bulkActions,date,time,amounts
  function configureLocale(){
    labels=config.labels;locale=config.locale
    date=new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeZone:'UTC'})
    time=new Intl.DateTimeFormat(locale,{timeStyle:'short',timeZone:'UTC'})
    amounts=new Intl.NumberFormat(locale)
    columns=config.columns.map(column=>({...column,value:row=>column.key==='actions'?null:row[column.key]}))
    bulkActions=[{id:'hide',label:labels.hide,variant:'secondary'},{id:'remove',label:labels.remove,variant:'danger'}]
    search.placeholder=labels.search;search.setAttribute('aria-label',labels.search);clear.setAttribute('aria-label',labels.clearSearch)
    restore.setAttribute('aria-label',labels.restore);restore.querySelector('.palm-ui-button__content').textContent=labels.restore
  }
  configureLocale()
  function allRows(){
    const next=[]
    for(const original of config.rows){
      const change=changes.get(original.id)
      if(change===null)continue
      const previous=cache.get(original.id)
      const row=previous&&previous.original===original&&previous.change===change?previous.row:{...original,...change}
      cache.set(original.id,{original,change,row});next.push(row)
    }
    return next
  }
  function visibleRows(rows){
    if(config.empty)return []
    const term=query.trim().toLocaleLowerCase(locale)
    return rows.filter(row=>!hidden.has(row.id)&&(!role||row.roleKey===role)&&(!country||row.country===country)&&[row.name,row.email,row.phone,row.role,row.countryName,row.city].some(value=>String(value).toLocaleLowerCase(locale).includes(term)))
  }
  const getOptions=(rows,key,label)=>[...new Map(rows.map(row=>[row[key],row[label]])).entries()].map(([value,label])=>({value,label}))
  function detail(primary,secondary,strong=false){
    const node=make('span','staff-table-preview__detail')
    if(strong)node.append(make('strong','',primary));else node.append(document.createTextNode(String(primary)))
    node.append(make('small','',secondary));return node
  }
  function avatar(row){
    const node=make('span','palm-ui-avatar palm-ui-avatar--sm');node.dataset.shape='circle';node.setAttribute('aria-hidden','true')
    const fallback=make('span','palm-ui-avatar__fallback',row.name.split(/\s+/).map(s=>Array.from(s)[0]??'').filter(Boolean).slice(0,2).join('').toUpperCase())
    const image=make('img','palm-ui-avatar__image');image.alt='';image.decoding='async';image.draggable=false
    image.addEventListener('load',()=>{image.dataset.loaded='true';fallback.remove()},{once:true})
    image.addEventListener('error',()=>image.remove(),{once:true})
    node.append(fallback,image);image.src=row.avatar
    return node
  }
  function named(template,row){return template.replace('{name}',()=>row.name)}
  function renderCell({row,column,value}){
    if(column.key==='name'){const node=make('div','staff-table-preview__identity');node.append(avatar(row),detail(row.name,row.role,true));return node}
    if(column.key==='email')return detail(row.email,row.phone)
    if(column.key==='registered'){const stamp=new Date(row.registered);return detail(date.format(stamp),time.format(stamp))}
    if(column.key==='countryName'){
      const node=make('div','staff-table-preview__location'),flag=make('span','fi fi-'+row.country.toLowerCase());flag.style.inlineSize='16px';flag.style.blockSize='12px';flag.setAttribute('aria-hidden','true')
      node.append(flag,detail(row.countryName,row.city));return node
    }
    if(column.key==='salary')return detail(amounts.format(row.salary),'USD')
    if(column.key==='actions'){
      const node=make('div','staff-table-preview__actions'),edit=button(named(labels.editName,row),'ghost','edit',true),remove=button(named(labels.removeName,row),'ghost','remove',true)
      edit.title=labels.edit;remove.title=labels.remove
      edit.onclick=()=>openEditor(row);remove.onclick=()=>requestDeletion([row.id],row.name);node.append(edit,remove);return node
    }
    return value==null?'—':String(value)
  }
  function renderHeader({column}){
    if(!['email','registered','countryName','salary'].includes(column.key))return column.label
    const fragment=document.createDocumentFragment();fragment.append(icon(column.key),document.createTextNode(column.label));return fragment
  }
  function renderBulkAction(action){
    const fragment=document.createDocumentFragment(),mark=make('span','palm-ui-button__icon');mark.setAttribute('aria-hidden','true');mark.append(icon(action.id));fragment.append(mark,document.createTextNode(action.label));return fragment
  }
  const rowKey=row=>row.id
  function tableOptions(rows){
    return {caption:config.caption,rows,columns,rowKey,locale,hideCaption:true,selectable:true,striped:config.striped,gridLines:config.gridLines,modifierRowSelection:config.modifierRowSelection,
      rowSelectionLabel:row=>named(labels.selectName,row),selectAllLabel:labels.selectAll,emptyText:config.empty?labels.empty:labels.notFound,
      bulkActionsOptions:config.bulkActionsOptions,bulkActions,renderBulkAction,bulkActionsLabel:labels.bulkLabel,clearSelectionLabel:labels.clearSelection,selectedCountLabel:count=>labels.selected.replace('{count}',String(count)),
      renderCell,renderHeader,rowMenu:()=>[{id:'edit',items:[{id:'edit',label:labels.edit}]},{id:'remove',items:[{id:'remove',label:labels.remove,danger:true}]}],
      onRowAction:({row,item})=>item.id==='edit'?openEditor(row):requestDeletion([row.id],row.name),
      onBulkAction:(action,context)=>{if(action.id==='hide'){for(const key of context.selectedKeys)hidden.add(key);context.clearSelection();refresh()}else requestDeletion(context.selectedKeys)},
    }
  }
  function refresh(filters=false){
    if(disposed)return
    const all=allRows(),rows=visibleRows(all)
    title.textContent=config.caption;badge.textContent=String(rows.length);restore.hidden=!hidden.size;trailing.hidden=!search.value
    if(filters){
      roleSelect.update({options:getOptions(all,'roleKey','role'),placeholder:labels.role,modelValue:role})
      countrySelect.update({options:getOptions(all,'country','countryName'),placeholder:labels.country,modelValue:country})
    }
    binding.update(tableOptions(rows))
  }
  function footer(container,cancel){
    const bar=make('div','palm-ui-feedback-actions staff-table-preview__dialog-footer')
    const abort=button(labels.cancel,'secondary');abort.onclick=()=>{void cancel()};bar.append(abort);container.append(bar);return bar
  }
  function openEditor(row){
    modal.service.open({title:labels.editTitle,width:'26rem',render(container,{close,cancel}){
      const form=make('form','staff-table-preview__form')
      function field(label,type,value){
        const wrapper=make('label','palm-ui-field palm-ui-field--standard palm-ui-field-appearance--filled')
        const input=make('input','palm-ui-input');input.type=type;input.required=true;input.value=value
        wrapper.append(make('span','palm-ui-field__label',label),input);form.append(wrapper);return input
      }
      const name=field(labels.employeeName,'text',row.name),email=field(labels.employeeEmail,'email',row.email)
      container.append(form);const bar=footer(container,cancel),save=button(labels.save,'primary');save.onclick=()=>form.requestSubmit();bar.append(save)
      form.onsubmit=event=>{event.preventDefault();if(!name.value.trim()||!email.value.trim())return;changes.set(row.id,{name:name.value.trim(),email:email.value.trim()});refresh(true);void close()}
    }})
  }
  function requestDeletion(keys,name){
    const selected=[...keys]
    modal.service.open({title:name?labels.removeTitle:labels.removeSelectedTitle,width:'26rem',render(container,{close,cancel}){
      container.append(make('p','',name?labels.removeQuestion.replace('{name}',()=>name):labels.removeCount.replace('{count}',String(selected.length))))
      const bar=footer(container,cancel),remove=button(labels.remove,'danger');bar.append(remove)
      remove.onclick=()=>{const removing=new Set(selected);for(const key of selected){changes.set(key,null);hidden.delete(key);cache.delete(key)}binding.setSelectedKeys(binding.getSnapshot().selectedKeys.filter(key=>!removing.has(key)));refresh(true);void close()}
    },onEvent:event=>{if(event.type==='after-close')search.focus({preventScroll:true})}})
  }
  const initialRows=allRows()
  roleSelect=mountSelect(roleHost,{options:getOptions(initialRows,'roleKey','role'),size:'sm',placeholder:labels.role,clearable:true,onChange:value=>{role=typeof value==='string'?value:null;refresh()}})
  countrySelect=mountSelect(countryHost,{options:getOptions(initialRows,'country','countryName'),size:'sm',placeholder:labels.country,clearable:true,onChange:value=>{country=typeof value==='string'?value:null;refresh()}})
  binding=mountTable(tableHost,tableOptions(visibleRows(initialRows)))
  search.oninput=()=>{query=search.value;refresh()}
  const clearSearch=()=>{search.value='';query='';refresh();search.focus({preventScroll:true})}
  clear.onclick=clearSearch;search.onkeydown=event=>{if(event.key==='Escape'&&search.value){event.preventDefault();clearSearch()}}
  restore.onclick=()=>{hidden.clear();refresh()}
  refresh()
  return {
    update(next){
      if(disposed)return
      const sameLocale=next.locale===locale
      config=sameLocale?{...next,rows:config.rows,columns:config.columns,labels:config.labels}:next
      if(!sameLocale){cache.clear();configureLocale()}
      refresh(!sameLocale)
    },
    destroy(){
      if(disposed)return;disposed=true
      modal.destroy();roleSelect.destroy();countrySelect.destroy();binding.destroy();cache.clear();changes.clear();hidden.clear()
      heading.remove();tools.remove();tableHost.remove();dialogHost.remove()
    },
  }
}
