import { mountLink, type NativeLinkOptions } from '@palmui/popover'
import { example, json, type NativeExample } from './nativeExampleFactory'
import type { PlaygroundValues } from './types'
import { localizedLinkPreviewLabels } from './linkExample'
type Translate=(message:string)=>string
function settings(values:PlaygroundValues,t:Translate):NativeLinkOptions {
  return {text:typeof values.text==='string'?values.text:'',href:typeof values.href==='string'?values.href:'',
    variant:values.variant==='neutral'?'neutral':'accent',underline:values.underline==='hover'?'hover':'always',
    underlineStyle:values.underlineStyle==='dashed'?'dashed':'solid',target:values.newTab===true?'_blank':undefined,
    external:values.external===true,preview:values.preview===true,previewLabels:localizedLinkPreviewLabels(t)}
}
export function nativeLinkExample(values:PlaygroundValues,t:Translate):NativeExample{
  let binding:ReturnType<typeof mountLink>|undefined
  const initial=settings(values,t)
  return {...example('popover',['mountLink'],'<span data-demo="link"></span>',
    'const link = mountLink(el("link"), '+json(initial)+')\n// link.destroy() when unmounting',
    (_,el)=>{const mounted=mountLink(el('link'),initial);binding=mounted;return ()=>{mounted.destroy();binding=undefined}}),
    update(next,t){binding?.update(settings(next,t))}
  }
}
