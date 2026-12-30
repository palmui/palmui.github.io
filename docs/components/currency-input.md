# CurrencyInput / CurrencyInput

A localized monetary amount with a separate currency sign and a `number | null` model. Uses the common field/group tokens, all six appearances, sizes, density, radius and Midnight/Graphite themes. Import `@palmui/tokens/palm.css`, `@palmui/styles/index.css`, `@palmui/forms/forms.css` and `@palmui/forms/currency-input.css` once.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { CurrencyInput } from '@palmui/vue-forms'
const amount = shallowRef<number | null>(1250.5)
</script>
<template>
  <CurrencyInput v-model="amount" label="Сумма" name="amount" currency="RUB" locale="ru-RU" :min="0" required />
</template>
```

The model contains major currency units: `1250.5`. An empty input emits null. Precision defaults to Intl currency metadata (RUB/USD/EUR: 2, JPY: 0, KWD: 3). Complete values are normalized to that precision through Intl formatting. External model changes and currency/precision changes also normalize the value; no floating-point increment arithmetic is used.

On focus the input shows an ungrouped editable number. Blur or Enter commits the current complete number; blur adds grouping and fixed currency decimals. Incomplete signs remain invalid through blur/submit and retain the last complete model value until completed or cleared. A parent that rejects a model update restores the source value on the next Vue tick.

| Prop | Default | Meaning |
|---|---|---|
| `currency` | `RUB` | Three-letter currency code. |
| `locale` | `ru-RU` | Number formatting, separators and grouping. |
| `currencyLabel` | `Валюта` | Localized prefix for the accessible currency description. The currency code is appended automatically. |
| `currencyDisplay` | `narrowSymbol` | `narrowSymbol`, `symbol` or `code`. |
| `currencyPosition` | `auto` | Locale order, or logical `start` / `end`. Numeric text is isolated with LTR direction. |
| `precision` | currency metadata | Override with an integer from 0 to 8. |
| `useGrouping` | true | Thousands grouping when blurred. |
| `allowNegative` | true | Permit negative values and accounting-style pasted amounts. |
| `min`, `max` | omitted | Native form validity constraints; values are preserved outside the range. An inverted range disables the control. |
| `label`, `hint`, `error`, `required`, `invalid` | omitted | Associated label, described-by text and validation state. |
| `size`, `appearance` | inherited height / `filled` | Common `sm/md/lg` heights and field appearances. |
| `id`, `name`, `form`, `placeholder`, `disabled`, `readonly` | omitted | Native input/form integration. |
| `ui` | omitted | Classes for root, control, input and currency span. Root class/style/dir/lang attributes are forwarded. Other native input attrs go to the textbox. |

Invalid locale syntax falls back to ru-RU; malformed currency codes fall back to RUB. A well-formed code without a localized glyph is displayed as its code. Changes in locale or currency cancel an unfinished composition and reformat the current amount.

## Input and form contract

Matching currency signs/codes and correctly grouped locale-formatted amounts can be pasted. ASCII decimal input is accepted, and keyboard dot/comma are mapped to the locale separator. Localized digits and full-width IME digits are supported. Arbitrary letters, exponent notation, embedded symbols, malformed groups and excessive fractional digits are rejected. The numeric capacity is bounded to 15 decimal positions including currency precision, so entered amounts remain representable by the numeric model.

`name` creates one hidden successful form control containing a plain decimal string with a dot, without grouping or a currency sign. Small amounts are expanded rather than submitted in exponent notation. The visible textbox owns required/range/error constraint validation. Disabled fields are excluded; readonly fields remain successful. Native `input` events are emitted after the synchronous form value and validation update. Reset a controlled form by updating its model (for example with `@reset.prevent`).

Events `input`, `change`, `focus`, `blur`, `keydown` expose their native events. `change` follows native change timing. The exposed API has `input`, `focus(options?)`, `blur()` and `select()`; select focuses the editable representation before selecting its text.

## Currency slot

```vue
<CurrencyInput v-model="amount" currency="USD" locale="en-US">
  <template #currency="{ symbol, currency }"><span>{{ symbol }} {{ currency }}</span></template>
</CurrencyInput>
```

The slot also receives `position`, `disabled`, `readonly`, `focus`. Use it for a custom sign or decorative icon. The default symbol is hidden from accessibility APIs and the textbox is described by its currency code; provide appropriate semantics for custom content. Symbol typography uses `font.size.base` (1rem) and `font.weight.medium` (500).

## Optional price steppers

```vue
<CurrencyInput v-model="price" currency="EUR" steppers="end" :step="0.5" />
```

`steppers` defaults to `none`, keeping the original text field. Opt into `end` (both controls at the end), `split` (opposite edges) or `stacked` (vertical chevrons; horizontal controls on touch). The sign keeps its configured position. All sizes, appearances, themes and radius settings remain available.

- `step`: positive amount in major currency units; defaults to 1. It is rounded to the currency precision, with a minimum of one minor unit. For cents, pass `0.01`; JPY always steps in whole yen.
- `largeStep`: defaults to ten regular steps; Shift+ArrowUp/ArrowDown and PageUp/PageDown use it.
- `holdToRepeat`: true by default; pass false for single clicks only. Shares pointer lifecycle and cleanup with NumberInput.
- `decrementLabel`, `incrementLabel`: accessible names; default to `Уменьшить сумму` and `Увеличить сумму`.
- Slots `decrement` / `increment` and `ui.decrement` / `ui.increment` customize controls without replacing interaction.
- Exposed `stepUp()` / `stepDown()` return whether a value changed, and are safe before mount/after unmount.

When controls are visible, the input exposes spinbutton semantics and ArrowUp/ArrowDown, PageUp/PageDown, Home/End stepping. With `none`, ordinary text keyboard behavior is preserved. Wheel behavior is unchanged. Steps clamp to representable values inside min/max and respect `allowNegative=false`; typed amounts retain the existing validation policy and are not silently clamped on blur. Steps and held repeats stop at bounds, readonly, disabled and composition. A rejected controlled update restores the source value.

The controls share the existing decimal integer arithmetic with NumberInput; the accepted amount is then normalized by the currency formatter. Named form data remains a plain decimal number without the symbol or grouping. Buttons emit model changes; native input/change events retain their original meaning.

Native `form.reset()` restores the initial amount, its localized display and decimal form value, using the current currency precision. Cancelled resets and controlled vetoes are respected. A changed `form` prop switches form ownership; unmounted controls release their reset listener.

Vanilla `mountCurrencyInput` accepts `holdToRepeat: true` to reuse the independent pointer repetition binding, including bound checks and release/teardown cleanup. Omit the option for single-click steps.

Pass `keyboardStepping: false` for a Vanilla textbox with ordinary editing keys. The explicit `step()` method stays available.
