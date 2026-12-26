import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';
import RootLayout from './layouts/RootLayout';
import Catalog from './pages/Catalog/Catalog';
import Cart from './pages/Cart/Cart';
import NotFound from './pages/NotFound/NotFound';
import RouteError from './components/RouteError';

export const routers: RouteObject[] = [
  {
    path: '/',
    Component: RootLayout,
    ErrorBoundary: RouteError,
    children: [
      { index: true, element: <Navigate to="/catalog" replace /> },
      { path: 'catalog', Component: Catalog, ErrorBoundary: RouteError },
      { path: 'cart', Component: Cart, ErrorBoundary: RouteError },
      { path: '*', Component: NotFound },
    ],
  },
];

export const router = createBrowserRouter(routers, {
  basename: import.meta.env.BASE_URL,
});
