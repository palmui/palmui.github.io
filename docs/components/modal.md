# Modal / Dialog

`Dialog` is the only modal renderer. It adapts the header/body/footer layout and controller boundaries of [Shelamkoff/blog](https://github.com/Shelamkoff/blog/tree/798e2f18cbdf4b01eb2aafd9225717e07918e59f/frontend/src/components/ui), with Palm UI tokens, native top-layer presentation and a maintained focus trap. Source revision and review: [architecture review](../reviews/modal-architecture.md). Target contracts: [specification](../specs/modal.md).

Import `@palmui/tokens/palm.css`, `@palmui/styles/index.css` and `@palmui/modal/dialog.css` once in the application entry. The browser must support native HTML dialog; no application-global DOM access occurs during SSR.

For an edge panel use [Drawer](drawer.md) and import `@palmui/modal/drawer.css`. The same service opens drawers with `side` and `size`; omitting side retains the centered dialog. Both presentations share one focus/layer/scroll lifecycle.

## Declarative usage

```vue
<script setup lang="ts">
import { shallowRef, useTemplateRef } from 'vue'
import { Dialog } from '@palmui/vue-modal'
import { Button } from '@palmui/vue-primitives'
const open = shallowRef(false)
const dialog = useTemplateRef<InstanceType<typeof Dialog>>('dialog')
function openFromCode() { dialog.value?.open() }
</script>

<template>
  <Button @click="openFromCode">Open settings</Button>
  <Dialog ref="dialog" v-model="open" title="Settings" description="Configure this project.">
    <template #default="{ close }">Content <button @click="close()">Cancel</button></template>
    <template #footer><Button @click="open = false">Save settings</Button></template>
  </Dialog>
</template>
```

`v-model` remains the source of truth. Without a binding the component manages its own boolean state through the same exposed methods. A controlled parent that ignores an update keeps its original state. The native `open` attribute is reserved and ignored: use `v-model` or the exposed `open()` command to enter modal presentation.

| Prop | Default | Behavior |
|---|---|---|
| `title`, `description` | omitted | Accessible heading and optional description. |
| `width` | token, 32rem | CSS maximum width, constrained to the viewport. |
| `compact` | false | Close-only header and compact content presentation. |
| `closeOnBackdrop`, `closeOnEsc` | true | User dismissal options. |
| `persistent` | false | Blocks user dismissal, including the slot `close()` command; explicit API close remains available. |
| `lockScroll` | true | Reactive, reference-counted HTML/body lock. |
| `focusTrap` | true | Explicit Tab/Shift+Tab wrapping and dynamic focus recovery; native modal inertness also applies. |
| `returnFocus` | true | Restore the opener if still reachable. |
| `initialFocus` | input-like control or panel | Scoped selector or `(panel) => HTMLElement \| null`; autofocus has priority over the default input search. |
| `keepMounted` | false | Preserve closed body component state. Default mounts content on demand. |
| `closeLabel` | `Закрыть диалог` | Accessible close-button label. |
| `beforeClose` | omitted | Optional sync/async guard receiving `{ reason, signal }`. |

Slots default/footer receive `{ close }`; header receives `{ close, title, titleId }`. A custom header may supply `aria-labelledby` explicitly; otherwise the title provides an aria-label. Native class/style/ARIA attrs are forwarded. The width prop is local to that panel and is not inherited by a nested dialog. Header/footer stay outside the scrolling body.

Exposed methods: `open()`, `toggle(): Promise<boolean>`, `focus()`, `close(): Promise<boolean>`, `requestClose(reason): Promise<boolean>` and readonly `isOpen`. Close resolves when the request is accepted, not after its exit animation. `close()` and the closing branch of `toggle()` use reason `programmatic` and respect the guard; slot/header actions use `button`. `open()` cancels an outstanding close intent, including when the model is already true. Retained commands are harmless after component disposal.

## Programmatic service

```vue
<template><ModalProvider><AppContent /></ModalProvider></template>
```

Inside a descendant's setup:

```ts
const modals = useModal()
const handle = modals.open<{ id: string }>({
  title: 'Edit project',
  component: ProjectForm,
  props: { projectId: 'project-1' },
  beforeClose: ({ signal }) => checkUnsavedChanges(signal),
  onCloseError: error => showSaveError(error),
})
handle.update({ title: 'Project settings', props: { projectId: 'project-2' } })
handle.focus()
const result = await handle.closed
// result: { reason, value: { id: string } | undefined }
```

The content component uses its own typed context:

```ts
const modal = useModalContext<{ id: string }>()
await modal.close({ id: 'project-2' })
// or await modal.cancel() to request a user-style dismissal
```

For plain text use `content: 'Your text'` instead of `component`; text is escaped. `handle.close(value?)` also closes externally. The first pending close owns the result; duplicate calls coalesce. Once accepted, its value stays fixed throughout the exit animation. A veto leaves it open. `handle.closed` resolves once after exit with `programmatic`, `escape`, `backdrop`, `button`, `model`, `native`, `ancestor` or `dispose`; values are returned only for programmatic completion. Updates after settlement return false, close is idempotent, focus is a no-op. Closed entries release component props and controls.

For callers outside setup, create a service with `createModalService()` and pass it to `<ModalProvider :service="modals">`. Keep this service instance stable for that provider's lifetime. Use one live provider per service. Remount the provider to replace its service. `closeAll()` closes a snapshot from top to bottom, waits for each exit and stops at the first veto. `dispose()` permanently disables the service and resolves every pending result. Ordinary provider unmount resolves pending results with `dispose`, releases resources and allows a retained service to be hosted again.

Create one service per application/request in SSR. There is no default global singleton. `useModal()` requires a provider; `useModalContext()` requires programmatically rendered content.

## Guards, cancellation and lifecycle

A guard returning false prevents closure. A thrown/rejected guard emits `close-error` (`onCloseError` in service options) and keeps the dialog open. Handle errors in the caller. The AbortSignal is aborted when an authoritative model change, reopen or disposal makes the request stale. A never-resolving guard cannot hold up disposal. Duplicate requests share one attempt.

Setting the authoritative model to false bypasses the guard, as does component/provider disposal. This lets an owner close after a completed submit even when user dismissal is guarded. Reopening during exit cancels the stale exit callback. `open` / `close` mark transition start, `after-open` / `after-close` completion; close payloads contain `{ reason }`. `close-prevented` reports veto/persistent blocks. Motion completion follows actual animations, including reduced motion, without a guessed timeout.

Only the top modal traps focus. Closing a lower modal cannot steal focus from an upper one. Inner select Escape behavior takes priority over modal dismissal. A backdrop gesture must start and end outside the panel in the same presentation, so dragging from content or finishing a stale gesture after reopening does not dismiss it. Scroll styles and their original priorities are restored when the last lock is released. Native dialog top-layer presentation preserves inherited Midnight/Graphite theme, density and radius/custom token overrides without redeclaring palette values.

A dialog nested inside another waits for its ancestor to be presented. Closing or removing that ancestor immediately closes nested dialogs with reason `ancestor`, bypassing their guards and updating their models to false. This also applies with `keepMounted`: hidden descendants cannot retain a trap or scroll lock. Independent sibling dialogs remain open. Default autofocus skips hidden and disabled candidates before trying the next field.
