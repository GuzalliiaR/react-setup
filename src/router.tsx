import {
  createBrowserRouter,
  Navigate,
  type LoaderFunctionArgs,
  type RouteObject,
} from 'react-router';
import RootLayout from './layouts/RootLayout';
import Catalog from './pages/Catalog/Catalog';
import Cart from './pages/Cart/Cart';
import NotFound from './pages/NotFound/NotFound';
import RouteError from './components/RouteError/RouteError';
import { store, type AppStore } from './store/store';
import { getProducts } from './api/products';
import type { Product } from './types/product';
import { updateProducts } from './store/productsSlice';

export function createRoutes(appStore: AppStore): RouteObject[] {
  return [
    {
      path: '/',
      Component: RootLayout,
      HydrateFallback: () => (
        <div className="spinner-wrapper">
          <div className="spinner" aria-label="Loading" />
        </div>
      ),
      ErrorBoundary: RouteError,
      children: [
        { index: true, element: <Navigate to="/catalog" replace /> },
        {
          path: 'catalog',
          Component: Catalog,
          ErrorBoundary: RouteError,
          loader: async ({ request }: LoaderFunctionArgs): Promise<Product[]> => {
            const productsInStore = appStore.getState().products.items;
            if (productsInStore.length > 0) {
              return productsInStore;
            }

            const productsFromAPI = await getProducts(request.signal);
            appStore.dispatch(updateProducts(productsFromAPI));
            return productsFromAPI;
          },
        },
        { path: 'cart', Component: Cart, ErrorBoundary: RouteError },
        { path: '*', Component: NotFound },
      ],
    },
  ];
}

const routers: RouteObject[] = createRoutes(store);

export const router = createBrowserRouter(routers, {
  basename: import.meta.env.BASE_URL,
});
