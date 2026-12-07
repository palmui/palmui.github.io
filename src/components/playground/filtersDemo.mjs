// Framework-independent demo application using the same sample schema and rows as Vue.
export function mountFiltersDemo(host, initial, ports) {
  const {mountDataFilters,compileFilter}=ports,document=host.ownerDocument
  let config=initial,disposed=false,model=initial.value
  const el=(tag,cls='',value)=>{const node=document.createElement(tag);node.className=cls;if(value!==undefined)node.textContent=String(value);return node}
  const heading=el('h2'),filtersHost=el('div','data-filters-demo__editor'),table=el('table','data-filters-demo__table'),head=el('thead'),body=el('tbody'),empty=el('p','data-filters-demo__empty')
  table.append(head,body);host.append(heading,filtersHost,table,empty)
  // Outline glyphs from Tabler Icons v3.51.0; see THIRD_PARTY_NOTICES.md.
  const paths={
    "title": [
      "M4 15h16",
      "M4 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4",
      "M4 20h12"
    ],
    "status": [
      "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0",
      "M9 12l2 2l4 -4"
    ],
    "tags": [
      "M6.5 7.5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0",
      "M3 6v5.172a2 2 0 0 0 .586 1.414l7.71 7.71a2.41 2.41 0 0 0 3.408 0l5.592 -5.592a2.41 2.41 0 0 0 0 -3.408l-7.71 -7.71a2 2 0 0 0 -1.414 -.586h-5.172a3 3 0 0 0 -3 3"
    ],
    "views": [
      "M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0",
      "M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6"
    ],
    "date": [
      "M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12",
      "M16 3v4",
      "M8 3v4",
      "M4 11h16"
    ],
    "budget": [
      "M17 8v-3a1 1 0 0 0 -1 -1h-10a2 2 0 0 0 0 4h12a1 1 0 0 1 1 1v3m0 4v3a1 1 0 0 1 -1 1h-12a2 2 0 0 1 -2 -2v-12",
      "M20 12v4h-4a2 2 0 0 1 0 -4h4"
    ],
    "featured": [
      "M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873l-6.158 -3.245"
    ]
  }
  function renderFieldIcon(field,doc,pixels=16){
    const geometry=paths[field.id];if(!geometry)return null
    const node=doc.createElementNS('http://www.w3.org/2000/svg','svg')
    node.setAttribute('viewBox','0 0 24 24');node.setAttribute('width',String(pixels));node.setAttribute('height',String(pixels));node.setAttribute('fill','none')
    node.setAttribute('stroke','currentColor');node.setAttribute('stroke-width','2');node.setAttribute('stroke-linecap','round');node.setAttribute('stroke-linejoin','round');node.setAttribute('aria-hidden','true');node.setAttribute('focusable','false')
    for(const d of geometry){const p=doc.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);node.append(p)}return node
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
