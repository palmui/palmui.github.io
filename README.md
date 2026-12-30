# Palm UI Gallery

[Open the gallery](https://palmui.github.io/) · [Component guides](docs/components/) · [All Palm UI packages](https://github.com/palmui)

Explore Palm UI components in configurable Vue and Vanilla JS playgrounds. Compare available renderers, try themes and interaction states, adjust density and radius, and inspect usage examples. Renderer-specific options are shown only where supported.

## Browse the components

- **Foundations:** [tokens](https://github.com/palmui/tokens), [styles](https://github.com/palmui/styles), [core](https://github.com/palmui/core).
- **Component APIs:** [guides by component](docs/components/), with links to their owning packages.
- **Vue 3.5+:** [Vue adapters](https://github.com/palmui/vue).
- **Independent integrations:** [MentionInput](docs/components/mention-input.md), [AudioPlayer](docs/components/audio-player.md), [Notifications](docs/components/notifications.md).

The gallery uses pinned source-built packages. Examples describe the gallery's dependency set rather than an independently verified npm release.

## Run locally

The hosted gallery requires no installation. To run it from source, use Git, Node.js 24 and npm:

```sh
git clone https://github.com/palmui/palmui.github.io.git
cd palmui.github.io
npm run bootstrap
npm run dev
```

Open the URL printed by Vite. Bootstrap builds and installs the pinned public dependencies. The gallery and the component snapshots that declare Vite 8.3.6 use the gallery's patched Vite 8.3.8 for development and production builds. Bootstrap logs each override, verifies the installed compiler and applies the same version to the dependency audit. Vue Select embeds the same flag-icons revision as the gallery. Bootstrap compares the packaged flags with their Vanilla counterparts before returning. Source revisions, packaged manifests and runtime dependencies stay pinned.

MIT — [license](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for included assets and dependencies.
