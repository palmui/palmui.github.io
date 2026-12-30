# EmailInput

Компонент экспортируется из `@palmui/vue-forms`; общие алгоритмы и CSS — из `@palmui/forms`. Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css` и `@palmui/forms/styles.css`.

Composition API + TypeScript. One `v-model<string>` holds the complete address in all modes.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { EmailInput } from '@palmui/vue-forms'
const email = ref('alex@gmail.com')
const domains = ['gmail.com', 'outlook.com', 'proton.me'] as const
</script>

<template>
  <EmailInput v-model="email" :domains="domains" label="Email" />
  <EmailInput v-model="email" variant="combined" :domains="domains" local-part-align="end" label="Email" name="email" required />
</template>
```

Import `@palmui/tokens/palm.css`, `@palmui/styles/index.css`, `@palmui/select/styles.css` and `@palmui/forms/styles.css` once in the application entry.

## Modes and props

- `variant`: `plain` (default, full address) or `combined` (local part and domain select inside a shared frame with a short centered divider).
- `domains?: readonly string[]`: suggestions supplied by the consumer. Optional `@`, case and whitespace are normalized; duplicates and malformed domains are removed. International domain names are converted to ASCII/Punycode. The component does not ship provider defaults.
- `suggestDomains`: defaults to `true`. In plain mode with nonempty `domains`, typing `alex@` opens a compact compact typeahead list of full addresses. The typed domain filters suggestions by prefix; unknown domains remain editable. Set `false` to disable completions.
- `localPartAlign`: `start` (default) or `end`. In combined mode, `end` aligns the local-part text to the right, next to the domain selector. Does not affect the plain input.
- `defaultDomain?: string`: used initially for an empty composed input; otherwise the first valid suggestion is used. An existing address takes precedence.
- `showIcon`: defaults to `true`; Tabler Mail, 16px. Custom `prefix` content takes precedence.
- `domainLabel`: accessible name of the select, defaults to `Домен email`.
- `domainListLabel` and `domainPlaceholder`: localized listbox name and placeholder for the combined-mode selector.
- `domainDescription`: shared description of the local part and domain selector. The component replaces `{domain}` with the selected domain or `emptyDomainLabel`.
- `label`, `hint`, `error`, `id`, `name`, `form`, `required`, `readonly`, `disabled`, `placeholder`, `appearance`, `size` follow the shared field contract. All six appearances and `sm` / `md` / `lg` sizes are supported.

The local part is always on the left and the domain on the right. The domain selector uses the existing `Select variant="typeahead"`, including keyboard navigation, focus return and popup placement.

## Editing and forms

Full-address paste/autofill updates both parts. Local-part case, `+` tags and valid punctuation are preserved. A pasted or externally supplied domain missing from `domains` is retained as an additional current option: suggestions are not an allowlist. Changing presets does not silently change a populated address. Choosing a domain with an empty local part keeps the email value empty.

In plain mode without configured completions the visible input uses `type="email"`. An editable autocomplete combobox and combined mode use `type="text"` with `inputmode="email"` and validate the full address through native custom validity. Syntax validation follows the basic HTML email grammar and does not verify mailbox existence. `name` submits exactly one full address through a hidden input. Form reset restores the initial value and domain; disabled fields are excluded. Input is preserved on validation failure. Readonly prevents edits to both parts.

Autocomplete keeps focus and the caret in the text input. Up/Down change the active suggestion, Enter chooses it, Escape dismisses it, and Tab continues without accepting a suggestion. Mouse/touch selection preserves focus. IME composition is committed before suggestions appear. The manual popover stays inside the viewport, escapes clipped overlay bodies, and closes when its anchor leaves the screen. Viewport and outside-click listeners exist only while open and are cleaned up on unmount. Reuses Select option rendering, tokens and popup positioning without reusing its button-only keyboard controller.

`maxlength`, `minlength` and `pattern`, when supplied as native attributes, apply to the visible text (the local part in composed modes). `multiple` is unsupported: this component edits one address.

## Slots and events

- `#prefix="{ value, domain, disabled, readonly, focus }"`: replace the default icon, or render a compact custom prefix. With `show-icon="false"` and no slot, no prefix wrapper is rendered.
- `#domain-option="{ domain, address, selected }"`: customize either a combined-mode option or a plain-mode completion. The default completion displays the full `address`; combined mode displays `@domain`. Keep custom option content noninteractive.
- `#domain-selection="{ domain }"`: customize the selected domain content.
- `input(Event)`: emitted after updating `v-model`, suitable for synchronous form submission.
- `change(EmailInputState)`: on text commit or domain choice. State contains `value`, `localPart`, `domain`, `isValid`.
- Native `focus` / `blur` events concern the text input. Public `focus()`, `select()` and `input` expose the text control.

## Styling

Uses shared field appearance, focus, invalid and height aliases. `--palm-email-input-divider` resolves to the semantic strong border. Error takes priority over hover/focus. Forced colors and reduced motion are supported. Theme, appearance, density and radius remain independent.

Controlled parent updates, external form ownership and canceled/rejected reset behavior are described in [form state ownership](form-state.md).
