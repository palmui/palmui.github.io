import {test,expect} from '@playwright/test'
for(const renderer of ['vue','vanilla']){
 test('OTP completion and masked status use the shared presentation in '+renderer,async({page})=>{
   await page.goto('/?renderer='+renderer+'&length=6&value=&status=idle#otp-input')
   const group=page.locator('.preview-example .palm-ui-otp-input'),inputs=group.locator('.palm-ui-otp-input__native')
   await expect(inputs).toHaveCount(6)
   // Record native editing order on the original regression, including any
   // focus/selection change made by the browser after the input handler.
   await page.evaluate(()=>{
     const trace:unknown[]=[]
     Object.assign(window,{__otpTrace:trace})
     for(const name of ['beforeinput','input','change','focusin','focusout','compositionstart','compositionend']){
       document.addEventListener(name,event=>{
         const target=event.target
         if(!(target instanceof HTMLInputElement)||!target.classList.contains('palm-ui-otp-input__native'))return
         trace.push({name,index:target.dataset.index,value:target.value,inputType:event instanceof InputEvent?event.inputType:undefined,composing:event instanceof InputEvent?event.isComposing:undefined,active:(document.activeElement as HTMLElement|null)?.dataset.index})
       },true)
     }
   })
   try{
     await inputs.first().fill('１２٣۴56');await expect(group).toHaveAttribute('data-status','success')
     await expect(group.locator('.palm-ui-otp-input__ring')).toHaveCount(6);await expect(inputs.last()).toBeFocused()
     await inputs.first().fill('654321');await expect(group).toHaveAttribute('data-status','error')
     await expect(inputs.first()).toHaveAttribute('aria-invalid','true')
     await expect(inputs.last()).toBeFocused()
     expect(await inputs.evaluateAll(nodes=>nodes.map(node=>(node as HTMLInputElement).value).join(''))).toBe('654321')
   }catch(error){
     console.log('OTP_EDIT_TRACE '+JSON.stringify(await page.evaluate(()=>({events:(window as Window & {__otpTrace?:unknown[]}).__otpTrace,values:[...document.querySelectorAll<HTMLInputElement>('.preview-example .palm-ui-otp-input__native')].map(el=>el.value),active:(document.activeElement as HTMLElement|null)?.dataset.index,status:document.querySelector('.preview-example .palm-ui-otp-input')?.getAttribute('data-status')}))))
     throw error
   }
 })
 test('currency holds repeat and stops on release in '+renderer,async({page})=>{
   await page.goto('/?renderer='+renderer+'&locale=en-US&currency=USD&value=1&step=0.1&steppers=end&holdToRepeat=true#currency')
   const preview=page.locator('.preview-example'),input=preview.getByRole('spinbutton')
   await input.focus()
   const plus=preview.getByRole('button',{name:/Увеличить/})
   await page.clock.install();await plus.hover();await page.mouse.down();await page.clock.runFor(450);await page.mouse.up()
   expect(Number(await input.inputValue())).toBeGreaterThan(1.1)
   const released=await input.inputValue();await page.clock.runFor(1000);await expect(input).toHaveValue(released)
 })
}

for(const renderer of ['vue','vanilla']){
 test('OTP supports sequential keyboard entry and a Unicode clipboard payload in '+renderer,async({page})=>{
   await page.goto('/?renderer='+renderer+'&length=6&value=&status=idle#otp-input')
   const group=page.locator('.preview-example .palm-ui-otp-input'),inputs=group.locator('.palm-ui-otp-input__native')
   await expect(inputs).toHaveCount(6)
   await inputs.first().click()
   await page.keyboard.type('123456')
   await expect(group).toHaveAttribute('data-status','success')
   await expect(inputs.last()).toBeFocused()
   expect(await inputs.evaluateAll(nodes=>nodes.map(node=>(node as HTMLInputElement).value).join(''))).toBe('123456')
   await inputs.first().focus()
   const clipboard=await inputs.first().evaluate(input=>{
     const payload='６５٤۳21', data=new DataTransfer()
     data.setData('text/plain',payload)
     const event=new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:data})
     const nativePayload=event.clipboardData?.getData('text/plain')??null
     // Some engines restrict synthetic clipboard event payloads. Supply the
     // explicit fixture data to the real handler; keep the constructor result
     // visible in diagnostics rather than mistaking empty test data for a bug.
     if(nativePayload!==payload)Object.defineProperty(event,'clipboardData',{value:{getData:(type:string)=>type==='text/plain'?payload:''}})
     const delivered=event.clipboardData?.getData('text/plain')
     input.dispatchEvent(event)
     return {nativePayload,delivered,prevented:event.defaultPrevented}
   })
   console.log('OTP_CLIPBOARD_FIXTURE '+JSON.stringify(clipboard))
   expect(clipboard.delivered).toBe('６５٤۳21')
   expect(clipboard.prevented).toBe(true)
   await expect(group).toHaveAttribute('data-status','error')
   await expect(inputs.last()).toBeFocused()
   expect(await inputs.evaluateAll(nodes=>nodes.map(node=>(node as HTMLInputElement).value).join(''))).toBe('654321')
   await inputs.first().evaluate(input=>{
     const event=new ClipboardEvent('paste',{bubbles:true,cancelable:true})
     Object.defineProperty(event,'clipboardData',{value:{getData:()=>''}})
     input.dispatchEvent(event)
   })
   await expect(group).toHaveAttribute('data-status','error')
   expect(await inputs.evaluateAll(nodes=>nodes.map(node=>(node as HTMLInputElement).value).join(''))).toBe('654321')
 })
}
