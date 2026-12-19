import { Link } from 'react-router';

export default function NotFound() {
  return (
    <section>
      <h2>Error 404</h2>
      <h3>The page was not found</h3>
      <p>Perhaps the address was entered incorrectly or the page was deleted.</p>
      <Link to="/">Return to the “List of Characters” page</Link>
    </section>
  );
}
