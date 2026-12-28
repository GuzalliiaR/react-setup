# Decision log — Mini-shop (Task 3)

## 2026-12-24 — Выбор роутинга

- **Did:** Зафиксирован выбор роутера для навигации между Каталогом и Корзиной.
- **Options considered:** React Router, TanStack Router, без роутера (критерии: требование сохранения корзины при навигации, стоимость настройки vs знакомый опыт, совместимость со стеком; чтение: `docs/router.md`).
- **Decision & justification:** React Router (data mode) — уже есть опыт работы с ним из предыдущей задачи, лаконичная настройка с минимумом кода и встроенной загрузкой данных через `loader` и обработкой ошибок через `errorElement`.
- **Concepts explained:** Требование `persists across navigation` и место сводки корзины в общем лейауте.
- **TODO:** Установить `react-router` и настроить маршруты после проектирования стора.

## 2026-12-24 — Выбор библиотеки управления состоянием

- **Did:** Зафиксирован выбор библиотеки глобального состояния.
- **Options considered:** Redux Toolkit vs Zustand (критерии: структура vs бойлерплейт, выборочные подписки, модель иммутабельности, DevTools и middleware, тестирование, связка с Task 4; чтение: `docs/state-management.md`).
- **Decision & justification:** Redux Toolkit — предсказуемая структура (`configureStore`, `createSlice`, типизированные хуки `.withTypes()`), точечные подписки через `useAppSelector`, встроенный Immer для безопасной иммутабельности, DevTools и `createListenerMiddleware`, удобное тестирование через `setupStore(preloadedState)` и прямая интеграция с RTK Query в Task 4.
- **Concepts explained:** Нет (студент самостоятельно сформулировал аргументы по всем критериям).
- **TODO:** Установить `@reduxjs/toolkit` и `react-redux`; спроектировать форму стора и слайсы.

## 2026-12-24 — Структура стора

- **Did:** Определена структура стора (слайсы `products` и `cart`) и селекторы.
- **Options considered:** Где хранить товары (только в `loader` vs стор), состав элемента корзины (id+qty vs полный объект), селекторы для вычислений (чтение: `docs/state-management.md`).
- **Decision & justification:** Товары и корзина хранятся в сторе; в элементах корзины хранятся полные данные товара в виде `{ product: { id, title, price, image }, quantity }` для автономности корзины; общая сумма и количество вычисляются селекторами (`selectCartTotalCount`, `selectCartTotalPrice`).
- **Concepts explained:** Селекторы, иммутабельность, автономность корзины.
- **TODO:** Выбрать механизм сохранения корзины в `localStorage`.

## 2026-12-24 — Сохранение корзины в localStorage

- **Did:** Выбран механизм персистенции корзины и гидратации начального состояния.
- **Options considered:** `createListenerMiddleware` + `preloadedState` vs кастомный React-хук (критерии: расположение логики, rehydration при загрузке, тестирование в Vitest; чтение: `docs/state-management.md`).
- **Decision & justification:** `createListenerMiddleware` + `preloadedState` — логика полностью изолирована в слое стора (`src/store/`), `isAnyOf` реагирует только на экшены корзины, синхронная гидратация через `setupStore` исключает мигание UI, а тесты легко изолируются через `setupStore(preloadedState)` и `localStorage.clear()`.
- **Concepts explained:** Синхронная гидратация, изоляция тестов стора.
- **TODO:** Настроить `setupStore`, `createListenerMiddleware` и типизированные хуки.

## 2026-12-25 — Типы и слайсы стора (`productsSlice`, `cartSlice`)

- **Did:** Созданы [`src/types/product.ts`](src/types/product.ts), [`src/store/productsSlice.ts`](src/store/productsSlice.ts) и [`src/store/cartSlice.ts`](src/store/cartSlice.ts), затем проведено ревью и правки (форма `{ items: ... }`, точечный селектор `selectItemQuantityById`, явное извлечение полей `CartProduct`).
- **Options considered:** Поведение `decreaseProductInCart` при `quantity === 1`: удалять товар из корзины vs останавливаться на `1` и удалять только отдельной кнопкой.
- **Decision & justification:** Минимум `quantity` — `1`, уменьшение не удаляет товар; удаление выполняется только отдельной кнопкой через `removeProductInCart`, чтобы избежать случайного удаления при кликах по `-`.
- **Concepts explained:** Типизация `createSlice` и `PayloadAction<T>`, встроенные `selectors` в RTK, точечные подписки на примитивы.
- **Skills used:** /explain, /state-review
- **TODO:** Перейти к роутингу и общему лейауту.

## 2026-12-25 — Конфигурация стора, персистенции и хуков

