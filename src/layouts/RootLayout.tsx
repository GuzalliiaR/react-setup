import { useNavigation } from 'react-router';
import { NavLink, Outlet } from 'react-router';
import styles from './RootLayout.module.css';

export default function RootLayout() {
  const navigation = useNavigation();
  const isNavigating = navigation.state === 'loading';

  return (
    <>
      <header>
        <h1>Mini-shop</h1>
        <nav>
          <ul>
            <li>
              <NavLink
                to="/catalog"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                Catalog
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/cart"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                Cart
              </NavLink>
            </li>
          </ul>
        </nav>
      </header>

      <main className={isNavigating ? styles['main-loading'] : ''}>
        {isNavigating ? <div className="spinner" aria-label="Loading" /> : <Outlet />}
      </main>
    </>
  );
}
