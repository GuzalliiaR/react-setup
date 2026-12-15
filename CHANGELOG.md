# Decision log — Weather Dashboard (Task 1)

## 2026-12-09 — Архитектурный план и выбор инструмента состояния (`useState` vs `useReducer`)

- **Did:** Спланировано разбиение UI на компоненты (`SearchBar`, `SearchResult`, `WeatherCard`, `SavedLocations`, `ErrorBoundary`), распределены состояния в `App` (`searchInput`, `searchStatus`, `locations`), начат каркас `SearchBar`.
- **Options considered:** `useState` против `useReducer` для коллекции сохранённых локаций и жизненного цикла запросов каждой карточки (критерии: согласованность add / remove / refetch, выражение переходов `idle → loading → success/error`, изолированное юнит-тестирование логики обновлений; чтение: `docs/hooks.md` → Basic Hooks `useState` и Advanced Hooks `useReducer`).
- **Decision & justification:** `useState` для `searchInput` и `searchStatus` (простые данные и простая логика обновления); `useReducer` для `locations` (сложная структура элементов, несколько сценариев изменения — добавление из `WeatherCard`, удаление, точечное обновление карточки — и управление жизненным циклом `idle → loading → success/error`).
- **Concepts explained:** Подъём состояния (lifting state up) к общему родителю `App` для доступа из `SearchResult`/`WeatherCard` и `SavedLocations`; назначение кнопки тестирования в поддереве `ErrorBoundary`; смысл per-item refetch и статуса `'idle'`.
- **TODO:** Определить список экшенов редьюсера для `locations`; реализовать контролируемый ввод и выбор единиц в `SearchBar` (Feature 2); разобрать `useEffect` (Feature 6), `useLocalStorage` (Feature 5), `ErrorBoundary` (Feature 7) и стратегию тестирования (Feature 8).

## 2026-12-09 — Реализация контролируемого `SearchBar` и базовых типов (Feature 2)

- **Did:** Создан модуль типов `src/types/weather.ts` (`Units`, `Status`, `SearchInput`, `SavedLocation`); реализован контролируемый компонент `SearchBar` (`query`, `unit`, валидация пустого ввода после `trim()`, типизация выбора единиц без приведения `as`); подключён к `App`. Проверки `pnpm lint`, `pnpm format` и `pnpm build` пройдены без ошибок.
- **Options considered:** Неконтролируемая форма (`FormData`) против контролируемых полей (`useState`), а также хранение черновика ввода локально в `SearchBar` против подъёма каждого нажатия клавиши в `App` (чтение: `docs/hooks.md` → Basic Hooks `useState`).
- **Decision & justification:** Контролируемый ввод в `SearchBar` через локальные `useState` (`query`, `unit`) с передачей подтверждённого запроса в `App` по `onSubmit` — соответствует требованию контролируемого поля из `TASK.md` и разделяет черновик ввода и отправленный поисковый запрос.
- **Concepts explained:** Разница между черновиком формы в дочернем компоненте и подтверждённым состоянием поиска в родителе; устранение `as` через сужение типа (type guard).
- **Skills used:** /review
- **TODO:** Удалить временный `console.log(searchInput)` в `App.tsx` при подключении запроса; опционально рендерить ошибку валидации в `SearchBar` по условию с `role="alert"`; разобрать точку выбора по `useEffect` и загрузке данных (Feature 3 и Feature 6).

## 2026-12-10 — Выбор стратегии очистки `useEffect` (`AbortController`) для загрузки данных (Feature 3, Feature 6)

