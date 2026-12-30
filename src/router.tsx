import { createBrowserRouter, type RouteObject } from 'react-router';
import { RootLayout } from './layouts/RootLayout';
import { CatalogLayout } from './pages/Catalog/CatalogLayout';
import { itemsLoader } from './pages/Catalog/loaders/itemsLoader';
import { About } from './pages/About/About';
import { NotFound } from './pages/NotFound/NotFound';
import { ItemDetail } from './pages/Catalog/components/ItemDetail/ItemDetail';
import { detailLoader } from './pages/Catalog/components/ItemDetail/loaders/detailLoader';
import { RouteError } from './components/RouteError/RouteError';
import { PATHS } from './constants/paths';

export const routes: RouteObject[] = [
  {
    path: PATHS.home,
    Component: RootLayout,
    ErrorBoundary: RouteError,
    children: [
      {
        Component: CatalogLayout,
        loader: itemsLoader,
        children: [
          { index: true, Component: null },
          {
            path: PATHS.characterDetail,
            Component: ItemDetail,
            loader: detailLoader,
            ErrorBoundary: RouteError,
          },
        ],
      },
      { path: PATHS.about, Component: About },
      { path: PATHS.pageNotFound, Component: NotFound },
    ],
  },
];

export const router = createBrowserRouter(routes, {
  basename: import.meta.env.BASE_URL,
});
