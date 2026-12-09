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
