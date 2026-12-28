import { Link } from 'react-router';
import styles from './NotFound.module.css';

export default function NotFound() {
  return (
    <section className={styles.container}>
      <div className={styles.card}>
        <h2 className={styles.code}>Error 404</h2>
        <h3 className={styles.subtitle}>The page was not found</h3>
        <p className={styles.description}>
          Perhaps the address was entered incorrectly or the page was deleted
        </p>
        <Link to="/" className="link">
          Return to the “Catalog” page
        </Link>
      </div>
    </section>
  );
}
