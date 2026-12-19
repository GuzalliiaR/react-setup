import { createBrowserRouter, RouterProvider, type RouteObject } from 'react-router';
import RootLayout from './layouts/RootLayout';
import CatalogLayout from './layouts/CatalogLayout';
import About from './pages/About/About';
import NotFound from './pages/NotFound/NotFound';

export const routes: RouteObject[] = [
  {
    path: '/',
    Component: RootLayout,
    children: [
      { index: true, Component: CatalogLayout },
      { path: 'about', Component: About },
      { path: '*', Component: NotFound },
    ],
  },
];

const router = createBrowserRouter(routes);

export function App() {
  return <RouterProvider router={router} />;
}