- **Did:** Подготовлен каркас `SearchResult` и заглушка `WeatherCard`, добавлено состояние `searchStatus` в `App.tsx`; принято решение по стратегии cleanup в `useEffect`.
- **Options considered:** Вариант A — флаг отмены в замыкании (`ignore`), Вариант B — `AbortController`, Вариант C — комбинация `AbortController` и флага (критерии: поведение в `StrictMode`, защита от гонки запросов, исключение обновлений после размонтирования и ложных ошибок, тестируемость; чтение: `docs/hooks.md` → Basic Hooks `useEffect`).
- **Decision & justification:** Вариант B (`AbortController`) — позволяет физически прерывать ненужные и устаревшие HTTP-запросы при `StrictMode` и гонке запросов, уменьшая нагрузку на сеть; `AbortError` обрабатывается в `catch`, и подход соответствует реальной практике (аналогично работе под капотом библиотек запросов).
- **Concepts explained:** Проектирование API-модуля и разделение статуса загрузки, данных погоды и сообщения об ошибке в состоянии поиска.
- **TODO:** Реализовать API-модуль (например, `src/api/weather.ts`), подключить `useEffect` с `AbortController` в `App.tsx`, передать данные и ошибку в `SearchResult` и `WeatherCard`, убрать `console.log(searchInput)`.

## 2026-12-11 — Реализация API-слоя, загрузки через `useEffect` и `WeatherCard` (Feature 3, часть Feature 6)

- **Did:** Реализован модуль `src/api/fetchWeather.ts` (Geocoding + Forecast Open-Meteo с `AbortSignal`, типы в `src/types/api.ts`), подключён `useEffect` с `AbortController` в `App.tsx`, реализованы `SearchResult` (индикатор загрузки, ошибка с `role="alert"`, отображение результата) и `WeatherCard` (с `src/utils/weatherCode.ts`), убрано нарушение инкапсуляции через единый колбэк `onClear` в `App.tsx`. Пройдены `pnpm lint`, `pnpm format`, `pnpm build`.
- **Options considered:** Отмена и игнорирование ответов только через `AbortError` против `controller.signal.aborted`; передача сеттеров состояния в `SearchBar` против единого колбэка `onClear` в `App` (чтение: `docs/hooks.md` → `useEffect`).
- **Decision & justification:** Инкапсулирован сброс поиска в `onClear` внутри `App` (со сбросом `searchInput.query`, чтобы гарантированно отменять активный `useEffect`); по формату `SavedLocation` выбран вариант хранить в `tempC` температуру в единицах исходного запроса, а единицы измерения указывать в `units` без пересчёта.
- **Concepts explained:** Инкапсуляция состояния поиска в родителе, связь `onClear` с отменой активного эффекта, назначение поля `fetchedAt` в модели `SavedLocation`, корректная семантика `<td>` в таблицах.
- **Skills used:** /review
- **TODO:** Спроектировать экшены редьюсера для `SavedLocation` и схему refetch через `useEffect` (Feature 4 и Feature 6); разобрать точку выбора по кастомному хуку `useLocalStorage` (Feature 5).

## 2026-12-11 — Выбор архитектуры CSS-стилей (CSS Modules + глобальные базовые стили)

- **Did:** Определена структура стилизации приложения: создан глобальный [`src/index.css`](src/index.css) со сбросом и CSS-переменными, подключённый в [`src/main.tsx`](src/main.tsx); локальные `*.module.css` будут размещаться в папках компонентов.
- **Options considered:** Общие централизованные `.css`-файлы, обычные `.css` в папке каждого компонента (`ComponentName.css`) и CSS Modules (`ComponentName.module.css`) с общим глобальным `.css` (критерии: защита от пересечения имён классов, переиспользование общих токенов, удобство поддержки и тестирование поведения в RTL; чтение: `docs/TASK.md`, `docs/README.md`, документация Vite по CSS и CSS Modules).
- **Decision & justification:** CSS Modules (`Name.module.css` в папке каждого компонента) + один общий глобальный CSS для сброса и переменных — потому что нужна автоматическая изоляция стилей без ручных префиксов.
- **Concepts explained:** Разница между глобальной областью видимости обычного `.css` и локальной генерацией уникальных имён классов в `.module.css`, частые ошибки (теги и kebab-case в CSS Modules).
- **Skills used:** /options, /explain, /log-decision
- **TODO:** Добавить `*.module.css` для `App`, `SearchBar`, `SearchResult` и `WeatherCard`; вернуться к задаче по экшенам редьюсера `SavedLocation` и `useLocalStorage`.

