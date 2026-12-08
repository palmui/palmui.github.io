import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const read = path => readFileSync(new URL(path, root), 'utf8')
const absent = [
  "src/components/ui/steppers/InputStepperButton.vue",
  "src/components/ui/steppers/InputSteppers.vue",
  "src/components/ui/steppers/usePressRepeat.ts",
  "src/components/ui/video-embed/VideoEmbedPlayer.vue",
  "src/components/ui/video-embed/plyrRuntime.ts",
  "styles/video-card.css",
  "styles/video-embed.css",
  "styles/video-playlist.css",
  "src/components/ui/date-picker/DatePickerCalendarPanel.vue",
  "src/components/ui/date-picker/DatePickerField.vue",
  "src/components/ui/date-picker/DateTimePicker.vue",
  "src/components/ui/date-picker/rangePresets.ts",
  "src/components/ui/date-picker/useDatePickerWidget.ts",
  "src/components/ui/carouselArrows.ts",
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
  "src/components/ui/types.ts": "export type { Tone } from '@palmui/vue-primitives'\nexport type { Appearance, FieldSize, FieldVariant, UnderlineOrigin, FieldCounterMode } from '@palmui/vue-forms'",
  "src/components/ui/video-embed/types.ts": "export type { VideoEmbedProps, VideoEmbedProvider, VideoEmbedMode, VideoEmbedRatio } from '@palmui/media'",
  "src/components/ui/video-embed/playlist.ts": "export type { VideoPlaylistItem, VideoPlaylistLayout, VideoPlaylistProps } from '@palmui/media'",
  "src/components/ui/video-card.types.ts": "export type { VideoCardProps, VideoCardLayout, VideoCardVariant, VideoCardPlayback, VideoCardPublication } from '@palmui/media'",
  "src/components/ui/video-embed/source.ts": "export { resolveVideoSource, formatVideoDuration } from '@palmui/media'\nexport type { VideoSource } from '@palmui/media'",
  "src/components/ui/steppers/types.ts": "export type { StepperStyle, StepperAppearance, StepperOptions } from '@palmui/vue-forms'",
  "src/components/ui/date-picker/types.ts": "export type { DateRangePreset, CalendarPickerOptions, DateTimePickerOptions, DatePickerOptions, DatePickerValue, TimePickerOptions, PeriodPickerOptions, PickerFieldProps, DatePickerProps, DateTimePickerProps, CalendarDatePickerProps, TimePickerProps, PeriodPickerProps } from '@palmui/date-picker'",
  "src/components/ui/booking.types.ts": "export type { TimeSlot, TimeSlotsProps, BookingDay, AppointmentSelection, AppointmentRequest, AppointmentBookingLabels, AppointmentBookingProps } from '@palmui/booking'",
  "src/components/ui/color-picker.types.ts": "export type { ColorPickerProps } from '@palmui/color-picker'",
  "src/components/ui/carousel.ts": "export { CAROUSEL_TRANSITIONS } from '@palmui/carousel'\nexport type { CarouselArrowPosition, CarouselAutoplayMode, CarouselIndicator, CarouselItem, CarouselProps } from '@palmui/carousel'",
  "src/components/ui/profile-card.types.ts": "export type { ProfileCardProps, ProfileCardStat } from '@palmui/cards'"
}
for (const [path,expected] of Object.entries(contracts)) assert.equal(read(path).trim(),expected,'Contract must delegate to public package: '+path)
for (const name of ['VideoEmbed','VideoCard','VideoPlaylist']) {
  const expected = '<script lang="ts">\nimport { '+name+" } from '@palmui/vue-media'\nexport default "+name+'\n</script>'
  assert.equal(read('src/components/ui/'+name+'.vue').trim(),expected,'Media adapter must delegate to public package: '+name)
}
// The gallery may own demos but may not reintroduce a component implementation.
const bridges = readdirSync(new URL('src/components/ui/', root), {recursive:true}).filter(path=>path.endsWith('.vue'))
for (const path of bridges) {
  const component = read('src/components/ui/'+path).trim()
  assert.match(component, /^<script lang="ts">\s*import\s*\{\s*(\w+)\s*\}\s*from\s*['"]@palmui\/vue-[\w-]+['"]\s*;?\s*export default \1\s*;?\s*<\/script>$/, 'Gallery component must be a public-package bridge: '+path)
}
const css=read('src/main.ts')
for (const name of ['video-embed','video-card','video-playlist','image-color-reveal','expanding-gallery']) assert.ok(css.includes("import '@palmui/media/"+name+".css'"), 'Missing independent media stylesheet: '+name)
for (const name of ['booking','date-picker','color-picker','carousel']) assert.ok(css.includes("import '@palmui/"+name+"/styles.css'"), 'Missing independent stylesheet: '+name)
for (const path of absent.filter(path=>path.startsWith('styles/'))) assert.ok(!css.includes(path),'Stale stylesheet import: '+path)
const packageJson = JSON.parse(read('package.json'))
assert.ok(!Object.hasOwn(packageJson.dependencies ?? {}, 'plyr'), 'Plyr belongs to the independent media package')
const bootstrap=read('scripts/bootstrap.mjs')
assert.ok(bootstrap.includes("install(media, ['core', 'tokens', 'styles', 'modal']); pack(media, 'media')"), 'Media bootstrap must install the independent modal dependencies')
for (const family of ['date-picker','color-picker','carousel','media']) assert.ok(bootstrap.includes("checkout('"+family+"')"),'Missing pinned engine owner: '+family)
console.log('Extraction boundaries verified: '+absent.length+' retired files, '+Object.keys(contracts).length+' public contracts and '+bridges.length+' Vue bridges.')
