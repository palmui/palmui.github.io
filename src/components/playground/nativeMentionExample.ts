import { mountMentionInput } from '@palmui/forms'
import { createMention, mentionOptions } from './mentionDemo'
import { mentionMode } from './engineOptions'
import { engineExampleCode } from './engineExampleCode'
import type { NativeExample } from './nativeExampleFactory'
import type { PlaygroundValues } from './types'

export function nativeMentionExample(values: PlaygroundValues, t: (message: string) => string): NativeExample {
  return {
    source: engineExampleCode('mention-input', values, 'vanilla')!,
    mount(root) {
      const holder = document.createElement('div')
      holder.className = 'palm-engine-demo'
      const textarea = mentionMode(values) === 'textarea'
      const editor = document.createElement(textarea ? 'textarea' : 'div')
      editor.className = 'palm-ui-input palm-engine-editor'
      editor.setAttribute('aria-label', t('Упоминание пользователя'))
      if (editor instanceof HTMLTextAreaElement) editor.rows = 4
      else {
        editor.contentEditable = 'true'; editor.setAttribute('role', 'textbox')
        editor.setAttribute('aria-multiline', 'true'); editor.classList.add('palm-ui-mention-editor')
      }
      const result = document.createElement('output')
      result.setAttribute('aria-live', 'polite')
      const select = (name: string) => { result.textContent = t('Выбранный пользователь') + ': ' + (name || '—') }
      select('')
      const actions = document.createElement('div')
      actions.className = 'palm-engine-actions'
      const clear = document.createElement('button')
      clear.type = 'button'; clear.className = 'palm-ui-button palm-ui-button--secondary'; clear.textContent = t('Очистить поле')
      actions.append(clear); holder.append(editor, result, actions); root.append(holder)
      const binding = mountMentionInput(editor, createMention, mentionOptions(values, select))
      clear.addEventListener('click', () => { binding.instance.clear(); select('') })
      return () => binding.destroy()
    },
  }
}
