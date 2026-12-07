# Optional Input mask

Import `Input` from `@palmui/vue-forms`.

`Input` keeps ordinary text input behavior when `mask` is omitted or empty. The optional adapter uses IMask 7.6.1 for pattern editing, caret movement, paste, undo and cleanup. It attaches only while a pattern is supplied; plain inputs retain native Vue `v-model`/IME behavior.

```vue
<!-- Ordinary input, no formatting or filtering -->
<Input v-model="text" />

<!-- Displayed and model value: 1234 5678 -->
<Input v-model="code" mask="0000 0000" inputmode="numeric" />

<!-- Displayed: AB-1234; model and form value: AB1234 -->
<Input v-model="serial" mask="aa-0000" unmask name="serial" />

<!-- The pattern can be toggled reactively -->
<Input v-model="code" :mask="enabled ? '0000 0000' : undefined" />
```

- `mask?: string`: optional IMask pattern. `0` accepts a digit, `a` a Latin letter, `*` a character; ordinary characters are literals; `[]` marks optional parts. Escape token characters with a backslash to make them literal. A format pattern does not validate calendar dates or other domain rules.
- `unmask?: boolean`: false by default. With a mask, true stores/submits the accepted raw value. Switching this option converts the current accepted value. Without a mask it has no effect.
- `maxlength?: number`: optional maximum displayed UTF-16 length, including mask literals. Plain and masked user edits respect it; omitted means no extra restriction. Use a limit compatible with the complete pattern. See [field counters](field-counter.md) for the optional text/progress presentation.
- `type` keeps its existing meaning without a mask. A masked control uses `type="text"`, as required by IMask; use `inputmode` to choose the keyboard. Password concealment is separate from pattern formatting.
- Existing `size`, `placeholder`, native attributes/events and `Field` composition remain available. No label wrapper or extra visible input is added. Exposes native `input`, `focus()`, `blur()`, `select()`.

Accepted edits reject unsupported and extra characters. The native `input` event reaches consumers after masking/model synchronization. A nonempty incomplete masked value blocks native submission with a custom validity message; an empty optional value is valid. `required` retains native behavior. Readonly/disabled follow native editing rules. Named raw-mode values use one hidden input; reset restores the initial model. The mask instance and listeners are destroyed on pattern removal or unmount. Styling remains entirely the existing field styling.

Supply external model values compatible with the selected pattern. The displayed and submitted value is normalized to that pattern; changing an external prop is not reported as a user edit.

See [IMask pattern documentation](https://imask.js.org/guide.html#masked-pattern).

Controlled parent updates, external form ownership and canceled/rejected reset behavior are described in [form state ownership](form-state.md).

## Vanilla

Use `mountTextInput` or `mountInputField` from `@palmui/forms` with `mask`, `unmask`, `maxlength`, `name`, and `onChange`. The masked editor and raw hidden form value use the same IMask pattern as Vue. `update` does not emit user changes; `destroy` releases the mask and listeners.
