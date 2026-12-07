// Framework-independent demo application using the same sample schema and rows as Vue.
export function mountFiltersDemo(host, initial, ports) {
  const {mountDataFilters,compileFilter}=ports,document=host.ownerDocument
  let config=initial,disposed=false,model=initial.value
  const el=(tag,cls='',value)=>{const node=document.createElement(tag);node.className=cls;if(value!==undefined)node.textContent=String(value);return node}
  const heading=el('h2'),filtersHost=el('div','data-filters-demo__editor'),table=el('table','data-filters-demo__table'),head=el('thead'),body=el('tbody'),empty=el('p','data-filters-demo__empty')
  table.append(head,body);host.append(heading,filtersHost,table,empty)
  const paths={
    title:['M4 5h16M4 9h16M4 13h8M4 17h12'],
    status:['M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0','M9 12l2 2l4 -4'],
    tags:['M3 9v-6h6l12 12l-6 6z','M7.5 7.5h.01'],
    views:['M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0','M3 12c2.4 4 5.4 6 9 6s6.6 -2 9 -6c-2.4 -4 -5.4 -6 -9 -6s-6.6 2 -9 6'],
    date:['M4 6h16v14H4z','M16 3v6M8 3v6M4 11h16'],
    budget:['M4 6h16v14H4z','M4 6l13-3M20 11h-5v4h5'],
    featured:['M12 3l2.9 5.9l6.5 .9l-4.7 4.6l1.1 6.5l-5.8 -3.1l-5.8 3.1l1.1 -6.5l-4.7 -4.6l6.5 -.9z'],
  }
  function renderFieldIcon(field,doc){
    const geometry=paths[field.id];if(!geometry)return null
    const node=doc.createElementNS('http://www.w3.org/2000/svg','svg')
    node.setAttribute('viewBox','0 0 24 24');node.setAttribute('width','16');node.setAttribute('height','16');node.setAttribute('fill','none')
    node.setAttribute('stroke','currentColor');node.setAttribute('stroke-width','2');node.setAttribute('stroke-linecap','round');node.setAttribute('stroke-linejoin','round');node.setAttribute('aria-hidden','true')
    for(const d of geometry){const p=doc.createElementNS(node.namespaceURI,'path');p.setAttribute('d',d);node.append(p)}return node
  }
  let binding,bindingFields=config.fields
  const resultRows=()=>config.rows.filter(compileFilter(model,config.fields,(row,key)=>row[key]))
  function renderResults(){
    const labels=config.demoLabels,rows=resultRows(),locale=config.locale,date=new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeZone:'UTC'})
    host.setAttribute('aria-label',labels.heading);heading.textContent=labels.heading;empty.textContent=labels.empty
    const header=el('tr')
    for(const key of ['title','status','views','date']){const th=el('th','',labels[key]);th.scope='col';header.append(th)}
    head.replaceChildren(header);body.replaceChildren(...rows.map(row=>{
      const tr=el('tr'),title=el('th','',row.title),status=el('td'),mark=el('span','',row.status==='published'?labels.published:labels.draft)
      title.scope='row';mark.toggleAttribute('data-published',row.status==='published');status.append(mark)
      tr.append(title,status,el('td','',Number(row.views).toLocaleString(locale)),el('td','',date.format(new Date(String(row.date)))));return tr
    }))
    table.hidden=!rows.length;empty.hidden=!!rows.length
    binding?.update({resultCount:config.showResultCount?rows.length:null})
    return rows.length
  }
  function options(){
    const {rows,demoLabels,showResultCount,value,...rest}=config
    return {...rest,labels:{...config.labels,results:count=>demoLabels.results+' '+count},renderFieldIcon,onChange:next=>{model=next;renderResults()},resultCount:showResultCount?resultRows().length:null}
  }
  binding=mountDataFilters(filtersHost,{...options(),value:model});renderResults()
  return {
    update(next){
      if(disposed)return
      // Only a language change replaces the schema/labels; inspector updates retain the open editor and its value.
      if(next.locale===config.locale)next={...next,fields:config.fields,labels:config.labels,operatorLabels:config.operatorLabels,rows:config.rows,demoLabels:config.demoLabels}
      config=next
      const updated=options()
      if(next.fields===bindingFields){delete updated.fields;delete updated.labels;delete updated.operatorLabels}
      bindingFields=next.fields
      binding.update(updated);renderResults()
    },
    destroy(){if(disposed)return;disposed=true;binding.destroy();heading.remove();filtersHost.remove();table.remove();empty.remove()},
  }}
