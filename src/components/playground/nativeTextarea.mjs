// mountField supplies the label, messages and counter. Connect the native editor.
/** @param {(value: string) => void} [onChange] */
export function attachTextarea(field, options, limitText, onChange) {
  const input = field.element.ownerDocument.createElement('textarea')
  const { id, maxlength, describedBy, invalid } = field.context
  input.className = 'palm-ui-textarea'
  input.rows = 4
  input.id = id
  input.value = options.value ?? ''
  input.placeholder = options.placeholder ?? ''
  input.disabled = !!options.disabled
  input.readOnly = !!options.readonly
  input.required = !!options.required
  if (maxlength !== undefined) input.maxLength = maxlength
  if (describedBy) input.setAttribute('aria-describedby', describedBy)
  input.setAttribute('aria-invalid', String(invalid))
  field.control.append(input)

  let composing = false
  let previous = input.value
  function edit() {
    if (composing) return
    const value = limitText(input.value, maxlength, previous)
    input.value = previous = value
    field.update({ value })
    onChange?.(value)
  }
  input.addEventListener('compositionstart', () => { composing = true })
  input.addEventListener('compositionend', () => { composing = false; edit() })
  input.addEventListener('input', edit)
}
