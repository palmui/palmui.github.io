import { mountTimeline, mountSetupChecklist, type NativeTimelineOptions, type NativeSetupChecklistOptions, type SetupChecklistItem } from '@palmui/feedback'
import { example, json, type NativeExample } from './nativeExampleFactory'
import { timelineExample, timelineExampleLabels } from './structureExample'
import { checklistExample, checklistLabels } from './feedbackExample'
import type { PlaygroundValues } from './types'

type Translate = (message: string) => string
const flag = (values: PlaygroundValues, key: string) => values[key] === true
const text = (values: PlaygroundValues, key: string) => typeof values[key] === 'string' ? String(values[key]) : ''
// Tabler Icons v3.51.0, MIT. Shared by the preview and generated example.
const iconPaths: Record<string, readonly string[]> = {
  "profile": [
    "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0",
    "M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2"
  ],
  "team": [
    "M5 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0",
    "M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2",
    "M16 3.13a4 4 0 0 1 0 7.75",
    "M21 21v-2a4 4 0 0 0 -3 -3.85"
  ],
  "project": [
    "M12 19h-7a2 2 0 0 1 -2 -2v-11a2 2 0 0 1 2 -2h4l3 3h7a2 2 0 0 1 2 2v3.5",
    "M16 19h6",
    "M19 16v6"
  ],
  "notifications": [
    "M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3h-16a4 4 0 0 0 2 -3v-3a7 7 0 0 1 4 -6",
    "M9 17v1a3 3 0 0 0 6 0v-1"
  ]
}
function renderIcon(item: SetupChecklistItem, document: Document) {
  const paths = iconPaths[item.id]
  if (!paths) return null
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  for (const [key, value] of Object.entries({ viewBox: '0 0 24 24', width: '16', height: '16', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false' })) svg.setAttribute(key, value)
  for (const data of paths) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', data)
    svg.append(path)
  }
  return svg
}
const renderIconSource = "function renderIcon(item, document) {\n  const paths = iconPaths[item.id]\n  if (!paths) return null\n  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')\n  for (const [key, value] of Object.entries({ viewBox: '0 0 24 24', width: '16', height: '16', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false' })) svg.setAttribute(key, value)\n  for (const data of paths) {\n    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')\n    path.setAttribute('d', data)\n    svg.append(path)\n  }\n  return svg\n}"
function timelineOptions(values: PlaygroundValues, t: Translate, locale: string): NativeTimelineOptions {
  return {
    items: flag(values,'empty') ? [] : timelineExample(t),
    variant: values.variant === 'activity' || values.variant === 'feed' || values.variant === 'simple' ? values.variant : 'tracking',
    groupByDay: flag(values,'groupByDay'), stickyDays: flag(values,'stickyDays'),
    timePosition: values.timePosition === 'side' ? 'side' : 'inline',
    loading: flag(values,'loading'), locale, labels: timelineExampleLabels(t),
  }
}
function checklistOptions(values: PlaygroundValues, t: Translate): NativeSetupChecklistOptions {
  return {
    items: checklistExample(t), title: text(values,'title'), description: text(values,'description'),
    variant: values.variant === 'inline' || values.variant === 'floating' ? values.variant : 'card',
    position:'inline', collapsible:flag(values,'collapsible'), dismissible:flag(values,'dismissible'), labels:checklistLabels(t),
  }
}
export function nativeTimelineExample(values: PlaygroundValues,t:Translate,locale:string):NativeExample {
  const options=timelineOptions(values,t,locale)
  let binding: ReturnType<typeof mountTimeline>|undefined
  return {
    ...example('feedback',['mountTimeline'],'<div class="timeline-preview" data-demo="timeline"></div>',
      'const timeline = mountTimeline(el("timeline"), '+json(options)+')\n// timeline.destroy() when unmounting',
      (_,el)=>{const mounted=mountTimeline(el('timeline'),options);binding=mounted;return ()=>{mounted.destroy();binding=undefined}}),
    update(next,translate,language){binding?.update(timelineOptions(next,translate,language))},
  }
}
export function nativeChecklistExample(values:PlaygroundValues,t:Translate):NativeExample {
  const options=checklistOptions(values,t)
  const markup='<div class="input-preview feedback-demo--checklist" data-demo="checklist"></div>'
  let binding: ReturnType<typeof mountSetupChecklist>|undefined
  const code=[
    'const iconPaths = '+json(iconPaths),renderIconSource,
    'const checklist = mountSetupChecklist(el("checklist"), { ...'+json(options)+', completed: ["profile"], renderIcon, onAction: completeTask, onSecondaryAction: completeTask })',
    'function completeTask(item) { checklist.setCompleted([...checklist.getSnapshot().completed, item.id]) }',
    '// checklist.destroy() when unmounting',
  ].join('\n')
  return {
    ...example('feedback',['mountSetupChecklist'],markup,code,(_,el)=>{
      const completeTask=(item:SetupChecklistItem)=>{if(binding)binding.setCompleted([...binding.getSnapshot().completed,item.id])}
      const mounted=mountSetupChecklist(el('checklist'),{...options,completed:['profile'],renderIcon,onAction:completeTask,onSecondaryAction:completeTask})
      binding=mounted;return ()=>{mounted.destroy();binding=undefined}
    }),
    update(next,translate){binding?.update(checklistOptions(next,translate))},
  }
}
