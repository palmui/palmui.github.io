# PasswordInput

Компонент экспортируется из `@palmui/vue-forms`; общие алгоритмы и CSS — из `@palmui/forms`. Подключите `@palmui/tokens/palm.css`, `@palmui/styles/index.css` и `@palmui/forms/styles.css`.

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import { PasswordInput } from '@palmui/vue-forms'
const password = shallowRef('')
const visible = shallowRef(false)
</script>

<template>
  <PasswordInput v-model="password" v-model:visible="visible"
    label="Новый пароль" name="password" autocomplete="new-password"
    :user-inputs="['Palm UI']" show-strength strength-variant="progress" />
</template>
```

Компонент использует общие `Input` и `Field`. Поддерживает `id`, `name`, `form`, `label`, `hint`, `error`, `placeholder`, `required`, `disabled`, `readonly`, `maxlength`, `counter`, все шесть `appearance`, размеры `sm/md/lg`, `variant="standard|underline"` и `underlineOrigin`. Нативные атрибуты и слушатели относятся к input; `class` и `style` — к внешнему контейнеру. Внешний `aria-describedby` объединяется с подсказкой, ошибкой, счётчиком и индикатором. Программные методы: `focus(options?)`, `blur()`, `select()`; exposed `input` — нативный элемент.

`v-model` хранит введённую строку без trim и изменений регистра. `v-model:visible` отдельно управляет показом. По умолчанию пароль скрыт, `showToggle` и `showIcon` включены, autocomplete — `current-password`. Для регистрации передавайте `new-password`. `showPasswordLabel` и `hidePasswordLabel` задают доступные названия кнопки. Показ сохраняет DOM-узел и выделение; клавиатурный фокус остаётся на кнопке при её клавиатурной активации. Readonly позволяет просмотр, disabled блокирует кнопку. Нативный reset восстанавливает исходное значение и скрывает пароль; отменённый reset и отказ родителя принять новое значение сохраняют состояние владельца.

## Индикатор

`showStrength` включён по умолчанию. Оценка запускается при вводе, без ожидания паузы: `strengthDebounce` по умолчанию равен 0. При необходимости можно явно задать задержку 0–5000 мс. Шкала: 0 «Очень слабый», 1 «Слабый», 2 «Средний», 3 «Хороший», 4 «Сильный». Оценку сообщают текст, четыре сегмента и доступный meter. `strengthLabels` переопределяет подписи оценок `0…4` и состояний `idle`, `pending`, `error`. `strengthLabel` задаёт название шкалы.

`strengthVariant="segments"` — стандартные четыре сегмента. Второй режим `strengthVariant="progress"` показывает сплошную полосу с плавным увеличением и уменьшением заполнения. Оба вида используют одну оценку и обновляются во время ввода; переключение сохраняет пароль и текущий расчёт. Скорость анимации задаёт токен `--palm-password-input-strength-duration`, связанный с `motion.duration.normal`. При reduced motion полоса меняется сразу; forced colors и направление RTL поддерживаются.

Встроенный анализатор — [zxcvbn-ts](https://zxcvbn-ts.github.io/zxcvbn/guide/best-practices/) с общим, английским и русским словарями. Движок и словари лениво загружаются в отдельный Web Worker при первой непустой оценке и повторно используются этим полем. Основной поток отвечает только за ввод и отображение. Нечёткий поиск по расстоянию Левенштейна отключён ради скорости; словарные совпадения, последовательности, повторы и l33t-замены обрабатывает основной движок. Значение пароля остаётся в браузере. Для ограничения времени расчёта движок рассматривает первые 100 символов, а `userInputs` — до 100 слов по 100 символов. Это ограничение оценки; длину модели определяет только явно переданный `maxlength`.

Своя функция задаётся через `strengthEstimator`:

```ts
type PasswordStrengthEstimator = (
  value: string,
  context: { signal: AbortSignal; userInputs: readonly string[] },
) => 0 | 1 | 2 | 3 | 4 | Promise<0 | 1 | 2 | 3 | 4>
```

Worker выполняет одну задачу за раз; из ожидающих сохраняет только последнюю. При непрерывном вводе завершённые расчёты обновляют заполнение, пока готовится оценка нового значения. Между ними шкала и подпись сохраняются. В состоянии `pending` доступный meter имеет `aria-busy="true"`, а `score` содержит последнюю завершённую оценку; только `ready` относится к точному текущему значению. Очистка поля и смена параметров оценки сбрасывают результат и исключают ответы предыдущей сессии. Выключение индикатора и удаление поля завершают Worker.

Запросы пользовательского `strengthEstimator` получают отменённый сигнал при новом вводе; поздние ответы игнорируются. Исключение или недопустимый результат переводит индикатор в «Оценка недоступна» и убирает прежний результат. Событие `strength-change` передаёт только `{ status, score }`: `status` — `idle/pending/ready/error`, `score` — `0…4 | null`. Оценка информирует пользователя; правила валидности и серверная проверка остаются у приложения. Пользовательский estimator исполняется в контексте приложения; при необходимости он может использовать свой Worker.

## Слоты

`leading` заменяет стандартную иконку замка. `trailing` добавляет содержимое перед кнопкой показа. Оба получают `value`, `disabled`, `readonly`, `invalid`, `focus(options?)`, `visible`, `toggleVisibility()`. Декоративным иконкам задавайте `aria-hidden`; действиям — доступное название и `type="button"`.

`strength` меняет текстовую часть индикатора и получает `{ state, label }`. Полоса или сегменты и meter сохраняют общую геометрию и семантику. Цвета, высота и длительность анимации шкалы задаются компонентными алиасами `--palm-password-input-strength-*` в канонических токенах.

Подключайте `palm.css`, `components.css`, `forms.css` и `password-input.css`; для underline также нужен `field-effects.css`. SSR отдаёт исходное поле без запуска оценщика, клиентская оценка начинается после mount. В песочнице пароль принадлежит локальному примеру и исключён из URL, панели свойств и сгенерированного кода.

## Vanilla

`mountPasswordField(host, options)` from `@palmui/forms` composes the shared editor, Field, adornments, character counter and strength assessment. The same strength presentation is used by Vue. `update`, `setVisible`, `focus` and `destroy` preserve editor identity and release the pending assessment. Password text is never included in the gallery's URL or generated source. The low-level `mountPasswordInput` remains available for binding existing markup.
