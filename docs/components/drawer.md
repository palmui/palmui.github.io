# Drawer / Drawer

`Drawer` is a typed facade of the shared native `Dialog` renderer. It uses the same focus trap, document layer stack, scroll lock, close guards, lifecycle and nested-window ownership. Import `@palmui/tokens/palm.css`, `@palmui/styles/index.css` and `@palmui/modal/styles.css` once.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { Drawer } from '@palmui/vue-modal'
import { Button } from '@palmui/vue-primitives'
const open = shallowRef(false)
</script>
<template>
  <Button @click="open = true">Settings</Button>
  <Drawer v-model="open" side="right" size="28rem" title="Settings">
    Your form
    <template #footer="{ close }"><Button @click="close()">Cancel</Button></template>
  </Drawer>
</template>
```

`side` is `left | right | top | bottom`, default `right`. These are physical viewport edges, including in RTL. `size` is a CSS length/percentage: width for left/right, height for top/bottom. Omit it for token defaults (28rem width, 24rem height); the panel is clamped to the viewport. For a full-screen drawer use `size="100%"`. Side and size are reactive and do not remount content. Radius follows the shared radius axis at exposed panel corners.

The remaining props, default/header/footer slots, events and exposed `open`, `close`, `toggle`, `focus`, `requestClose`, `isOpen` follow [Dialog](modal.md). The width prop belongs to the centered dialog; use size for Drawer. Default close label is `Закрыть панель`; override for localization. The model owns open state, and native `open` attrs are ignored. The body scrolls independently of the header/footer. Reduced motion disables sliding even when a custom duration is supplied. Midnight, Graphite, density and forced colors are supported through canonical tokens.

## Programmatic use

Use the existing provider and service; no additional host or singleton is needed:

```ts
const modals = useModal()
const handle = modals.open<{ id: string }>({
  title: 'Edit project',
  side: 'left',
  size: '30rem',
  component: ProjectEditor,
  props: { projectId: 'project-1' },
  beforeClose: ({ signal }) => checkUnsavedChanges(signal),
})
handle.update({ side: 'right', size: '36rem' })
const result = await handle.closed
```

Content returns a typed value through `useModalContext<T>().close(value)`. Service results, cancellation, disposal and closeAll have the same contract as dialogs. Omitting side selects a centered dialog. Dialogs and drawers share one stack; Escape dismisses only the top layer. Closing an ancestor closes its nested windows with reason ancestor, including with keepMounted.

Component aliases live under `drawer.*`; colors reference semantic roles. Per-instance size is applied only to the owning panel and is not inherited by nested drawers. Custom CSS should follow the existing component token contract.
