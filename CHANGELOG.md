# Decision log — Character Catalog (Task 2)

## 2026-12-18 — Выбор роутера

- **Did:** Выбран роутер для приложения (до начала реализации).
- **Options considered:** React Router vs TanStack Router. Критерии: API (`Outlet`, `params`, `searchParams`), модель загрузки данных, порог входа и сочетаемость со стеком (`docs/router.md`, `docs/TASK.md`).
- **Decision & justification:** React Router — полностью покрывает требования задачи (`Outlet`, `useParams`, `useSearchParams`), имеет доступную документацию, соответствует предыдущему опыту и не требует лишних затрат времени на строгую типизацию, как в TanStack Router.
- **Concepts explained:** —
- **TODO:** Определить режим React Router (Data vs Declarative), схему URL и стратегию тестирования.

## 2026-12-18 — Режим React Router (Data vs Declarative)

- **Did:** Выбран режим работы React Router.
- **Options considered:** Data mode (loaders/actions) vs Declarative mode (загрузка внутри компонентов). Критерии: размер приложения, место обработки загрузки/ошибок, удобство тестирования (`docs/router.md` — _Getting Started_ и ссылки на data-router).
- **Decision & justification:** Data mode — несмотря на более высокий порог понимания, этот подход позволяет писать более чистый код без ручного управления загрузкой в `useEffect` и шире применяется в современной разработке.
- **Concepts explained:** —
- **TODO:** Определить схему URL (источник правды), а затем стратегию unit- и E2E-тестирования.

## 2026-12-18 — Схема URL (источник правды)

- **Did:** Выбрана схема URL для пагинации, поиска и детального просмотра.
- **Options considered:** Query-параметры (`?page=2&search=rick`) + вложенный path-параметр (`/character/:id`) vs path-параметры (`/:page/:id`). Критерии: удобство шаринга и закладок, поведение Назад/Вперёд, соответствие видимого состояния URL (`docs/router.md` — _Basic Routing_, _Hooks_).
- **Decision & justification:** Вариант 1 (`?page=2&search=rick` и вложенный маршрут `/character/:id`) — `params` для идентификации ресурса (`useParams`), а `searchParams` для состояния просмотра (`useSearchParams`); состояние легко восстанавливается из ссылки и логика поддержки остаётся чёткой.
- **Concepts explained:** Разделение `params` (идентификация ресурса) и `searchParams` (состояние просмотра: пагинация, фильтрация).
- **TODO:** Спланировать структуру маршрутов, компонентов и состояния; определить стратегию unit- и E2E-тестирования.

## 2026-12-18 — План архитектуры маршрутов и компонентов

- **Did:** Согласован план дерева маршрутов, компонентов, обработки `?page=1` по умолчанию и индикаторов загрузки/ошибок.
- **Options considered:** Помещение `ItemsList` в `index` vs внутри `CatalogLayout` (с `<EmptyDetail />` в `index: true`); установка `?page=1` через `useEffect` + `setSearchParams` vs `redirect` в `loader`.
- **Decision & justification:** `CatalogLayout` вынесен в layout-маршрут без `path` и всегда рендерит поиск, `ItemsList`, пагинацию и `<Outlet />`, а в `index: true` передаётся `<EmptyDetail />`, чтобы список оставался рядом с деталями при открытии `character/:id`. Параметр `?page=1` по умолчанию обеспечивается через `redirect` в `loader` каталога во избежание лишнего повторного запроса.
- **Concepts explained:** Отличие layout-маршрута без `path` от индексного маршрута (`index: true` не может иметь `children`); разница между `useEffect`+`setSearchParams` и `redirect` в `loader`; использование `navigation.location.pathname` для различения загрузки деталей и списка.
- **TODO:** Установить `react-router`, собрать каркас маршрутизатора (`RootLayout`, `About`, `NotFound`), затем по шагам реализовать каталог, пагинацию/поиск, детали и тесты (unit + E2E после обсуждения стратегии тестирования).

## 2026-12-19 — Шаг 1: Статический каркас роутера и ревью

- **Did:** Реализованы [`RootLayout`](src/layouts/RootLayout.tsx), [`About`](src/pages/About/About.tsx), [`NotFound`](src/pages/NotFound/NotFound.tsx), базовый сброс стилей [`index.css`](src/index.css) и экспортируемая конфигурация `routes` в [`App.tsx`](src/App.tsx); пройдены проверки `pnpm format`, `pnpm lint`, `pnpm build` и `pnpm test`.
- **Options considered:** `NavLink` с `end` vs без `end` для корневого пути при наличии вложенного `/character/:id`.
- **Decision & justification:** Активность ссылки «List of Characters» в [`RootLayout`](src/layouts/RootLayout.tsx:5) вычисляется явно через `useLocation()` (`isCatalogActive`), чтобы она подсвечивалась и на `/`, и на `/character/:id`, но не на `/about`.
- **Concepts explained:** Иерархия заголовков (`h1` в шапке и `h2`/`h3` на страницах), экспорт `routes` для переиспользования в `createMemoryRouter` при тестировании.
- **Skills used:** /review
- **TODO:** Шаг 2 — типы и API-клиент для Rick & Morty API, `itemsLoader` (с редиректом на `?page=1`), список персонажей и пагинация в `CatalogLayout`.

