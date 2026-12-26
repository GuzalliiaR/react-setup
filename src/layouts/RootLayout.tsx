import { NavLink, Outlet } from 'react-router';

export default function RootLayout() {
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

      <main>
        <Outlet />
      </main>
    </>
  );
}
