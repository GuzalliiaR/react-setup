import { createBrowserRouter, type RouteObject } from 'react-router';
import { RootLayout } from './layouts/RootLayout';
import { CatalogLayout } from './pages/Catalog/CatalogLayout';
import { itemsLoader } from './pages/Catalog/loaders/itemsLoader';
import { About } from './pages/About/About';
import { NotFound } from './pages/NotFound/NotFound';
import { ItemDetail } from './pages/Catalog/components/ItemDetail/ItemDetail';
import { detailLoader } from './pages/Catalog/components/ItemDetail/loaders/detailLoader';
import { RouteError } from './components/RouteError/RouteError';

export const routes: RouteObject[] = [
  {
    path: '/',
    Component: RootLayout,
    ErrorBoundary: RouteError,
    children: [
      {
        Component: CatalogLayout,
        loader: itemsLoader,
        children: [
          { index: true, Component: null },
          {
            path: 'character/:id',
            Component: ItemDetail,
            loader: detailLoader,
            ErrorBoundary: RouteError,
          },
        ],
      },
      { path: 'about', Component: About },
      { path: '*', Component: NotFound },
    ],
  },
];

export const router = createBrowserRouter(routes, {
  basename: import.meta.env.BASE_URL,
});