## 2026-12-19 — Шаг 2 (часть 1): Типы, API-клиент и `itemsLoader`

- **Did:** Добавлены типы в [`character.ts`](src/types/character.ts), функция `getCharacters` в [`characters.ts`](src/api/characters.ts), `itemsLoader` и черновой рендер списка в [`CatalogLayout.tsx`](src/layouts/CatalogLayout.tsx), подключён layout-маршрут с `loader` в [`App.tsx`](src/App.tsx); затем исправлены чтение query-параметра `search`, валидация `page` (`Number.isInteger` и `> 0`), нормализация 404 от API как пустого результата и асинхронный smoke-тест в [`App.test.tsx`](src/App.test.tsx).
- **Options considered:** Описание всех полей `Character` из API vs только используемых в UI полей.
- **Decision & justification:** В [`character.ts`](src/types/character.ts) описаны поля `Character`, необходимые для отображения списка и карточки деталей (структурная типизация TypeScript безопасно игнорирует лишние поля ответа).
- **Concepts explained:** Работа `loader` в Data mode (`LoaderFunctionArgs`, `request.url`, `request.signal`, `params`, `redirect`, `useLoaderData`), причина асинхронного рендера Data Router при наличии `loader` (`HydrateFallback`).
- **Skills used:** /explain, /debug-coach
- **TODO:** Доделать третью часть Шага 2 — компоненты `ItemsList`, `Pagination` и `<Outlet />` в `CatalogLayout`, затем перейти к поиску, деталям, `errorElement` и тестам.

## 2026-12-20 — Шаг 2 (часть 2): `ItemsList`, `Pagination` и `<Outlet />`

- **Did:** Реализованы [`ItemsList`](src/pages/Catalog/ItemsList.tsx) и [`Pagination`](src/pages/Catalog/Pagination.tsx), подключены вместе с `<Outlet />` в [`CatalogLayout`](src/layouts/CatalogLayout.tsx); после ревью пустое состояние перенесено внутрь `ItemsList`/`Pagination` без сокрытия `<Outlet />`, устранена мутация `URLSearchParams` в `Pagination`, добавлены семантические теги `<nav aria-label="Pagination">`, `<section>` и `<aside>`. Все проверки (`format`, `lint`, `build`, `test`) пройдены.
- **Options considered:** Раннее прерывание рендера в `CatalogLayout` при пустом списке vs перенос пустого состояния внутрь `ItemsList` и `Pagination`; мутация `prevParams` в `setSearchParams` vs создание копии `new URLSearchParams(prevParams)`.
- **Decision & justification:** Пустое состояние обрабатывается локально в [`ItemsList`](src/pages/Catalog/ItemsList.tsx:6) и [`Pagination`](src/pages/Catalog/Pagination.tsx:10), чтобы `<Outlet />` и будущий поиск оставались доступны при пустой выдаче; в `Pagination` создаётся новая копия `URLSearchParams` и используется фолбэк страницы `|| 1`.
- **Concepts explained:** Безопасное обновление `URLSearchParams` без мутации, сохранение `<Outlet />` при пустом состоянии списка.
- **Skills used:** /review
- **TODO:** Шаг 3 — компонент поиска `SearchInput` (синхронизация с `?search=` и сброс `page` на `1`); Шаг 4 — детальный просмотр `ItemDetail`, ссылки в `ItemsList`, `errorElement` и индикаторы загрузки; затем развилки по unit- и E2E-тестам.

## 2026-12-20 — Шаг 3: Поиск (`SearchInput`)

