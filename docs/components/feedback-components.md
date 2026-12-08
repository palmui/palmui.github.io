# Загрузка, онбординг и уведомления

`Progress` и `Spinner` экспортируются из независимого `@palmui/vue-primitives`; подключите `@palmui/tokens/palm.css` и `@palmui/styles/progress.css`. Остальные Vue-компоненты этого раздела экспортируются из `@palmui/vue-feedback` и используют `@palmui/feedback/feedback-components.css`.

| Компонент | Основной API |
| --- | --- |
| `Progress` | `value` и `max` задают прогресс, `null` включает неопределённое состояние. `variant` принимает `bar`, `segmented` или `ring`. Для полосы доступен `buffer`, для сегментов — `segments`. |
| `RouteProgress` | `v-model:active` связывается с состоянием перехода или запроса. Можно передать точный `value` или использовать автоматическую оценку. `delay` задерживает появление, `finishDelay` оставляет полосу после завершения. У экземпляра есть методы `start()` и `finish()`. |
| `Spinner` | `variant` принимает `ring`, `sweeping-arc`, `dots`, `bars`, `pulse`, `orbit` или `spokes`. Настраиваются `label`, `size`, `tone`, `speed`, `delay` и `active`. |
| `Tour` | `steps` принимает `id`, `title`, необязательные `description` и `target`. `v-model` открывает тур, `v-model:step` управляет шагом. `progress` принимает `fraction`, `dots`, `bar` или `none`. События `finish` и `skip` позволяют сохранить итог. |
| `SetupChecklist` | `items` задаёт задачи, `v-model` — массив завершённых ID. `optional` исключает задачу из общего прогресса, `done` отмечает выполненную задачу из данных приложения. Доступны `card`, `inline` и `floating`. |
| `CookieConsent` | `categories` задаёт категории. `v-model` хранит список выбранных ID или `null`, пока выбор не сделан. `v-model:settings` открывает настройки. `storageKey` включает localStorage, `version` позволяет запросить выбор снова. |
| `NotificationBell` | `count` получает число непрочитанных. `max` ограничивает число на бейдже, `tone` задаёт его цвет. Рост `count` запускает анимацию при включённом `animate`. Событие `click` можно связать со списком уведомлений. |

`RouteProgress` подключается к навигации на стороне приложения. Например, привяжите `active` к состоянию загрузки вашего роутера. `position="inline"` размещает полосу в контейнере, по умолчанию она закреплена вверху окна.

Тур возвращает фокус после закрытия. Если целевой элемент отсутствует, карточка шага остаётся по центру на широком экране и внизу на узком. По умолчанию цель видна через подсветку и защищена модальным слоем.

`SetupChecklist` раскрывает первый незавершённый пункт с подробностями. Заголовок открывает подробности, а круглая кнопка отмечает выполнение. У каждого пункта можно указать `icon`, `description`, `action` и `secondaryAction`. Действия передают пункт в `action` и `secondary-action`. Пропсы `description` и `formatProgress(done, total)` настраивают подзаголовок и подпись общего прогресса.

В `CookieConsent` обязательные категории всегда включены. Подписка на `v-model` или `decide` позволяет приложению применять выбор при подключении аналитики и других сторонних сервисов.


Общие стили и независимые модели поставляются через `@palmui/feedback`; Vue-компоненты — через `@palmui/vue-feedback`.

### Vanilla JavaScript

`mountRouteProgress`, `mountNotificationBell` и `mountCommentSubscriptionButton` экспортируются из `@palmui/feedback`. Они используют те же модели и CSS, что и Vue-компоненты. Передайте DOM-контейнер и параметры; обновляйте их через `update(partialOptions)` и освобождайте ресурсы через `destroy()`. Для прогресса доступны `start()` и `finish()`, для уведомлений — `onClick`, для подписки — `onChange`. Эти три компонента можно переключать между Vue и Vanilla в песочнице.
