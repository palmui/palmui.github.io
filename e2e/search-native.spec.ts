import {test,expect} from '@playwright/test'
for(const renderer of ['vue','vanilla']){
 test('search supports result filtering, loading and clear in '+renderer,async({page})=>{
   await page.goto('/?renderer='+renderer+'&showFilters=true&showFooter=true&simulateRequest=true#search-input')
   const preview=page.locator('.preview-example'),input=preview.getByRole('searchbox',{name:'Поиск по каталогу'}),panel=preview.getByRole('region',{name:'Панель поиска'})
   await input.focus();await expect(panel).toBeVisible()
   await input.fill('select');await expect(panel.getByText('Идёт поиск…',{exact:true})).toBeVisible()
   await expect(panel.getByRole('link',{name:'Select',exact:true})).toBeVisible()
   await panel.getByRole('button',{name:'Навигация',exact:true}).click()
   await expect(panel.getByText('Ничего не найдено',{exact:true})).toBeVisible()
   await panel.getByRole('button',{name:'Навигация',exact:true}).click()
   await expect(panel.getByRole('link',{name:'Select',exact:true})).toBeVisible()
   await expect(panel.getByRole('link',{name:'Поиск в репозитории'})).toHaveAttribute('href',/q=select/)
   await input.focus();await input.press('Escape');await expect(input).toHaveValue('');await expect(panel).toHaveCount(0)
 })
 test('search cards use video, article and avatar groups in '+renderer,async({page})=>{
   await page.route('https://i.ytimg.com/**',route=>route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90"><rect width="160" height="90" fill="#777"/></svg>'}))
   await page.goto('/?renderer='+renderer+'&resultMode=cards&showFilters=true&simulateRequest=false#search-input')
   const preview=page.locator('.preview-example'),input=preview.getByRole('searchbox',{name:'Поиск по каталогу'}),panel=preview.getByRole('region',{name:'Панель поиска'})
   await input.focus();await expect(panel.locator('.palm-ui-video-card')).toHaveCount(2)
   await expect(panel.locator('.palm-ui-avatar')).toHaveCount(2)
   await panel.getByRole('button',{name:'Статьи',exact:true}).click()
   await expect(panel.locator('.palm-ui-video-card')).toHaveCount(0)
   await expect(panel.getByRole('link',{name:/Поля и формы/})).toBeVisible()
   await expect(panel.getByRole('button',{name:'Статьи',exact:true})).toBeFocused()
 })
}
test('native search code is standalone and uses independent APIs',async({page})=>{
 await page.goto('/?renderer=vanilla#search-input')
 await page.getByRole('tab',{name:'Код',exact:true}).click()
 const code=page.locator('.playground-code')
 await expect(code).toContainText('@palmui/forms/search');await expect(code).toContainText('mountSearchDemo');await expect(code).toContainText('mountSearchInput')
 await expect(code).not.toContainText('@/components/ui')
})

for(const renderer of ['vue','vanilla']) {
 test('renamed pickers remain searchable as fields in '+renderer,async({page})=>{
   await page.goto('/?renderer='+renderer+'&showFilters=true&simulateRequest=false#search-input')
   const preview=page.locator('.preview-example'),input=preview.getByRole('searchbox',{name:'Поиск по каталогу'}),panel=preview.getByRole('region',{name:'Панель поиска'})
   await input.focus();await input.fill('TimeSlotPicker');await expect(panel).toBeVisible()
   await panel.getByRole('button',{name:'Поля',exact:true}).click()
   await expect(panel.getByRole('link',{name:'TimeSlotPicker',exact:true})).toHaveAttribute('href','#time-slot-picker')
   await input.fill('CategoryPicker')
   await expect(panel.getByRole('link',{name:'CategoryPicker',exact:true})).toHaveAttribute('href','#category-picker')
 })
}