- **Did:** Реализованы [`src/store/store.ts`](src/store/store.ts), [`src/store/cartListenerMiddleware.ts`](src/store/cartListenerMiddleware.ts), [`src/store/hooks.ts`](src/store/hooks.ts), [`src/store/helpers/loadCartItems.ts`](src/store/helpers/loadCartItems.ts), [`src/store/helpers/saveCartItems.ts`](src/store/helpers/saveCartItems.ts) и [`src/constants.ts`](src/constants.ts); пройдены проверки `oxlint`, `oxfmt` и `tsc --noEmit`.
- **Options considered:** `createListenerMiddleware` vs `store.subscribe` (повторно взвешены простота настройки и фильтрация экшенов; чтение: `docs/state-management.md`).
- **Decision & justification:** Подтверждён `createListenerMiddleware` с `isAnyOf` и фабрикой `createCartListenerMiddleware()` внутри `setupStore` — в тестах каждый вызов `setupStore` получает чистый экземпляр стора и слушателя, а `loadCartItems` безопасно валидирует данные из `localStorage` через type guards без `any`.
- **Concepts explained:** Работа `createListenerMiddleware`, изоляция тестов через фабрику стора.
- **Skills used:** /explain
- **TODO:** Подключить `<Provider store={store}>`, настроить `createBrowserRouter` и общий лейаут (`Header` + `Outlet` + сводка корзины), затем реализовать каталог с `loader` и страницу корзины.

## 2026-12-26 — Роутинг и общий лейаут

- **Did:** Подключён `<Provider store={store}>` в [`src/main.tsx`](src/main.tsx), настроен `createBrowserRouter` и массив маршрутов в [`src/router.tsx`](src/router.tsx), созданы [`src/layouts/RootLayout.tsx`](src/layouts/RootLayout.tsx), [`src/components/RouteError.tsx`](src/components/RouteError.tsx) и каркасы страниц `Catalog`, `Cart`, `NotFound`; проверки `oxlint`, `oxfmt` и `tsc --noEmit` пройдены без ошибок.
- **Options considered:** Редирект с `/` на `/catalog` через `<Navigate to="/catalog" replace />` + вложенные относительные маршруты и `ErrorBoundary`.
- **Decision & justification:** Студент вынес `routers` в отдельный модуль [`src/router.tsx`](src/router.tsx), добавил `RouteError` для обработки ошибок маршрутов и каркасную разметку страниц; осталось поправить ссылку `NavLink` на `/catalog` и подготовить фабрику маршрутов/лоадера для инъекции `store` в тестах.
- **Concepts explained:** Вложенные маршруты, `Outlet`, `ErrorBoundary`.
- **Skills used:** /routing-review
- **TODO:** Реализовать загрузчик и страницу каталога (`loader` + `productsSlice` + добавление в корзину), затем страницу корзины, сводку и выбор `Context vs Store` для темы.

## 2026-12-27 — Страница каталога, загрузчик и карточка товара

- **Did:** Вынесена фабрика маршрутов `createRoutes(appStore)` в [`src/router.tsx`](src/router.tsx), реализован [`src/api/products.ts`](src/api/products.ts) с поддержкой `AbortSignal` и обработкой ошибок, подключён `loader` каталога (проверяющий кэш в `productsSlice`), обновлена [`src/pages/Catalog/Catalog.tsx`](src/pages/Catalog/Catalog.tsx), создан [`src/components/ProductCard/ProductCard.tsx`](src/components/ProductCard/ProductCard.tsx) с точечной подпиской `selectItemQuantityById`, а в [`src/layouts/RootLayout.tsx`](src/layouts/RootLayout.tsx) исправлен `NavLink` и добавлен индикатор загрузки `useNavigation`. Проверки `oxlint`, `oxfmt` и `tsc --noEmit` пройдены без ошибок.
- **Options considered:** Чтение `selectCartItems` в `Catalog` с пробросом `quantity` пропсом vs точечная подписка `selectItemQuantityById` внутри `ProductCard`.
- **Decision & justification:** Вынесена отдельная карточка `ProductCard` с подпиской на примитив `number` через `selectItemQuantityById` — при изменении корзины `Catalog` и остальные карточки не перерисовываются.
- **Concepts explained:** Частичные обновления (partial updates) и изоляция ре-рендеров через селекторы примитивов.
- **TODO:** Подключить страницу корзины [`src/pages/Cart/Cart.tsx`](src/pages/Cart/Cart.tsx) к стору, добавить сводку корзины (Cart Summary) в `RootLayout`, затем перейти к выбору `Context vs Store` для темы.

