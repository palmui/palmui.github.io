import { createPalmNotifier } from '@palmui/feedback'
import { createDemoNotifier } from './notificationsDemo'
import { notificationOptions, notificationPosition, notificationTone } from './engineOptions'
import { engineExampleCode } from './engineExampleCode'
import type { NativeExample } from './nativeExampleFactory'
import type { PlaygroundValues } from './types'

export function nativeNotificationsExample(values: PlaygroundValues, t: (message: string) => string): NativeExample {
  let current = values
  let refresh: ((next: PlaygroundValues, translate: (message: string) => string) => void) | undefined
  return {
    source: engineExampleCode('notifications', values, 'vanilla')!,
    mount(root) {
      const holder = document.createElement('div')
      holder.className = 'palm-engine-demo'
      const actions = document.createElement('div'); actions.className = 'palm-engine-actions'
      const show = document.createElement('button'), clear = document.createElement('button')
      show.type = clear.type = 'button'
      show.className = 'palm-ui-button palm-ui-button--primary'; show.dataset.testid = 'show-notification'
      clear.className = 'palm-ui-button palm-ui-button--secondary'
      actions.append(show, clear); holder.append(actions); root.append(holder)
      const notifier = createPalmNotifier(createDemoNotifier(current))
      refresh = (next, translate) => {
        current = next; notifier.instance.setPosition(notificationPosition(next))
        show.textContent = translate('Показать уведомление'); clear.textContent = translate('Очистить уведомления')
      }
      refresh(current, t)
      show.addEventListener('click', () => notifier.show(notificationTone(current), notificationOptions(current)))
      clear.addEventListener('click', () => notifier.removeAll())
      return () => { refresh = undefined; notifier.destroy() }
    },
    update(next, translate) { refresh?.(next, translate) },
  }
}
