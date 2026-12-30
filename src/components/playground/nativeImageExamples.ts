import { mountImageColorReveal, mountExpandingGallery, type ImageColorRevealBinding, type ExpandingGalleryBinding } from '@palmui/media'
import { example, escape, json, type NativeExample } from './nativeExampleFactory'
import { posterImages, posterSetup } from './imageColorRevealExample'
import { expandingGalleryExample } from './expandingGalleryExample'
import type { PlaygroundValues, PropValue } from './types'

type Translate = (message:string)=>string
const demoCss=".image-color-reveal-preview {\n  container: image-color-reveal-preview / inline-size;\n  inline-size: 100%;\n  min-inline-size: 0;\n}\n\n.image-color-reveal-preview__list {\n  --poster-width: clamp(7rem, 12.5cqi, 11.25rem);\n  --poster-gap: var(--palm-space-3);\n  --palm-ui-image-color-reveal-aspect: 9 / 25;\n  --palm-ui-image-color-reveal-rest-inset: 12%;\n  display: flex;\n  flex-wrap: wrap;\n  justify-content: center;\n  gap: 0 var(--poster-gap);\n  margin: 0;\n  padding: 0;\n  list-style: none;\n}\n\n.image-color-reveal-preview__list > li {\n  flex: 0 0 var(--poster-width);\n  min-inline-size: 0;\n  max-inline-size: 100%;\n}\n\n@container image-color-reveal-preview (inline-size < 28rem) {\n  .image-color-reveal-preview__list {\n    --poster-width: min(10rem, calc((100cqi - var(--poster-gap)) / 2));\n    --palm-ui-image-color-reveal-aspect: 2 / 3;\n    --palm-ui-image-color-reveal-rest-inset: 6%;\n    row-gap: var(--palm-space-2);\n  }\n}\n"
export function nativeImageColorRevealExample(values:PlaygroundValues,t:Translate):NativeExample {
  const animate=values.animate!==false
  const markup='<div class="image-color-reveal-preview"><ul data-demo="list" class="image-color-reveal-preview__list" role="list" aria-label="'+escape(t('Постеры фильмов'))+'">'+posterImages.map((_,index)=>'<li data-demo="poster-'+index+'"></li>').join('')+'</ul></div>'
  let bindings:ImageColorRevealBinding[]=[]
  let list:HTMLElement|undefined
  const code=[
    '// Demo layout only; component styles come from @palmui/media.',
    'const style = document.createElement("style"); style.textContent = '+json(demoCss)+'; root.append(style)',
    '// ' + t(posterSetup),
    'const images = '+json(posterImages),
    'const bindings = images.map((image,index) => mountImageColorReveal(el("poster-"+index), {...image, animate:'+json(animate)+'}))',
    '// bindings.forEach(binding => binding.destroy()) when unmounting',
  ].join('\n')
  return {
    ...example('media',['mountImageColorReveal'],markup,code,(_,el)=>{
      list=el('list')
      const mounted=posterImages.map((image,index)=>mountImageColorReveal(el('poster-'+index),{...image,animate}))
      bindings=mounted
      return ()=>{mounted.forEach(binding=>binding.destroy());bindings=[];list=undefined}
    }),
    update(next,translate){bindings.forEach(binding=>binding.update({animate:next.animate!==false}));list?.setAttribute('aria-label',translate('Постеры фильмов'))},
  }
}
export function nativeExpandingGalleryExample(values:PlaygroundValues,t:Translate,onUpdate:(key:string,value:PropValue)=>void):NativeExample {
  const options=expandingGalleryExample(values,t)
  let binding:ExpandingGalleryBinding|undefined
  const code=[
    'const gallery = mountExpandingGallery(el("gallery"), {...'+json(options)+', controlled:true, onChange:id => gallery.setValue(id)})',
    '// gallery.update({modelValue:"regatta"})',
    '// gallery.destroy() when unmounting',
  ].join('\n')
  return {
    ...example('media',['mountExpandingGallery'],'<div data-demo="gallery" style="inline-size:100%;min-inline-size:0"></div>',code,(_,el)=>{
      const mounted=mountExpandingGallery(el('gallery'),{...options,controlled:true,onChange:id=>{binding?.setValue(id);onUpdate('value',id)}})
      binding=mounted;return ()=>{mounted.destroy();binding=undefined}
    }),
    update(next,translate){binding?.update(expandingGalleryExample(next,translate))},
  }
}
