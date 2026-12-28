import { NavLink, Outlet, useNavigation } from 'react-router';
import styles from './RootLayout.module.css';
import CartSummary from '../components/CartSummary/CartSummary';
import ThemeToggle from '../components/ThemeToggle/ThemeToggle';

const getNavLinkClassName = ({ isActive }: { isActive: boolean }) =>
  isActive ? `${styles['nav-link']} ${styles['nav-link-active']}` : styles['nav-link'];

export default function RootLayout() {
  const navigation = useNavigation();
  const isNavigating = navigation.state === 'loading';

  return (
    <>
      <header className={styles.header}>
        <div className={styles['header-inner']}>
          <h1 className={styles.brand}>Mini-shop</h1>
          <div className={styles['toggle-container']}>
            <ThemeToggle />
            <nav>
              <ul className={styles['nav-list']}>
                <li>
                  <NavLink to="/catalog" className={getNavLinkClassName}>
                    Catalog
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/cart" className={getNavLinkClassName}>
                    Cart
                  </NavLink>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </header>

      <main className={isNavigating ? `${styles.main} ${styles['main-loading']}` : styles.main}>
        {isNavigating ? (
          <div className={styles['spinner-wrapper']}>
            <div className="spinner" aria-label="Loading" />
          </div>
        ) : (
          <Outlet />
        )}
        <CartSummary />
      </main>
    </>
  );
}
