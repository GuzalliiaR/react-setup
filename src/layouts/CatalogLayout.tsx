import {
  redirect,
  useLoaderData,
  Outlet,
  useNavigation,
  useLocation,
  type LoaderFunctionArgs,
} from 'react-router';
import { ItemsList } from '../pages/Catalog/ItemsList';
import { Pagination } from '../pages/Catalog/Pagination';
import { SearchInput } from '../pages/Catalog/SearchInput';
import { getCharacters } from '../api/characters';

export const itemsLoader = async ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);
  const page = url.searchParams.get('page');
  const name = url.searchParams.get('search');

  const pageNum = Number(page);
  const isValidPage = Number.isInteger(pageNum) && pageNum > 0 && page !== null;

  if (!isValidPage) {
    url.searchParams.set('page', '1');
    return redirect(`?${url.searchParams.toString()}`);
  }

  const characters = await getCharacters({ page, name }, request.signal);
  return characters;
};

export const CatalogLayout = () => {
  const data = useLoaderData<typeof itemsLoader>();
  const navigation = useNavigation();
  const locationCurrent = useLocation();

  const isDetailLoading =
    navigation.state === 'loading' &&
    navigation.location.pathname.startsWith('/character/') &&
    navigation.location.pathname !== locationCurrent.pathname;
  const isListLoading =
    navigation.state === 'loading' &&
    (navigation.location.pathname === '/' ||
      navigation.location.pathname.startsWith('/character/')) &&
    navigation.location.search !== locationCurrent.search;

  return (
    <>
      <section>
        <SearchInput />
        {isListLoading ? (
          <p>Loading the list...</p>
        ) : (
          <>
            <ItemsList characters={data.results} />
            <Pagination pageInfo={data.info} />
          </>
        )}
      </section>

      <aside>{isDetailLoading ? <p>Loading character information...</p> : <Outlet />}</aside>
    </>
  );
};
