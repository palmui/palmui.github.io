import { mountInputField, mountTextInput, mountField, mountInputGroup, limitText, type InputFieldOptions, type InputGroupOptions } from '@palmui/forms'
import { mountSelect } from '@palmui/select'
import { example, json, type NativeExample } from './nativeExampleFactory'
import { inputCounterMode, inputLengthLimit } from './controls'
import { glyph } from './nativeGlyphs'
import type { PlaygroundValues, PropValue } from './types'

type Translate = (message:string)=>string
const text = (v:PlaygroundValues,key:string)=>typeof v[key]==='string'?String(v[key]):''
const flag = (v:PlaygroundValues,key:string)=>v[key]===true
const choice = <const T extends string>(v:PlaygroundValues,key:string,options:readonly T[],fallback:T):T=>options.find(item=>item===v[key])??fallback
const metadata = (v:PlaygroundValues) => ({
  label:text(v,'label'),hint:text(v,'hint'),error:text(v,'error'),required:flag(v,'required'),
  appearance:choice(v,'appearance',['subtle','filled','transparent','transparent-strong','borderless','borderless-raised'],'filled'),
  size:choice(v,'size',['sm','md','lg'],'md'),
  value:text(v,'value'),placeholder:text(v,'placeholder'),disabled:flag(v,'disabled'),readonly:flag(v,'readonly'),
})
const inputMarkup='<div class="input-preview" data-demo="field"></div>'
const icons={
 user:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0"/><path d="M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2"/></svg>',
 mail:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10"/><path d="M3 7l9 6l9 -6"/></svg>',
 info:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0"/><path d="M12 9h.01"/><path d="M11 12h1v4h1"/></svg>',
 link:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 15l6 -6"/><path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464"/><path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463"/></svg>',
 search:glyph('search'),clear:glyph('x')
}
function svg(document:Document,markup:string):Node {
 const template=document.createElement('template');template.innerHTML=markup;return template.content.firstChild!
}
export function nativeBasicFormsExample(id:string,values:PlaygroundValues,t:Translate,onUpdate:(key:string,value:PropValue)=>void):NativeExample|undefined{
 if(id==='fields'){
   const settings=(v:PlaygroundValues):InputFieldOptions=>({
     ...metadata(v),type:flag(v,'masked')?'text':choice(v,'type',['text','email','password','search','url','tel'],'text'),
     mask:flag(v,'masked')?text(v,'mask'):undefined,unmask:flag(v,'unmask'),maxlength:inputLengthLimit(v),counter:inputCounterMode(v),
     variant:v.control==='input'&&v.variant==='underline'?'underline':'standard',underlineOrigin:choice(v,'underlineOrigin',['left','center','right'],'center'),
     onChange:value=>onUpdate('value',value)
   })
   const initial=settings(values)
   if(values.control==='textarea'){
     const code='const field = mountField(el("field"), '+json(initial)+')\nconst input = document.createElement("textarea")\ninput.className = "palm-ui-textarea"; input.rows = 4\ninput.id = field.context.id; input.value = '+json(initial.value??'')+'\nfield.control.append(input)\ninput.addEventListener("input", () => { input.value = limitText(input.value, field.context.maxlength); field.update({value:input.value}) })'
     return example('forms',['mountField','limitText'],inputMarkup,code,(_,el)=>{
       const field=mountField(el('field'),initial),input=field.element.ownerDocument.createElement('textarea')
       input.className='palm-ui-textarea';input.rows=4;input.id=field.context.id;input.value=initial.value??''
       input.placeholder=initial.placeholder??'';input.disabled=!!initial.disabled;input.readOnly=!!initial.readonly;input.required=!!initial.required
       if(field.context.maxlength!==undefined)input.maxLength=field.context.maxlength
       if(field.context.describedBy)input.setAttribute('aria-describedby',field.context.describedBy)
       input.setAttribute('aria-invalid',String(field.context.invalid));field.control.append(input)
       let composing=false,previous=input.value
       const edit=()=>{if(composing)return;const value=limitText(input.value,field.context.maxlength,previous);input.value=value;previous=value;field.update({value});onUpdate('value',value)}
       input.addEventListener('compositionstart',()=>{composing=true});input.addEventListener('compositionend',()=>{composing=false;edit()});input.addEventListener('input',edit)
       return ()=>field.destroy()
     })
   }
   if(values.control==='group'){
     const code='const field = mountField(el("field"), '+json(initial)+')\nconst group = document.createElement("div"); group.className = "palm-ui-input-group"\nconst addon = document.createElement("span"); addon.className = "palm-ui-input-group__addon"; addon.textContent = "palm /"; group.append(addon); field.control.append(group)\nconst input = mountTextInput(group, {...'+json(initial)+', ...field.context, size:undefined, onChange:value=>field.update({value})})'
     return example('forms',['mountField','mountTextInput'],inputMarkup,code,(_,el)=>{
       const field=mountField(el('field'),initial),document=field.element.ownerDocument,group=document.createElement('div'),addon=document.createElement('span')
       group.className='palm-ui-input-group';addon.className='palm-ui-input-group__addon';addon.textContent='palm /';group.append(addon);field.control.append(group)
       const input=mountTextInput(group,{...initial,mask:undefined,size:undefined,...field.context,onChange(value){field.update({value});onUpdate('value',value)}})
       return ()=>{input.destroy();field.destroy()}
     })
   }
   const leading=text(values,'leading'),trailing=text(values,'trailing')
   const startMarkup=leading==='text'?'https://':leading==='user'?icons.user:leading==='search'?icons.search:leading==='mail'?icons.mail:''
   const endMarkup=trailing==='info'?icons.info:trailing==='clear'?icons.clear:''
   const setup='const binding = mountInputField(el("field"), {...'+json(initial)+',onChange:value=>console.log(value)})\n'
     +'const template = document.createElement("template")\nconst node = html => { template.innerHTML = html; return template.content.firstChild }\n'
     +'const leading = '+(startMarkup? 'node('+json(startMarkup)+')':'null')+'\n'
     +(trailing==='clear'?'const trailing = document.createElement("button"); trailing.type = "button"; trailing.className = "palm-ui-input-action"; trailing.setAttribute("aria-label", '+json(t('Очистить поле'))+'); trailing.append(node('+json(endMarkup)+')); trailing.addEventListener("click",()=>{binding.update({value:""});binding.focus()})\n':'const trailing = '+(endMarkup?'node('+json(endMarkup)+')':'null')+'\n')
     +'binding.setAdornments(leading,trailing)\n// binding.destroy()'
   let binding:ReturnType<typeof mountInputField>|undefined,clear:HTMLButtonElement|undefined
   return {...example('forms',['mountInputField'],inputMarkup,setup,(_,el)=>{
     const mounted=mountInputField(el('field'),initial),document=mounted.element.ownerDocument;binding=mounted
     const a=startMarkup?svg(document,startMarkup):null
     let z:Node|null=endMarkup?svg(document,endMarkup):null
     if(trailing==='clear'){clear=document.createElement('button');clear.type='button';clear.className='palm-ui-input-action';clear.setAttribute('aria-label',t('Очистить поле'));clear.disabled=!!initial.disabled||!!initial.readonly;if(z)clear.append(z);clear.addEventListener('click',()=>{mounted.update({value:''});onUpdate('value','');mounted.focus()});z=clear}
     mounted.setAdornments(a,z)
     return ()=>{mounted.destroy();binding=undefined;clear=undefined}
   }),update(v,tr){
     // Structural changes are handled by the outer demo remount below.
     binding?.update(settings(v));if(clear){clear.disabled=flag(v,'disabled')||flag(v,'readonly');clear.setAttribute('aria-label',tr('Очистить поле'))}
   }}
 }
 if(id==='input-group'){
   const settings=(v:PlaygroundValues):InputGroupOptions=>({...metadata(v),showDividers:flag(v,'showDividers'),onChange:value=>onUpdate('value',value)})
   const initial=settings(values),start=text(values,'start'),end=text(values,'end')
   const setup=[
     'const group = mountInputGroup(el("field"), {...'+json(initial)+',onChange:value=>console.log(value)})',
     'const node = (tag, cls, html) => {const e=document.createElement(tag);e.className=cls;e.innerHTML=html;return e}',
     'const start = '+(start==='none'?'null':start==='select'?'document.createElement("div")':'node("span","palm-ui-input-group__addon",'+json(start==='icon'?icons.link:'https://')+')'),
     'const end = '+(end==='none'?'null':end==='clear'?'node("button","palm-ui-input-group__action",'+json(icons.clear)+')':'node("span","palm-ui-input-group__addon",":443")'),
     'group.setSegments(start,end)',
     ...(end==='clear'?['end.type="button";end.setAttribute("aria-label",'+json(t('Очистить'))+');end.disabled='+json(Boolean(initial.disabled||initial.readonly))+';end.addEventListener("click",()=>{group.update({value:""});group.focus()})']:[]),
     ...(start==='select'?['start.remove();const select = mountSelect(group.start, {options:[{value:"https://",label:"https://"},{value:"http://",label:"http://"}],modelValue:"https://",searchable:false,clearable:false,toggleSelect:false,disabled:'+json(Boolean(initial.disabled||initial.readonly))+'});group.start.querySelector("[role=combobox]")?.setAttribute("aria-label",'+json(t('Протокол'))+')','// select.destroy() before group.destroy()']:[]),
     '// group.destroy()'
   ].join('\n')
   let binding:ReturnType<typeof mountInputGroup>|undefined,select:ReturnType<typeof mountSelect>|undefined,clear:HTMLButtonElement|undefined
   const result=example('forms',['mountInputGroup'],inputMarkup,setup,(_,el)=>{
     const mounted=mountInputGroup(el('field'),{...initial,onChange(value){if(clear)clear.disabled=!!initial.disabled||!!initial.readonly||!value;onUpdate('value',value)}}),document=mounted.element.ownerDocument;binding=mounted
     const a=start==='none'?null:document.createElement(start==='select'?'div':'span')
     if(a&&start!=='select'){a.className='palm-ui-input-group__addon';if(start==='icon')a.append(svg(document,icons.link));else a.textContent='https://'}
     const z=end==='none'?null:document.createElement(end==='clear'?'button':'span')
     if(z&&end==='clear'&&z.tagName==='BUTTON'){
       clear=z as HTMLButtonElement;clear.type='button';clear.className='palm-ui-input-group__action';clear.setAttribute('aria-label',t('Очистить'));clear.disabled=!!initial.disabled||!!initial.readonly||!mounted.value;clear.append(svg(document,icons.clear));clear.addEventListener('click',()=>{mounted.update({value:''});clear!.disabled=true;onUpdate('value','');mounted.focus()})
     }else if(z){z.className='palm-ui-input-group__addon';z.textContent=':443'}
     mounted.setSegments(a,z)
     if(a&&start==='select'){a.remove();select=mountSelect(mounted.start,{options:[{value:'https://',label:'https://'},{value:'http://',label:'http://'}],modelValue:'https://',searchable:false,clearable:false,toggleSelect:false,disabled:!!initial.disabled||!!initial.readonly});mounted.start.querySelector('[role="combobox"]')?.setAttribute('aria-label',t('Протокол'))}
     return ()=>{select?.destroy();mounted.destroy();binding=undefined;select=undefined;clear=undefined}
   },['@palmui/select/styles.css'])
   const standalone=start==='select'?{...result,source:"import { mountSelect } from '@palmui/select'\n"+result.source}:result
   return {...standalone,update(v,tr){
     const options=settings(v);binding?.update({...options,onChange(value){if(clear)clear.disabled=!!options.disabled||!!options.readonly||!value;onUpdate('value',value)}})
     select?.update({disabled:!!options.disabled||!!options.readonly});if(clear){clear.disabled=!!options.disabled||!!options.readonly||!binding?.value;clear.setAttribute('aria-label',tr('Очистить'))}
   }}
 }
}
