import {test,expect} from '@playwright/test'
test('extracted families produce public Vue and Vanilla examples',async({page})=>{
  for(const [id,family,api,query] of [
    ['video-embed','media','mountVideoEmbed',''],
    ['video-card','media','mountVideoCard',''],
    ['video-playlist','media','mountVideoPlaylist',''],
    ['profile-card','cards','mountProfileCard',''],
    ['color-picker','color-picker','mountColorPicker',''],
    ['date-picker','date-picker','mountDatePickerField','&view=calendar&mode=range&value=2026-11-12%2C2026-11-16'],
    ['time-picker','date-picker','mountTimePickerField',''],
    ['period-picker','date-picker','mountPeriodPickerField',''],
    ['appointment-booking','booking','mountAppointmentBooking','&view=month'],
    ['time-slot-picker','booking','mountTimeSlotPicker',''],
    ['carousel','carousel','mountCarousel','&autoplay=false'],
  ] as const){
    for(const renderer of ['vue','vanilla']){
      await page.goto('/?renderer='+renderer+query+'#'+id)
      await page.getByRole('tab',{name:'Код',exact:true}).click()
      const code=page.locator('.playground-code')
      await expect(code).toContainText(renderer==='vue'?'@palmui/vue-'+family:'@palmui/'+family)
      await expect(code).toContainText('@palmui/'+family+'/styles.css')
      await expect(code).not.toContainText('@/components/ui')
      if(renderer==='vanilla')await expect(code).toContainText(api)
      if(id==='date-picker'&&renderer==='vue')await expect(code).toContainText('type CalendarRange')
      if(['date-picker','time-picker','period-picker','appointment-booking','color-picker'].includes(id))await expect(code).toContainText('@palmui/popover/dropdown-menu.css')
    }
  }
})
