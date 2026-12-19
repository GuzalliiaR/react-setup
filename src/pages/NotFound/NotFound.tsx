import { Link } from 'react-router';

export default function NotFound() {
  return (
    <section>
      <h1>Error 404</h1>
      <h2>The page was not found</h2>
      <p>Perhaps the address was entered incorrectly or the page was deleted.</p>
      <Link to="/">Return to the “List of Characters” page</Link>
    </section>
  );
}
