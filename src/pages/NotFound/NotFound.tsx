import { Link } from 'react-router';
import { PATHS } from '../../constants/paths';

export const NotFound = () => {
  return (
    <section>
      <h2>Error 404</h2>
      <h3>The page was not found</h3>
      <p>Perhaps the address was entered incorrectly or the page was deleted.</p>
      <Link to={PATHS.home}>Return to the “List of Characters” page</Link>
    </section>
  );
};
