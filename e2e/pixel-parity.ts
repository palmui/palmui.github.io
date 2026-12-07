import type { Page } from '@playwright/test'

export interface PixelParity {
  readonly vue: { width:number; height:number }
  readonly vanilla: { width:number; height:number }
  readonly comparable: boolean
  readonly differentPixels: number | null
  readonly totalPixels: number | null
  readonly mismatchPercent: number | null
  readonly meanChannelDifference: number | null
}

/** Decode the captured PNGs in the browser; no image-diff dependency or
 * platform-specific decoder is required. Compare the actual RGBA pixels,
 * not PNG compression, metadata, or the encoded bytes.
 */
export async function comparePixels(page:Page,vue:Buffer,vanilla:Buffer):Promise<PixelParity>{
  return page.evaluate(async({vue,vanilla})=>{
    async function decode(data:string){
      const response=await fetch('data:image/png;base64,'+data)
      const image=await createImageBitmap(await response.blob())
      try{
        const canvas=document.createElement('canvas')
        canvas.width=image.width;canvas.height=image.height
        const context=canvas.getContext('2d',{willReadFrequently:true})
        if(!context)throw new Error('Canvas 2D context unavailable for visual parity')
        context.drawImage(image,0,0)
        return context.getImageData(0,0,canvas.width,canvas.height)
      }finally{image.close()}
    }
    const [a,b]=await Promise.all([decode(vue),decode(vanilla)])
    const result={vue:{width:a.width,height:a.height},vanilla:{width:b.width,height:b.height}}
    if(a.width!==b.width||a.height!==b.height)return {...result,comparable:false,differentPixels:null,totalPixels:null,mismatchPercent:null,meanChannelDifference:null}
    let differentPixels=0,totalDifference=0
    for(let i=0;i<a.data.length;i+=4){
      const dr=Math.abs(a.data[i]!-b.data[i]!),dg=Math.abs(a.data[i+1]!-b.data[i+1]!),db=Math.abs(a.data[i+2]!-b.data[i+2]!),da=Math.abs(a.data[i+3]!-b.data[i+3]!)
      if(dr||dg||db||da)differentPixels++
      totalDifference+=dr+dg+db+da
    }
    const totalPixels=a.width*a.height
    return {...result,comparable:true,differentPixels,totalPixels,mismatchPercent:differentPixels/totalPixels*100,meanChannelDifference:totalDifference/(totalPixels*4)}
  },{vue:vue.toString('base64'),vanilla:vanilla.toString('base64')})
}
