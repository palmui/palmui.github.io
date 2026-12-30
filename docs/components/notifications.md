# ToastNotifications

[Demo](https://palmui.github.io/#notifications) · [Notifys](https://github.com/Shelamkoff/notifys) · [Vanilla adapter](https://github.com/palmui/feedback) · [Vue adapter](https://github.com/palmui/vue/tree/main/packages/feedback)

The gallery demonstrates a toast notification adapter, not an exported Vue component. Import `notifys/style.css` followed by `@palmui/feedback/notifications.css`. Use `createPalmNotifier(new Notifier(position))` or `usePalmNotifier(() => new Notifier(position))` in Vue. Call `show(tone, options)` to display simple, success, info, warning or error notifications. Set duration to 0 for manual dismissal. Messages are plain text. The adapter owns the instance; destroy it to release its queue and portal. Apply Palm tokens at the document root.

## Validation in a modal dialog

Use the notifier for page-level events. Notifys 2.0.0 appends its portal to the document body. When a native `<dialog>` opens with `showModal()` (including Palm Modal), the rest of the document becomes inert. The dialog or backdrop can cover the toast. Even a visible page notification may be unreachable by keyboard, pointer or assistive technology. A higher `z-index` cannot move the portal into the dialog's top layer. Timed notices may expire before the dialog closes.

Keep validation feedback inside the open dialog. For example, render an initially empty status there and update its text when validation fails.

```html
<label for="booking-email">Email</label>
<input id="booking-email" type="email" aria-describedby="booking-feedback">
<p id="booking-feedback" role="status"></p>
```

Set `aria-invalid="true"` on the invalid field and keep focus within the dialog. Clear the message and invalid state when corrected. Send a page-level confirmation after closing the dialog. A persistent page notice (duration 0) can be dismissed once the dialog closes.
