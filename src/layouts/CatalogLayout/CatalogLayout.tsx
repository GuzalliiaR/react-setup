import { useLoaderData, Outlet, useNavigation, useLocation } from 'react-router';
import { ItemsList } from '../../pages/Catalog/ItemsList';
import { Pagination } from '../../pages/Catalog/Pagination';
import { SearchInput } from '../../pages/Catalog/SearchInput';
import { itemsLoader } from './loaders/itemsLoader';

export const CatalogLayout = () => {
  const data = useLoaderData<typeof itemsLoader>();
  const { state, location } = useNavigation();
  const locationCurrent = useLocation();

  const isDetailLoading =
    state === 'loading' &&
    location.pathname.startsWith('/character/') &&
    location.pathname !== locationCurrent.pathname;
  const isListLoading =
    state === 'loading' &&
    (location.pathname === '/' || location.pathname.startsWith('/character/')) &&
    location.search !== locationCurrent.search;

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
