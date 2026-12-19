import { NavLink, Outlet } from 'react-router';

export default function RootLayout() {
  return (
    <>
      <nav>
        <ul>
          <li>
            <NavLink
              to="/"
              end
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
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

      <main>
        <Outlet />
      </main>
    </>
  );
}
