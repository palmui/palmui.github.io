# PhoneInput

Компонент экспортируется из `@palmui/vue-forms`; общие алгоритмы и CSS — из `@palmui/forms`. Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css`, `@palmui/select/styles.css` и `@palmui/forms/styles.css`.

`PhoneInput` uses Composition API and TypeScript. Country metadata and formatting come from [libphonenumber-js](https://github.com/catamphetamine/libphonenumber-js); flags are local SVG assets from [flag-icons](https://github.com/lipis/flag-icons), with no CDN requests.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { PhoneInput, type PhoneCountry } from '@palmui/vue-forms'
const phone = shallowRef('')
const country = shallowRef<PhoneCountry>('ES')
</script>

<template>
  <PhoneInput v-model="phone" v-model:country="country" variant="plain" label="Телефон" />
  <PhoneInput v-model="phone" v-model:country="country" label="Телефон" />
  <PhoneInput v-model="phone" v-model:country="country" country-display="flag" label="Телефон" />
  <PhoneInput v-model="phone" v-model:country="country" variant="combined" country-display="flag" label="Телефон" />
</template>
```

- `variant="plain"`: one international masked input. The country is supplied with `v-model:country` or `country` (default `ES`).
- `variant="split"` (default): compact typeahead country select on the left, masked national number on the right. The list shows `Испания +34`; the trigger shows `ES +34` with the calling code larger and bold.
- `variant="combined"`: the same select and one masked telephone input inside a shared border and background. The selector stays on the left; the number stays on the right, separated by a centered 20px vertical divider. `--palm-phone-input-divider` controls its color. Focus, hover and error style the common frame.
- `country-display="code" | "flag"`: replace ISO text with a flag in the split or combined trigger.
- `show-calling-code`: include the dialing code in the number text. Defaults to `true` for plain and `false` for split/combined. Set it to `false` when a plain prefix slot displays the code. The model and submitted value remain international.
- `countries`: restrict the country list. Omit it for every country supported by the metadata. `locale` defaults to `ru`; `country-names` overrides individual localized names.
- `appearance`: all six existing field appearances. `size`: `sm`, `md`, `lg`, or inherit surrounding density. Radius follows the global radius axis.
- `label`, `hint`, `error`, `required`, `readonly`, `disabled`, `placeholder`, `id`, `name`, `form`: standard field contracts. Native attributes and accessibility descriptions are forwarded to the telephone input.

The model contains an international string such as `+34612345678`, or `''` when cleared. Partial input remains in the model for editing. The mask rejects typed letters, symbols and extra digits once the country's maximum length is reached; replacing selected digits remains available. Pasted and composed input is normalized to digits, a leading international `+` and the country's maximum length. Unicode digits are supported. Pasted international numbers and external model updates detect a country when the metadata can identify it and that country is allowed. Choosing another country keeps national digits up to its supported length and changes the calling code and format. External model values are displayed for validation rather than silently rewritten.

The default `+7` mask for Russia and Kazakhstan accepts ten national digits regardless of the entered prefix. The fourteen-digit lengths present in the general country metadata are outside this mask. Number length and prefix validity remain separate concerns.

`validate` defaults to `true`: the native constraint validator checks possible country-specific lengths. This deliberately does not claim that the number is allocated or reachable. `:validate="false"` disables this check; the input mask and `required` remain active. Extensions require a separate field.

`name` submits the canonical international value through a hidden input. The visible field uses `type="tel"`, `inputmode="tel"`, `autocomplete="tel"` for plain mode and `tel-national` for split mode. A native form reset restores the initial value and country. Both controls respect disabled and readonly state.

`input`, `focus` and `blur` expose native events. `change` receives `PhoneInputState` (`country`, `callingCode`, `nationalNumber`, `value`, `formatted`, `isPossible`). Exposed methods: `focus()`, `select()` and the native `input` ref.

Slots `country-option` (`{ country }`) and `country-selection` (`{ country, display }`) customize list rows and the country trigger. The country picker uses the same `Select` with `variant="typeahead"`; lists above 80 countries enable its common virtualization. There is no separate country-select engine.

The optional `prefix` slot is available in plain mode and shares the input's frame. Its scope is `{ country, flag, disabled, readonly, focus }`: `country` is a localized `PhoneCountryOption`, `flag` is a local SVG URL or `undefined`, and `focus()` focuses the number. Omitted slots create no prefix wrapper. Clicking non-interactive prefix content focuses the input; custom buttons retain their own click and focus behavior. The prefix is included in the input's accessible description.

```vue
<PhoneInput v-model="phone" v-model:country="country" variant="plain" label="Телефон">
  <template #prefix="{ country, flag }">
    <img v-if="flag" :src="flag" :alt="country.name" />
    <span v-else>{{ country.code }}</span>
  </template>
</PhoneInput>

<PhoneInput v-model="phone" v-model:country="country" variant="plain" :show-calling-code="false" label="Телефон">
  <template #prefix="{ country }">
    <strong class="palm-ui-phone-input__calling-code">{{ country.callingCode }}</strong>
  </template>
</PhoneInput>
```

Use `@tabler/icons-vue` for icons in `prefix`, as elsewhere in the kit. Prefix icons are 16px. Mark decorative icons with `aria-hidden="true"`.

The default flag/ISO and calling code replay a scale-and-rotation entrance when the country or display mode changes, following the [AIMRAN phone-prefix reference](https://library.aimran.es/blocks/uv-in-phone-prefix). There is no initial page-load animation. `--palm-phone-input-prefix-motion-duration` and `--palm-phone-input-prefix-motion-easing` control the effect; `prefers-reduced-motion` switches immediately without movement. Custom `country-selection` slots own their presentation.

Import `@palmui/forms/phone-input.css` after the canonical token, component, form and select styles. The sandbox under `#phone-input` switches between variants, prefix slots and page/card preview surfaces.

When updating flag-icons, run `node scripts/generate-phone-flags.mjs` to refresh the static imports. The SVG files stay in the dependency; only URLs enter JavaScript, and images are fetched when displayed.

Controlled parent updates, external form ownership and canceled/rejected reset behavior are described in [form state ownership](form-state.md).
