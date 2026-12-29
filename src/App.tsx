import { createBrowserRouter, RouterProvider, type RouteObject } from 'react-router';
import { RootLayout } from './layouts/RootLayout';
import { CatalogLayout, itemsLoader } from './layouts/CatalogLayout';
import { About } from './pages/About/About';
import { NotFound } from './pages/NotFound/NotFound';
import { ItemDetail, detailLoader } from './pages/Catalog/ItemDetail';
import { RouteError } from './components/RouteError';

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

const router = createBrowserRouter(routes, {
  basename: import.meta.env.BASE_URL,
});

export const App = () => {
  return <RouterProvider router={router} />;
};
