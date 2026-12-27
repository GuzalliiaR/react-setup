import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import styles from './RouteError.module.css';

export default function RouteError() {
  const error = useRouteError();

  if (isRouteErrorResponse(error)) {
    return (
      <section className={styles.container}>
        <div className={styles.card}>
          <h2 className={styles.title}>Error {error.status}</h2>
          <p className={styles.message}>
            {typeof error.data === 'string' ? error.data : error.statusText}
          </p>
          <Link to="/" className="link">
            Return to the “Catalog” page
          </Link>
        </div>
      </section>
    );
  }

  const message = error instanceof Error ? error.message : 'Unknown error';

  return (
    <section className={styles.container}>
      <div className={styles.card}>
        <h2 className={styles.title}>Something went wrong</h2>
        <p className={styles.message}>{message}</p>
        <Link to="/" className="link">
          Return to the “Catalog” page
        </Link>
      </div>
    </section>
  );
}
