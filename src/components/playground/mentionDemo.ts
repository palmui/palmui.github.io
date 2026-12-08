import MentionJS from '@shelamkoff/mentionjs'
import '@shelamkoff/mentionjs/dist/mention.min.css'
import '@palmui/forms/mention-input.css'
import './engine-demo.css'
import type { PlaygroundValues } from './types'
import { mentionDelay, mentionTrigger } from './engineOptions'

const users: MentionJS.MentionItem[] = [
  { id: 1, name: 'Alex Morgan', details: 'Design' },
  { id: 2, name: 'Sam Lee', details: 'Engineering' },
  { id: 3, name: 'Alice Chen', details: 'Product' },
  { id: 4, name: 'Jordan Smith', details: 'Support' },
]
export function mentionOptions(values: PlaygroundValues, select: (name: string) => void): MentionJS.MentionJSOptions {
  return {
    trigger: mentionTrigger(values),
    debounceDelay: mentionDelay(values),
    allowSpacesInQuery: values.allowSpacesInQuery === true,
    searchFunction: async query => users.filter(user => user.name.toLowerCase().includes(query.toLowerCase())),
    onMentionSelect: user => select(user.name),
  }
}
export const createMention = (element: HTMLElement, options: MentionJS.MentionJSOptions) => new MentionJS(element, options)