## 2026-12-13 — Реализация списка сохранённых локаций, редьюсера и per-item refetch (Feature 4, Feature 6)

- **Did:** Реализован чистый редьюсер `src/reducers/locationsReducer.ts` (`add_location`, `remove_location`, `refetch_loading`, `refetch_success`, `refetch_error`), добавлена функция `refetchWeather` в `src/api/fetchWeather.ts`, созданы компоненты `SavedLocations` и `SavedLocationItem`, логика обновления карточки вынесена в кастомный хук `src/hooks/useLocationRefetch.ts`, логика поиска в `App.tsx` вынесена в `src/hooks/useWeatherSearch.ts`. Проверки `pnpm lint`, `pnpm format` и `pnpm build` пройдены с 0 ошибок и 0 предупреждений.
- **Options considered:** Размещение `useEffect` для refetch в общем контейнере (`App` / `SavedLocations`) против изоляции эффекта внутри каждой карточки `SavedLocationItem` с отдельным `AbortController`; обработка дубликатов по `id` против пары `id` + `units` (чтение: `docs/hooks.md` → `useReducer`, `useEffect`).
- **Decision & justification:** Изолированный `useEffect` (в хуке `useLocationRefetch`) для каждой карточки `SavedLocationItem` и `refetchWeather` поверх `fetchForecast` — повторный клик отменяет только предыдущий запрос этой же карточки, а разные карточки обновляются параллельно; дубликаты проверяются по паре `id` и `units`.
- **Concepts explained:** Контракт редьюсера `(state, action) => newState` и иммутабельность; правило `react/exhaustive-deps` в `useEffect`; булева логика фильтрации по двум полям.
- **Skills used:** /explain, /review
- **TODO:** Выбрать границу кастомного хука `useLocalStorage` (Feature 5) и реализовать сохранение/восстановление списка локаций; затем перейти к `ErrorBoundary` (Feature 7) и тестированию (Feature 8).

## 2026-12-14 — Выбор границы кастомного хука `useLocalStorage` (Feature 5)

- **Did:** Принято решение по архитектуре персистентности списка сохранённых локаций в `localStorage`.
- **Options considered:** Вариант A — универсальный хук `useLocalStorage<T>(key, initialValue)` с интерфейсом `useState` (требует синхронизации с `useReducer` в `App`); Вариант B — специализированный хук поверх `useReducer` с ленивой инициализацией и синхронизацией `localStorage` (критерии: переиспользование, обработка ошибок `localStorage`, тестируемость в изоляции, единый источник правды без перезаписи при старте; чтение: `docs/hooks.md` → Custom Hooks).
- **Decision & justification:** Вариант B — специализированный хук поверх `useReducer`, так как в приложении не требуется переиспользование этого хука для других типов состояний, а такой подход даёт единый источник правды через ленивую инициализацию (`init`) без дублирования состояния и лишней связки в `App`.
- **Concepts explained:** Разница между `useState`-подобным хуком и хуком-обёрткой над `useReducer` (ленивый третий аргумент `init` в `useReducer` и единый источник правды).
- **TODO:** Реализовать кастомный хук `useLocalStorage` поверх `useReducer` (с безопасным `JSON.parse`/`JSON.stringify`, сбросом зависшего `'loading'` при чтении и обработкой ошибок), подключить его в `App.tsx`; затем разобрать дизайн `ErrorBoundary` (Feature 7) и стратегию тестирования (Feature 8).

## 2026-12-14 — Реализация `useLocalStorage` и завершение персистентности (Feature 5)

