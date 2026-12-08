# ToastNotifications

[Demo](https://palmui.github.io/#notifications) · [Notifys](https://github.com/Shelamkoff/notifys) · [Vanilla adapter](https://github.com/palmui/feedback) · [Vue adapter](https://github.com/palmui/vue/tree/main/packages/feedback)

The gallery demonstrates a toast notification adapter, not an exported Vue component. Import `notifys/style.css` followed by `@palmui/feedback/notifications.css`. Use `createPalmNotifier(new Notifier(position))` or `usePalmNotifier(() => new Notifier(position))` in Vue. Call `show(tone, options)` to display simple, success, info, warning or error notifications. Set duration to 0 for manual dismissal. Messages are plain text. The adapter owns the instance; destroy it to release its queue and portal. Apply Palm tokens at the document root.
