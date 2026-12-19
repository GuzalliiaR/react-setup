import { NavLink, Outlet, useLocation } from 'react-router';

export default function RootLayout() {
  const { pathname } = useLocation();
  const isCatalogActive = pathname === '/' || pathname.startsWith('/character');

  return (
    <>
      <header>
        <h1>Character catalog</h1>
        <nav>
          <ul>
            <li>
              <NavLink to="/" className={isCatalogActive ? 'nav-link active' : 'nav-link'}>
                List of Characters
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/about"
                end
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                About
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