- **Did:** Реализован кастомный хук `src/hooks/useLocalStorage.ts` поверх `useReducer` (ленивая инициализация `init`, проверка `Array.isArray`, обработка ошибок `localStorage` в `try/catch`, сохранение в `useEffect`) и подключён в `src/App.tsx`. Проверки `pnpm lint`, `pnpm format` и `pnpm build` пройдены с 0 ошибок и 0 предупреждений.
- **Options considered:** Поведение при восстановлении карточки со статусом `'loading'` из `localStorage`: сброс `'loading'` в `'idle'` при инициализации против сохранения `'loading'` с автоматическим повторным запросом через `useLocationRefetch` (чтение: `docs/hooks.md` → Custom Hooks, `useReducer`).
- **Decision & justification:** Оставить восстановление сохранённого статуса `'loading'` с автоперезапуском через `useLocationRefetch` — удобно как «докачка» прерванного обновления после перезагрузки страницы; защита от битых данных и не-массивов реализована через `Array.isArray` в `init`.
- **Concepts explained:** Разница между утверждением типа `as T` и рантайм-проверкой `Array.isArray`, поведение `'loading'` при перезагрузке, включение `key` в зависимости `useEffect` по `react/exhaustive-deps`.
- **Skills used:** /review
- **TODO:** Разобрать точку выбора по дизайну `ErrorBoundary` (Feature 7: расположение границы, fallback UI, восстановление, логирование и тестовая кнопка); затем определить стратегию тестирования (Feature 8).

## 2026-12-14 — Выбор дизайна `ErrorBoundary` (Feature 7)

- **Did:** Разобрана механика работы `ErrorBoundary` (`getDerivedStateFromError` и `componentDidCatch`) и принято решение по его архитектуре.
- **Options considered:** Размещение границы вокруг всего `App` против оборачивания отдельных секций интерфейса; состав fallback UI и способ восстановления; размещение тестовой кнопки и логирование (критерии: доступность интерфейса при сбое, восстановление без перезагрузки вкладки, перехват ошибок рендеринга и логирование; чтение: `docs/README.md` → React — Error Boundary).
- **Decision & justification:** Обернуть всё `App` в `ErrorBoundary` для защиты всего интерфейса от пустого экрана; в fallback показывать понятное сообщение и кнопку «Try again» для сброса ошибки; тестовую кнопку разместить внизу `App` перед `</main>` (меняет состояние для выброса ошибки при рендере); в `componentDidCatch` логировать `error` и `errorInfo.componentStack` через `console.error`.
- **Concepts explained:** Разделение ответственности `getDerivedStateFromError` (обновление состояния для fallback) и `componentDidCatch` (логирование/отчёты); почему `ErrorBoundary` ловит только ошибки рендеринга дочернего дерева, а не прямые `throw` в `onClick`.
- **Skills used:** /explain
- **TODO:** Реализовать классовый компонент `ErrorBoundary`, обернуть им `App`, добавить тестовый триггер ошибки рендеринга и проверить восстановление; затем разобрать стратегию тестирования (Feature 8).

## 2026-12-14 — Реализация `ErrorBoundary` и тестового триггера ошибки (Feature 7)

- **Did:** Реализован классовый компонент `src/components/ErrorBoundary/ErrorBoundary.tsx` (с `getDerivedStateFromError`, `componentDidCatch`, fallback UI с `role="alert"` и кнопкой восстановления `Try again`), добавлен тестовый триггер `src/components/Button/ErrorTrigger.tsx` в `src/App.tsx`, приложение `App` обёрнуто в `ErrorBoundary` в `src/main.tsx`. Проверки `pnpm lint`, `pnpm format` и `pnpm build` пройдены с 0 ошибок и 0 предупреждений.
- **Options considered:** Все решения по дизайну границы, fallback UI, восстановлению и триггеру приняты на предыдущем шаге (`docs/README.md` → React — Error Boundary).
- **Decision & justification:** Подтверждена реализация выбранной архитектуры (обёртка вокруг `App`, сброс ошибки по `Try again`, выброс ошибки при рендере через локальное состояние в `ErrorTrigger`).
- **Concepts explained:** Проверка покрытия `ErrorBoundary` отдельно от `src/main.tsx` (исключённого из coverage в `vite.config.ts`).
- **TODO:** Определить стратегию тестирования (Feature 8: какие поведения тестировать, как мокать сеть — Vitest mocks или MSW, проверка покрытия `statements >= 80%`) и написать юнит-тесты.

