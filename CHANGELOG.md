# Decision log — Weather Dashboard (Task 1)

## 2026-12-09 — Архитектурный план и выбор инструмента состояния (`useState` vs `useReducer`)

- **Did:** Спланировано разбиение UI на компоненты (`SearchBar`, `SearchResult`, `WeatherCard`, `SavedLocations`, `ErrorBoundary`), распределены состояния в `App` (`searchInput`, `searchStatus`, `locations`), начат каркас `SearchBar`.
- **Options considered:** `useState` против `useReducer` для коллекции сохранённых локаций и жизненного цикла запросов каждой карточки (критерии: согласованность add / remove / refetch, выражение переходов `idle → loading → success/error`, изолированное юнит-тестирование логики обновлений; чтение: `docs/hooks.md` → Basic Hooks `useState` и Advanced Hooks `useReducer`).
- **Decision & justification:** `useState` для `searchInput` и `searchStatus` (простые данные и простая логика обновления); `useReducer` для `locations` (сложная структура элементов, несколько сценариев изменения — добавление из `WeatherCard`, удаление, точечное обновление карточки — и управление жизненным циклом `idle → loading → success/error`).
- **Concepts explained:** Подъём состояния (lifting state up) к общему родителю `App` для доступа из `SearchResult`/`WeatherCard` и `SavedLocations`; назначение кнопки тестирования в поддереве `ErrorBoundary`; смысл per-item refetch и статуса `'idle'`.
- **TODO:** Определить список экшенов редьюсера для `locations`; реализовать контролируемый ввод и выбор единиц в `SearchBar` (Feature 2); разобрать `useEffect` (Feature 6), `useLocalStorage` (Feature 5), `ErrorBoundary` (Feature 7) и стратегию тестирования (Feature 8).