## 2026-12-27 — Страница корзины и сводка корзины (`CartSummary`)

- **Did:** Реализованы [`src/pages/Cart/Cart.tsx`](src/pages/Cart/Cart.tsx) (пустое состояние, список позиций, итог и `clearCart`), [`src/components/ItemInCart/ItemInCart.tsx`](src/components/ItemInCart/ItemInCart.tsx) (управление количеством с блокировкой `-` при `quantity <= 1` и удаление позиции) и [`src/components/CartSummary/CartSummary.tsx`](src/components/CartSummary/CartSummary.tsx) в [`src/layouts/RootLayout.tsx`](src/layouts/RootLayout.tsx); обновлён смоук-тест [`src/App.test.tsx`](src/App.test.tsx). Проверки `vitest`, `oxlint`, `oxfmt` и `tsc --noEmit` пройдены.
- **Options considered:** Отдельный компонент `ItemInCart` и `CartSummary` с подпиской на `selectCartTotalCount` / `selectCartTotalPrice`.
- **Decision & justification:** Корзина и сводка подключены к Redux-стору через типизированные хуки и селекторы; при ревью отмечены замечания по связке `App` с синглтон-роутером в тестах и форматированию подытога.
- **Concepts explained:** Причина ошибки отсутствующего Redux-контекста в тесте (`<Provider>`).
- **Skills used:** /review
- **TODO:** Устранить замечания ревью (`ItemInCart` округление, изоляция роутера/стора в тестах), затем разобрать решение `Context vs Store` и реализовать тему.

## 2026-12-28 — Выбор Context vs Store для темы и корзины (Feature 6)

- **Did:** Исправлены замечания по округлению в `ItemInCart` и доступности в `CartSummary`; зафиксировано письменное обоснование разделения `Theme` (Context) и `Cart` (Store).
- **Options considered:** React Context vs Redux Toolkit store для темы (критерии: частота изменений, количество потребителей, отсутствие выборочных подписок в Context; чтение: `docs/context-api.md`).
- **Decision & justification:** Тема размещается в React Context, так как меняется редко, читается небольшим числом потребителей и перерисовка всех потребителей при смене темы оправдана; корзина остаётся в Redux-сторе, так как меняется часто и требует точечных подписок разных компонентов (`CartSummary`, `ProductCard`, `Cart`) без лишних ре-рендеров.
- **Concepts explained:** Отсутствие selective subscriptions в Context API.

## 2026-12-28 — Реализация ThemeContext, ThemeToggle и стилей тем

- **Did:** Реализованы [`src/context/ThemeContext.tsx`](src/context/ThemeContext.tsx) (`ThemeProvider` с `useMemo`, `useCallback`, чтением/сохранением в `localStorage` и установкой `data-theme` на `<html>` в `useEffect`), [`src/components/ThemeToggle/ThemeToggle.tsx`](src/components/ThemeToggle/ThemeToggle.tsx), подключение в [`src/App.tsx`](src/App.tsx) и [`src/layouts/RootLayout.tsx`](src/layouts/RootLayout.tsx), а также CSS-переменные светлой/тёмной тем в [`src/index.css`](src/index.css).
- **Skills used:** /state-review
- **TODO:** Спланировать и написать unit-тесты (Vitest + RTL) для стора, `ThemeContext` и компонентов, затем перейти к E2E-тестам (Playwright).

## 2026-12-28 — Стратегия Unit-тестирования (Feature 8)

- **Did:** Определена и зафиксирована стратегия unit- и интеграционных тестов на Vitest + React Testing Library.
- **Options considered:** Изолированное тестирование редьюсеров/селекторов и хелперов без рендера vs рендер компонентов; мокирование `fetch` и изоляция `setupStore` + `createMemoryRouter` (чтение: `docs/README.md` → Vitest / RTL).
- **Decision & justification:** Чистые функции (`cartSlice`, `productsSlice`, `loadCartItems`, `saveCartItems`, `createCartListenerMiddleware`) тестируются без React-дерева; UI-компоненты (`ProductCard`, `CartSummary`, `Cart`, `ItemInCart`, `Catalog`) — через RTL + `userEvent`; `ThemeContext` и `ThemeToggle` — с очисткой `localStorage` и `data-theme` перед каждым тестом; API мокается через `vi.spyOn(globalThis, 'fetch')`, а роутер и стор в тестах изолируются через `setupStore()` и `createMemoryRouter(createRoutes(testStore))`.
- **Concepts explained:** Нет (студент самостоятельно сформулировал стратегию по всем трём критериям).
- **TODO:** Написать unit-тесты и проверить покрытие через `pnpm coverage` (порог ≥ 80% statements).