## 2026-12-14 — Выбор стратегии тестирования (Feature 8)

- **Did:** Определена стратегия юнит- и интеграционного тестирования приложения на Vitest + React Testing Library.
- **Options considered:** Граница между пользовательским поведением и деталями реализации; способ мокирования сети: Вариант A — Vitest mocks (`vi.spyOn` / `vi.mock`) против Вариант B — MSW (Mock Service Worker) (критерии: тестируемость слоя `fetch`, простота имитации ошибок/задержек/`AbortSignal`, минимальность настройки в стартере; чтение: `docs/README.md` → Vitest, React Testing Library).
- **Decision & justification:** Вариант A — Vitest mocks, так как это не требует установки сторонних библиотек (`msw`) в стартер и позволяет максимально просто имитировать ошибки сети, задержки загрузки и отмену через `AbortSignal`; тестировать поведение (`locationsReducer`, `useLocalStorage`, `fetchWeather`, компоненты и интеграцию `SearchBar`, `WeatherCard`, `SavedLocations`, `App`, `ErrorBoundary`, `ErrorTrigger`) без проверки деталей реализации (классы CSS-модулей, внутренние переменные состояния, вызовы `useState`, обёрточные теги).
- **Concepts explained:** Разделение пользовательского поведения (доступные роли, видимые состояния загрузки/ошибки, переходы редьюсера) и деталей реализации.
- **TODO:** Написать тесты (заменив стартовый дымовой тест в `src/App.test.tsx` и добавив тесты для редьюсера, хуков, API и компонентов), проверить покрытие через `pnpm coverage` (`statements >= 80%`, `branches/functions/lines >= 50%`) и прогнать `pnpm lint`, `pnpm format`, `pnpm build`.

## 2026-12-15 — Реализация юнит- и интеграционных тестов (Feature 8)

- **Did:** Написаны 32 теста в 6 файлах: `src/reducers/locationsReducer.test.ts` (7), `src/api/fetchWeather.test.ts` (8), `src/hooks/useLocalStorage.test.ts` (6), `src/components/SearchBar/SearchBar.test.tsx` (3), `src/components/ErrorBoundary/ErrorBoundary.test.tsx` (3) и `src/App.test.tsx` (5). Запущен `pnpm coverage`: все 32 теста проходят, покрытие — `92.04%` statements, `81.39%` branches, `96.22%` functions, `95.06%` lines (порог `>= 80%` выполнен).
- **Options considered:** Стратегия тестирования (Vitest mocks, проверка пользовательского поведения) выбрана на предыдущем шаге; для `ErrorBoundary` + `ErrorTrigger` и `SearchBar` + `SelectUnits` тесты вынесены в отдельные файлы рядом с компонентами.
- **Decision & justification:** Реализована выбранная стратегия тестирования с фокусом на пользовательском поведении (`getByRole`, `getByLabelText`, `findBy*`, `userEvent`); устранение предупреждений `oxlint` (`max-lines-per-function` в тестовых `describe`-блоках) отложено на этап рефакторинга.
- **Concepts explained:** Работа с React Testing Library (`render`, `screen`, `userEvent.setup()`, синхронные `getBy*` против асинхронных `findBy*`, приоритет `getByRole`/`getByLabelText`), чтение отчёта `pnpm coverage`.
- **Skills used:** /review, /explain, /test-ideas
- **TODO:** При желании на этапе рефакторинга разбить крупные `describe`-блоки в тестах для устранения предупреждений `oxlint` (`max-lines-per-function`) и выполнить финальную проверку `pnpm lint`, `pnpm format`, `pnpm build`.