- **Did:** Реализован [`SearchInput`](src/pages/Catalog/SearchInput.tsx) с формой `onSubmit`, синхронизацией ввода с URL-параметром `search`, удалением пустого `search` и сбросом `page=1`; компонент подключён в [`CatalogLayout`](src/layouts/CatalogLayout.tsx:30). Добавлен `aria-label` для поля ввода.
- **Options considered:** Запуск поиска по `onSubmit` vs по `onChange` с debounce; синхронизация поля ввода с URL через `useEffect` (запрещено правилом линтера `react/set-state-in-effect`) vs корректировка состояния при рендере (`prevUrlSearch !== urlSearch`) / сброс через `key`.
- **Decision & justification:** Выбран поиск по `onSubmit` (чтобы не делать лишних запросов на каждую букву) и паттерн корректировки состояния во время рендера (`urlSearch !== prevUrlSearch`) без `useEffect`, чтобы поле всегда соответствовало URL при переходах «Назад»/сбросе и проходило проверку `oxlint`.
- **Concepts explained:** Синхронизация производного состояния ввода с внешним URL без `useEffect` (избежание каскадных рендеров и правила `react/set-state-in-effect`).
- **Skills used:** /review
- **TODO:** Отформатировать [`SearchInput.tsx`](src/pages/Catalog/SearchInput.tsx) (`pnpm format:fix`); Шаг 4 — детальный просмотр (`getCharacterById`, `detailLoader`, ссылки в `ItemsList`, `ItemDetail`, `EmptyDetail`, индикатор загрузки деталей, `errorElement`); затем развилки по стратегии unit- и E2E-тестирования.

## 2026-12-21 — Шаг 4: Детальный просмотр, индикаторы загрузки и обработка ошибок

- **Did:**
  - В [`characters.ts`](src/api/characters.ts) добавлена функция `getCharacterById` (при `404` бросает `Response`).
  - В [`ItemDetail.tsx`](src/pages/Catalog/ItemDetail.tsx) добавлен `detailLoader` (с валидацией `id`), карточка персонажа и кнопка закрытия через `useNavigate` + `useLocation().search`.
  - В [`ItemsList.tsx`](src/pages/Catalog/ItemsList.tsx) и [`itemsList.module.css`](src/pages/Catalog/itemsList.module.css) добавлены ссылки `Link` на `/character/:id` с сохранением query-параметров и подсветкой активного элемента через `useParams()`.
  - В [`CatalogLayout.tsx`](src/layouts/CatalogLayout.tsx) разделены индикаторы загрузки списка (`isListLoading`) и панели деталей (`isDetailLoading`) через сравнение `navigation.location` с `useLocation()`.
  - Создан [`RouteError.tsx`](src/components/RouteError.tsx) (`useRouteError`, `isRouteErrorResponse`) и подключён как `ErrorBoundary` в [`App.tsx`](src/App.tsx) для корневого маршрута и `character/:id`.
  - Пройдены проверки `pnpm format`, `pnpm lint`, `pnpm build`, `pnpm test`.
- **Options considered:** Отслеживание загрузки только по `navigation.location.pathname` vs сравнение `navigation.location` с текущим `useLocation()`; размещение `ErrorBoundary` только на корневом маршруте vs также на дочернем `character/:id`.
- **Decision & justification:** Сравнение `navigation.location` с `useLocation()` разделяет перезагрузку списка при смене `search` от открытия/смены `/character/:id`; `ErrorBoundary: RouteError` подключён и на `character/:id`, чтобы ошибка одного персонажа отображалась в `<aside>`, не скрывая список, и на `RootLayout` для общих ошибок.
- **Concepts explained:** Обработка ошибок маршрутизации (`ErrorBoundary`, `useRouteError`, `isRouteErrorResponse`), различение `Response` и `Error`.
- **Skills used:** /review, /explain
- **TODO:** Определить стратегию unit-тестирования (Vitest/RTL + мок сети) и область/структуру E2E-тестов (Playwright), затем написать тесты и довести стили/финальную полировку.

## 2026-12-21 — Стратегия unit/RTL-тестирования и мокирования сети

- **Did:** Определены границы unit/интеграционных тестов и способ мокинга сетевых запросов.
- **Options considered:**
  - Покрытие unit/RTL vs E2E (`docs/README.md` → Vitest / RTL / Playwright).
  - Мокинг сети: `vi.spyOn(globalThis, 'fetch')` vs `vi.mock` API-модуля vs MSW.
- **Decision & justification:**
  - На Vitest + RTL вынесены быстрые и детерминированные проверки: `itemsLoader`/`detailLoader`, интеграция роутов через `createMemoryRouter`, `Pagination`, `SearchInput`, `ItemDetail`, `RouteError`, `About` и `NotFound`; в Playwright E2E остаются 3–4 сквозных пользовательских пути на собранном приложении.
  - Для мока сети выбран `vi.spyOn(globalThis, 'fetch')`, так как не требует новых пакетов, сохраняет реальную цепочку `loader → api → fetch → response.json()` и позволяет легко моделировать статусы 200/404/500, ошибки сети и задержки загрузки.
- **Concepts explained:** —
- **TODO:** Написать unit/RTL-тесты (проверить `pnpm test` и `pnpm coverage`), затем определить область и структуру E2E-тестов (Playwright) и реализовать их.
