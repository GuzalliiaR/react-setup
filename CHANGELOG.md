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
- **TODO:** Создать типы и слайсы (`productsSlice`, `cartSlice`), настроить `setupStore`.
