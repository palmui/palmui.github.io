# OtpInput

Компонент экспортируется из `@palmui/vue-forms`; общие алгоритмы и CSS — из `@palmui/forms`. Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css` и `@palmui/forms/styles.css`.

Animated OTP/PIN control, implemented in Vue Composition API and strict TypeScript. One string `v-model` holds the code. Interaction and native form lifecycle live in `otp-input/useOtpInput.ts`; the component renders accessible native fields and animated glyphs. For a component-only import, use `@palmui/forms/otp-input.css`.

```vue
<OtpInput v-model="code" label="Код подтверждения" :length="6"
  :status="status" name="otp" required
  @update:model-value="status = 'idle'"
  @complete="verifyCode" />

<OtpInput v-model="pin" label="PIN" :length="4" mask />
<OtpInput v-model="backup" label="Резервный код" :length="8" type="both" />
```

Import the generated token stylesheet, shared component/field styles and OTP stylesheet once at the application entry.

## Props

- `length`: 6 by default; integer 1–32. Finite values are truncated and clamped. Keep codes short enough for the consuming screen.
- `type`: `numbers` (default), `letters` (Latin), or `both` (Latin letters and digits). Case is preserved. Fullwidth characters and Arabic/Persian decimal digits normalize to ASCII.
- `mask`: optional Boolean, false by default. Displays password bullets without changing the model. This is distinct from the optional format-pattern `mask` on `Input`.
- `status`: `idle`, `success`, `error`. Controlled by the consumer; a completed code is not automatically assumed correct. `error` text also activates the error state.
- `label`, `hint`, `error`, `required`, `readonly`, `disabled`, `name`, `form`, `id` follow field conventions. Error replaces the hint. Digits stay neutral in every status; the border and message carry error feedback.
- `appearance`: all six field appearances. `size`: `sm`, `md` (default), `lg`. The square cells shrink evenly to the row's available width. Radius comes from the independent Palm UI radius axis.
- `autofocus`: false by default. Initial focus is opt-in.
- `slotLabel`: accessible position template, defaults to `Символ {index} из {length}`. The field label prefixes every position.
- `successLabel` and `errorLabel`: localized live status messages. A supplied `error` message takes precedence over `errorLabel`.

## Interaction and events

Typing replaces a selected cell and advances. The last cell remains focused; additional typing after reaching the end is ignored until a click or navigation explicitly selects a cell for editing. Invalid/excess characters are filtered. A full-code paste/autofill replaces the entire code, even from a middle cell; a shorter paste fills from that cell. Inputs accept the full incoming batch before filtering, so separators cannot cause native maxlength truncation.

Backspace clears a filled cell in place. A second press on that empty cell moves back. Delete clears in place. Left/Right, Home/End navigate; one roving Tab stop lets Tab leave the group. IME edits are committed after composition. Focus remains visible through the active border and white moving caret.

- `update:modelValue`: accepted user edits; the string excludes empty cells. Internal positional holes remain until filled or an external value replaces them.
- `complete(code)`: emitted when a user edit fills all cells or changes an already complete code; no duplicate for an unchanged code. Initial/external values do not emit completion.
- `input(Event)`, `focus(FocusEvent)`, `blur(FocusEvent)` forward native input interactions.
- Exposed `focus(index?)`, `blur()`, `inputs`. No network verification, resend timer or submission is implicit.

A single hidden named input submits the whole code. The first visible cell owns native completeness validation; partially filled optional codes are invalid, and required empty codes are invalid. Readonly/disabled prevent edits; disabled values are excluded from forms. Reset restores the initial value. External values are rendered through the selected character policy; consumers should supply a code matching that policy.

Glyphs roll into place; the caret moves between cells; success draws sequential rings and error shakes once. Reduced motion removes movement/blinking. Forced-colors states remain visible. Glyph copies, the caret and SVG rings are decorative; native fields provide the accessible text.

Visual and interaction reference: [Wingo OTP Input](https://wingo-ui.com/components/otp-input). This is an independent Vue implementation using Palm UI styles, without Wingo source or React/motion dependencies.

Controlled parent updates, external form ownership and canceled/rejected reset behavior are described in [form state ownership](form-state.md).

## Vanilla

`mountOtpField(host, options)` from `@palmui/forms` uses the full Palm slot, masked digit, caret and status styles. The `status` option is controlled by the application; `onComplete(code)` reports completion without assuming validity. The binding supports `update`, `focus`, `value` and `destroy`. The lower-level `mountOtpInput` remains available for binding existing slot markup.
