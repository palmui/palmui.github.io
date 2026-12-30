# CountrySelect

Выбор страны с поиском по названию, двухбуквенному ISO-коду и телефонному префиксу. Флаги и коды берутся из тех же данных, что и у PhoneInput.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { CountrySelect } from '@palmui/vue-select'
import type { PhoneCountry } from '@palmui/forms'
import '@palmui/tokens/palm.css'
import '@palmui/styles/index.css'
import '@palmui/select/styles.css'

const country = shallowRef<PhoneCountry | null>('ES')
</script>

<template>
  <CountrySelect :model-value="country" @update:model-value="country = $event ?? null" name="country" label="Страна" />
</template>
```

- `v-model` хранит ISO-код страны или `null`. `countries` ограничивает доступный список, `countryNames` переопределяет названия, `locale` задаёт язык списка и формат сортировки.
- `showFlag`, `showCountryCode` и `showCallingCode` по умолчанию включены. Их можно переключать независимо.
- `prefix` задаёт содержимое слева в поле. Доступны `flag`, `icon`, `code`, `calling-code` и `none`. Без явного `prefix` флаг в поле зависит от `showFlag`. При явном `prefix` настройка `showFlag` управляет флагами в списке.
- Поддерживаются `appearance`, `size`, `placeholder`, `disabled`, `required`, `error` и `clearable`. Для отправки с формой задайте `name`, при необходимости укажите `form`.
- Подключите `@palmui/select/styles.css`.

## Vanilla JavaScript

```js
import '@palmui/tokens/palm.css'
import '@palmui/styles/index.css'
import '@palmui/select/styles.css'
import { mountCountrySelect } from '@palmui/select'
import { phoneCountries } from '@palmui/forms/phone'

const binding = mountCountrySelect(document.querySelector('#country'), {
  label: 'Страна', name: 'country', modelValue: 'ES',
  countries: phoneCountries('ru'),
  onChange: value => console.log(value),
})
// binding.destroy() при демонтаже
```

Метаданные передаются явно. Для одинакового отображения флагов в разных системах передайте `renderFlag(code, document)`. Без него используются Unicode-флаги.
