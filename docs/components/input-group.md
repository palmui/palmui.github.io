# InputGroup

Объединяет редактор, текстовые дополнения и интерактивные элементы в одной рамке. Использует метку, подсказку и ошибку компонента `Field`.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { Input, InputGroup } from '@palmui/vue-forms'
const domain = shallowRef('example.com')
</script>

<template>
  <InputGroup label="Адрес сайта">
    <template #start><span class="palm-ui-input-group__addon">https://</span></template>
    <template #default="{ id, describedBy, invalid, disabled, readonly, required }">
      <Input v-model="domain" name="domain"
        v-bind="{ id, 'aria-describedby': describedBy, 'aria-invalid': invalid }"
        :disabled="disabled" :readonly="readonly" :required="required" />
    </template>
  </InputGroup>
</template>
```

- Слоты `start` и `end` принимают текст, иконку, кнопку или `Select`. Используйте `palm-ui-input-group__addon` для текста и иконок, `palm-ui-input-group__action` для нативной кнопки.
- `showDividers` по умолчанию показывает внутренние разделители. Передайте `:show-dividers="false"`, чтобы скрыть их и сохранить общую рамку.
- Слот по умолчанию получает `id`, `describedBy`, `invalid`, `required`, `disabled` и `readonly`. Свяжите их с редактором, а `readonly` также привяжите к действиям, изменяющим значение. Нативные элементы группы блокируются через `fieldset`, если задан `disabled`.
- `appearance` и `size` управляют общей рамкой. Подключите `@palmui/forms/forms.css` вместе со стилями используемых контролов.

## Vanilla

Use `mountInputGroup` from `@palmui/forms` with `setSegments(startNode, endNode)`. The segments are caller-owned DOM content; destroy independently mounted child controls before destroying the group. `update` preserves the input element and accepts partial options.
