import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const read = path => readFileSync(new URL(path, root), 'utf8')
const absent = [
  "src/components/ui/date-picker/DatePickerCalendarPanel.vue",
  "src/components/ui/date-picker/DatePickerField.vue",
  "src/components/ui/date-picker/DateTimePicker.vue",
  "src/components/ui/date-picker/rangePresets.ts",
  "src/components/ui/date-picker/useDatePickerWidget.ts",
  "src/components/ui/carouselArrows.ts",
  "src/components/ui/video-embed/VideoEmbedPlayer.vue",
  "src/components/ui/video-embed/plyrRuntime.ts",
  "styles/booking.css",
  "styles/carousel.css",
  "styles/date-picker.css",
  "styles/poll.css",
  "styles/swap-panel.css",
  "vendor/carousel-ee56680-expand-loop.tgz",
  "vendor/color-picker-51ed7d8.tgz"
]
for (const path of absent) assert.ok(!existsSync(new URL(path,root)), 'Extracted file was copied back: '+path)
const contracts = {
  "src/components/ui/date-picker/types.ts": "export type { DateRangePreset, CalendarPickerOptions, DateTimePickerOptions, DatePickerOptions, DatePickerValue, TimePickerOptions, PeriodPickerOptions, PickerFieldProps, DatePickerProps, DateTimePickerProps, CalendarDatePickerProps, TimePickerProps, PeriodPickerProps } from '@palmui/date-picker'",
  "src/components/ui/booking.types.ts": "export type { TimeSlot, TimeSlotsProps, BookingDay, AppointmentSelection, AppointmentRequest, AppointmentBookingLabels, AppointmentBookingProps } from '@palmui/booking'",
  "src/components/ui/color-picker.types.ts": "export type { ColorPickerProps } from '@palmui/color-picker'",
  "src/components/ui/carousel.ts": "export { CAROUSEL_TRANSITIONS } from '@palmui/carousel'\nexport type { CarouselArrowPosition, CarouselAutoplayMode, CarouselIndicator, CarouselItem, CarouselProps } from '@palmui/carousel'",
  "src/components/ui/profile-card.types.ts": "export type { ProfileCardProps, ProfileCardStat } from '@palmui/cards'"
}
for (const [path,expected] of Object.entries(contracts)) assert.equal(read(path).trim(),expected,'Contract must delegate to public package: '+path)
const css=read('src/main.ts')
for (const name of ['booking','date-picker','color-picker','carousel']) assert.ok(css.includes("import '@palmui/"+name+"/styles.css'"), 'Missing independent stylesheet: '+name)
for (const path of absent.filter(path=>path.startsWith('styles/'))) assert.ok(!css.includes(path),'Stale stylesheet import: '+path)
for (const name of ['video-embed','video-card','video-playlist']) {
  assert.ok(css.includes("import '@palmui/media/"+name+".css'"), 'Missing independent video stylesheet: '+name)
  assert.equal(read('styles/'+name+'.css').trim(), "/* Compatibility import; the independent media package owns the implementation. */\n@import '@palmui/media/"+name+".css';", 'Video styles must delegate to public package: '+name)
}
for (const name of ['VideoEmbed','VideoPlaylist','VideoCard']) {
  assert.equal(read('src/components/ui/'+name+'.vue').trim(), '<script lang="ts">\nimport { '+name+' } from \'@palmui/vue-media\'\nexport default '+name+'\n</script>', 'Video renderer must delegate to public package: '+name)
}
const bootstrap=read('scripts/bootstrap.mjs')
for (const family of ['date-picker','color-picker','carousel']) assert.ok(bootstrap.includes("checkout('"+family+"')"),'Missing pinned engine owner: '+family)
console.log('Extraction boundaries verified: '+absent.length+' retired files and '+Object.keys(contracts).length+' public contract bridges.')
