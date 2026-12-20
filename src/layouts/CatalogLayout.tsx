import { redirect, useLoaderData, Outlet, type LoaderFunctionArgs } from 'react-router';
import ItemsList from '../pages/Catalog/ItemsList';
import Pagination from '../pages/Catalog/Pagination';
import SearchInput from '../pages/Catalog/SearchInput';
import { getCharacters } from '../api/characters';

export async function itemsLoader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const page = url.searchParams.get('page');
  const name = url.searchParams.get('search');

  const pageNum = Number(page);
  const isValidPage = Number.isInteger(pageNum) && pageNum > 0 && page !== null;

  if (!isValidPage) {
    url.searchParams.set('page', '1');
    return redirect(url.pathname + url.search);
  }

  const characters = await getCharacters({ page, name }, request.signal);
  return characters;
}

export default function CatalogLayout() {
  const data = useLoaderData<typeof itemsLoader>();

  return (
    <>
      <section>
        <SearchInput />
        <ItemsList characters={data.results} />
        <Pagination pageInfo={data.info} />
      </section>

      <aside>
        <Outlet />
      </aside>
    </>
  );
}
