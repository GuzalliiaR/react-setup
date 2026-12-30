import { NavLink, useLocation } from 'react-router';
import { PATHS } from '../../constants/paths';

export const Header = () => {
  const { pathname } = useLocation();
  const isCatalogActive = pathname === '/' || pathname.startsWith('/character');

  return (
    <header>
      <h1>Character catalog</h1>
      <nav>
        <ul>
          <li>
            <NavLink to={PATHS.home} className={isCatalogActive ? 'nav-link active' : 'nav-link'}>
              List of Characters
            </NavLink>
          </li>
          <li>
            <NavLink
              to={PATHS.aboutPrefix}
              end
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              About
            </NavLink>
          </li>
        </ul>
      </nav>
    </header>
  );
};
