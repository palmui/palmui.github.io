import type { DrawerSide, NativeModalOptions } from '@palmui/modal'
import type { PlaygroundValues } from './types'

type Translate = (message: string) => string

export function overlayCloseLabel(id: string, t: Translate) {
  return id === 'drawer' ? t('Закрыть панель') : t('Закрыть диалог')
}

export function nativeOverlayOptions(id: string, values: PlaygroundValues, t: Translate): NativeModalOptions {
  const text = (key: string) => String(values[key] ?? '')
  const flag = (key: string) => values[key] === true
  const side = text('side')
  const drawerSide: DrawerSide = side === 'left' || side === 'top' || side === 'bottom' ? side : 'right'
  return {
    title: text('title'), description: text('description'), closeLabel: overlayCloseLabel(id, t),
    compact: flag('compact'), persistent: flag('persistent'),
    closeOnEsc: flag('closeOnEsc'), closeOnBackdrop: flag('closeOnBackdrop'),
    lockScroll: flag('lockScroll'), focusTrap: flag('focusTrap'), returnFocus: flag('returnFocus'),
    ...(id === 'drawer' ? { side: drawerSide, size: text('size') || undefined } : { width: text('width') || undefined }),
  }
}
