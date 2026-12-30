# Слоты Input

`leading` и `trailing` принимают иконки, текст или кнопки. По умолчанию оба слота отсутствуют. Метаданные поля по-прежнему задаёт `Field`; компонент не добавляет второй label или собственную рамку поверх native input.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { IconSearch, IconX } from '@tabler/icons-vue'
import { Field, Input } from '@palmui/vue-forms'
const query = shallowRef('')
</script>

<template>
  <Field v-slot="field" label="Поиск">
    <Input v-model="query"
      v-bind="{ id: field.id, 'aria-describedby': field.describedBy, 'aria-invalid': field.invalid }">
      <template #leading><IconSearch :size="16" aria-hidden="true" /></template>
      <template #trailing="{ disabled, readonly, focus }">
        <button type="button" class="palm-ui-input-action" aria-label="Очистить поиск"
          :disabled="disabled || readonly" @click="query = ''; focus()">
          <IconX :size="16" aria-hidden="true" />
        </button>
      </template>
    </Input>
  </Field>
</template>
```

Оба слота получают `InputAdornmentContext`: `value`, `disabled`, `readonly`, `invalid`, `focus(options?)`. `value` — принятая модель, в том числе raw value при `unmask`; `invalid` отражает переданный native `aria-invalid` (`true`, `grammar`, `spelling`). При композиции передавайте ARIA-состояние из `Field`, как в примере.

Декоративные иконки скрывает от скринридера вызывающий код. Действия должны иметь `type="button"` и доступное название. Для очистки следует учитывать и `disabled`, и `readonly`; другие действия могут иметь собственную политику. Содержимое слота не меняется через VNode-мутации и не скрывается автоматически через `aria-hidden`.

Ширина содержимого учитывается в логических отступах ввода и обновляется при resize, смене шрифта или содержимого. Для иконок предусмотрен начальный отступ до клиентского измерения. При SSR с заранее известным широким префиксом можно явно задать `--palm-input-leading-width` / `--palm-input-trailing-width` через `style` инпута. Обычная и подчёркнутая форма, размеры, appearance, RTL-направление и input group используют тот же native input. Добавление/удаление слотов сохраняет его DOM-узел, маску, курсор и фокус.

`class`, `style`, `id`, `name`, `form`, ARIA-атрибуты и нативные слушатели остаются на самом `<input>`. Новая стабильная оболочка `palm-ui-input-shell` не создаёт дополнительной рамки; без слотов она использует `display: contents`. `focus(options?)`, `blur()`, `select()` и exposed `input` продолжают ссылаться на native control. При удалении сфокусированной кнопки из слота восстановлением фокуса управляет потребитель.
