# FileUpload, FileDropzone и ImageUpload

`FileUpload` открывает системный диалог из поля. Поле использует общие `size` и `appearance` и показывает имя выбранного файла или число файлов.

`FileDropzone` принимает файлы перетаскиванием и через системный диалог. Под зоной появляются вложения с именем, типом и размером. Во время загрузки фон заполняется слева направо до кнопки удаления. Если удалить файл во время отправки, его запрос прерывается.

`ImageUpload` принимает изображения через плитку «+» и показывает локальные миниатюры. Размер и кнопка удаления выезжают при наведении или фокусе на плитке. На сенсорном экране они видны постоянно. Можно ограничить допустимые изображения через `accept`.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { FileUpload, type FileUploadTransport } from '@palmui/vue-upload'

const files = shallowRef<readonly File[]>([])
const upload: FileUploadTransport = async (file, { signal }) => {
  const body = new FormData()
  body.append('file', file)
  const response = await fetch('/api/uploads', { method: 'POST', body, signal })
  if (!response.ok) throw new Error('Не удалось загрузить файл')
}
</script>

<template>
  <FileUpload v-model="files" label="Документы" accept=".pdf,.txt" multiple
    :max-files="5" :max-file-size="10 * 1024 ** 2" :upload="upload" />
</template>
```

Для перетаскивания выберите `FileDropzone`, для миниатюр используйте `ImageUpload`. Оба компонента по умолчанию принимают несколько файлов и запускают переданную функцию `upload` сразу после добавления.

- `accept` поддерживает расширения, MIME-типы и маски вроде `image/*`. `maxFileSize` задаётся в байтах. При выключенном `multiple` новый допустимый файл заменяет предыдущий. Клиентская проверка дополняет проверку на стороне приложения.
- `v-model` хранит массив файлов. `defaultValue` задаёт начальный массив. Событие `reject` получает отклонённые файлы и причины. Приложение получает результат через `success` и ошибку через `error`.
- Функция `upload(file, { signal, onProgress })` выполняет отправку. Вызов `onProgress` принимает процент от 0 до 100. С `fetch` в примере остаётся индикатор с неизвестным прогрессом. По умолчанию одновременно отправляются два файла. `autoUpload` запускает отправку после добавления.
- `drop-icon` заменяет иконку в области выбора, `file-icon` заменяет иконку вложения в FileUpload и FileDropzone, а `footer` заменяет действие загрузки. Без функции `upload` компонент работает как выбор файлов.

Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css` и `@palmui/upload/file-upload.css`. Примеры доступны в песочнице `#file-upload`, `#file-dropzone` и `#image-upload`.


Общие стили и независимые модели поставляются через `@palmui/upload`; Vue-компоненты — через `@palmui/vue-upload`.

## Vanilla JS

```js
import '@palmui/tokens/palm.css'
import '@palmui/styles/index.css'
import '@palmui/upload/styles.css'
import { mountFileUpload } from '@palmui/upload'

const binding = mountFileUpload(document.querySelector('#upload'), {
  label: 'Документы', multiple: true, accept: '.pdf,.txt', maxFiles: 5,
  async upload(file, { signal }) {
    const body = new FormData()
    body.append('file', file)
    const response = await fetch('/api/uploads', { method: 'POST', body, signal })
    if (!response.ok) throw new Error('Не удалось загрузить файл')
  },
})
// binding.update({ disabled: true })
// binding.destroy() при демонтаже
```

Для зоны перетаскивания используйте `mountFileDropzone`, для сетки миниатюр — `mountImageUpload`. Выбранные файлы и активные загрузки сохраняются при изменении настроек через `update()`. Методы `getSnapshot()`, `subscribe()`, `setFiles()`, `add()`, `uploadAll()`, `cancel()`, `retry()`, `remove()` и `destroy()` делегируют общему ядру. В управляемом режиме изменения предлагаются через `onChange`, а новые значения подтверждаются через `setFiles`. Файлы не отправляются без переданного транспорта; проверка типа и размера на клиенте не заменяет серверную проверку.
