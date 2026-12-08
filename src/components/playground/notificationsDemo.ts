import { Notifier } from 'notifys'
import 'notifys/style.css'
import '@palmui/feedback/notifications.css'
import './engine-demo.css'
import { notificationPosition } from './engineOptions'
import type { PlaygroundValues } from './types'
export const createDemoNotifier = (values: PlaygroundValues) => new Notifier(notificationPosition(values))
