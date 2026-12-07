import { mountCarousel, type CarouselProps } from '@palmui/carousel'
import { carouselLabel, carouselLabels, carouselSettings, localizedCarouselItems } from './carouselExample'
import { example, json, type NativeExample } from './nativeExampleFactory'
import type { PlaygroundValues } from './types'

export function nativeCarouselExample(values: PlaygroundValues, t: (s:string)=>string): NativeExample {
  const options = (v:PlaygroundValues,tr:(s:string)=>string): CarouselProps => ({
    ...carouselSettings(v), items:localizedCarouselItems(tr), label:tr(carouselLabel), labels:carouselLabels(tr),
  })
  let binding:ReturnType<typeof mountCarousel>|undefined
  const initial=options(values,t)
  const result=example('carousel',['mountCarousel'],'', 'const binding = mountCarousel(root, '+json(initial)+')\n// binding.destroy() when the preview is disposed', root=>{
    binding=mountCarousel(root,initial)
    root.querySelector('.palm-ui-carousel')?.classList.add('carousel-preview')
    return ()=>{binding?.destroy();binding=undefined}
  })
  return {...result,update(v,tr){binding?.update(options(v,tr))}}
}
