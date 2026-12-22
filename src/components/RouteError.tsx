import { isRouteErrorResponse, Link, useRouteError } from 'react-router';

export default function RouteError() {
  const error = useRouteError();

  if (isRouteErrorResponse(error)) {
    return (
      <section>
        <h2>Error {error.status}</h2>
        <p>{typeof error.data === 'string' ? error.data : error.statusText}</p>
        <Link to="/">Return to the list of characters</Link>
      </section>
    );
  }

  const message = error instanceof Error ? error.message : 'Unknown error';

  return (
    <section>
      <h2>Something went wrong</h2>
      <p>{message}</p>
      <Link to="/">Return to the list of characters</Link>
    </section>
  );
}