## 2026-12-28 — Unit- и интеграционные тесты (Feature 8)

- **Did:** Написаны 14 тестовых файлов (51 тест) на Vitest + RTL: стор (`cartSlice`, `productsSlice`, `store`, `loadCartItems`, `saveCartItems`), API (`products.ts`), `ThemeContext` / `ThemeToggle`, компоненты (`ProductCard`, `CartSummary`, `ItemInCart`) и страницы/маршруты (`Catalog`, `Cart`, `router`, `App`). Проверено покрытие через `pnpm coverage`: 100% Statements, 97.01% Branches, 100% Functions, 100% Lines; `oxlint`, `oxfmt` и `tsc --noEmit` пройдены без ошибок.
- **TODO:** Определить стратегию E2E-тестирования (Playwright) и написать спеки в `e2e/`.

## 2026-12-28 — Стратегия E2E-тестирования (Feature 9)

- **Did:** Определены и зафиксированы сценарии, изоляция и стратегия работы с сетью для E2E-тестов Playwright.
- **Options considered:** Прямые доступные локаторы vs Page Object; реальный API vs перехват `page.route` (критерии: объём сценариев, изоляция `localStorage`, стабильность и детерминированность в CI; чтение: `docs/README.md` → Playwright / Mock APIs).
- **Decision & justification:** Покрываются добавление в корзину и обновление сводки, навигация в корзину с изменением количества/удалением/очисткой, персистенция после `page.reload()` и переключение темы с сохранением. Используются прямые доступные локаторы (`getByRole`, `getByText`, `within`) из-за компактного набора тестов, чистый контекст браузера на каждый тест и `page.route` для стаба `fakestoreapi.com` ради детерминированности и независимости от внешней сети.
- **Concepts explained:** Нет (студент самостоятельно сформулировал решение по всем критериям).
- **Skills used:** /e2e-review
- **TODO:** По желанию поправить мелкие замечания ревью в `e2e/` (убрать зависимость от реальной сети в `e2e/example.spec.ts`), задеплоить приложение и открыть PR в ветку `state-management`.

## 2026-12-28 — Написание и проверка E2E-тестов (Feature 9)

- **Did:** Написаны E2E-тесты в [`e2e/shop.spec.ts`](e2e/shop.spec.ts) (4 сценария: добавление в корзину и обновление сводки, навигация и управление количеством/удалением/очисткой в корзине, персистенция после `page.reload()`, переключение и сохранение темы) с моком `fakestoreapi.com/products` через `page.route`. Пройдены `pnpm e2e` (5 passed против production-сборки), `pnpm lint`, `pnpm format`, `tsc --noEmit` и `verify:harness`.
- **Skills used:** /e2e-review
- **TODO:** Устранить замечания ревью: удалить `e2e/example.spec.ts`, добавить сценарий перезагрузки на `/cart` и обратной навигации, ослабить хрупкие текстовые проверки.

## 2026-12-28 — Финальная проверка и готовность к деплою

- **Did:** Удалён `e2e/example.spec.ts`, в [`e2e/shop.spec.ts`](e2e/shop.spec.ts) добавлен тест `persists cart across navigation and reload on /cart` и обновлены проверки `Total price:`. Пройдены все проверки: `pnpm test` (51/51), `pnpm e2e` (5/5), `pnpm lint`, `pnpm format`, `pnpm build` и `pnpm verify:harness`.
- **TODO:** Нет — приложение задеплоено (`https://guzalliiar.github.io/react-setup/state-management/`), PR из `state-management_GuzalliiaR` в `state-management` открыт и оформлен.

## 2026-12-28 — Выбор Context vs Store для темы и корзины (Feature 6)

- **Did:** Исправлены замечания по округлению в `ItemInCart` и доступности в `CartSummary`; зафиксировано письменное обоснование разделения `Theme` (Context) и `Cart` (Store).
- **Options considered:** React Context vs Redux Toolkit store для темы (критерии: частота изменений, количество потребителей, отсутствие выборочных подписок в Context; чтение: `docs/context-api.md`).
- **Decision & justification:** Тема размещается в React Context, так как меняется редко, читается небольшим числом потребителей и перерисовка всех потребителей при смене темы оправдана; корзина остаётся в Redux-сторе, так как меняется часто и требует точечных подписок разных компонентов (`CartSummary`, `ProductCard`, `Cart`) без лишних ре-рендеров.
- **Concepts explained:** Отсутствие selective subscriptions в Context API.
- **TODO:** Реализовать `ThemeContext` / `ThemeProvider`, переключатель темы в шапке и CSS-переменные для светлой/тёмной тем.
