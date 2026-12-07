import { mountFileUpload, mountFileDropzone, mountImageUpload, type NativeUploadBinding, type NativeUploadOptions } from '@palmui/upload'
import { example, json } from './nativeExampleFactory'
import { demoFileUpload, localizedFileUploadLabels } from './fileUploadExample'
import type { PlaygroundValues } from './types'

const modes = { 'file-upload': 'mountFileUpload', 'file-dropzone': 'mountFileDropzone', 'image-upload': 'mountImageUpload' } as const
const mounts = { mountFileUpload, mountFileDropzone, mountImageUpload }
export function nativeUploadExample(id:string, values:PlaygroundValues, t:(message:string)=>string, locale:string) {
  const api=modes[id as keyof typeof modes]
  if(!api)return undefined
  function settings(values:PlaygroundValues,t:(message:string)=>string,locale:string):NativeUploadOptions{
    const str=(key:string)=>typeof values[key]==='string'?String(values[key]):''
    const flag=(key:string)=>values[key]===true
    const number=(key:string)=>typeof values[key]==='number'&&Number.isFinite(values[key])?Number(values[key]):undefined
    const mb=number('maxFileSizeMb')
    return {
      label:t(str('label')||(id==='image-upload'?'Изображения':'Загрузка файлов')),hint:t(str('hint')),
      accept:str('accept'),maxFiles:number('maxFiles'),maxFileSize:mb===undefined?undefined:mb*1024**2,
      multiple:flag('multiple'),autoUpload:flag('autoUpload'),disabled:flag('disabled'),locale,labels:localizedFileUploadLabels(t),
      ...(id==='file-upload'?{appearance:(['subtle','filled','transparent','transparent-strong','borderless','borderless-raised'] as const).find(v=>v===values.appearance)??'filled',size:(['sm','md','lg'] as const).find(v=>v===values.size)??'md'}:{}),
    }
  }
  let binding:NativeUploadBinding|undefined
  const options=settings(values,t,locale)
  const markup='<div data-demo="upload" class="file-upload-preview"></div>'
  const source=[
    '// Demo transport; replace with your server upload implementation.',
    'const upload = (file, { signal, onProgress }) => new Promise((resolve, reject) => {',
    '  let progress = 0',
    '  const timer = setInterval(() => {',
    '    progress += 10; onProgress(progress)',
    '    if (progress < 100) return',
    '    clearInterval(timer); signal.removeEventListener("abort", cancel); resolve(file.name)',
    '  }, 120)',
    '  function cancel() { clearInterval(timer); reject(signal.reason) }',
    '  if (signal.aborted) cancel()',
    '  else signal.addEventListener("abort", cancel, { once: true })',
    '})',
    'const binding = '+api+'(el("upload"), { ...'+json(options)+', upload })',
    '// binding.update({ disabled: true })',
    '// binding.destroy() when unmounting',
  ].join('\n')
  return {
    ...example('upload',[api],markup,source,(_,el)=>{
      const mounted=mounts[api](el('upload'),{...options,upload:demoFileUpload})
      binding=mounted
      return ()=>{if(binding===mounted)binding=undefined;mounted.destroy()}
    }),
    update(values:PlaygroundValues,t:(message:string)=>string,locale:string){binding?.update(settings(values,t,locale))},
  }
}
