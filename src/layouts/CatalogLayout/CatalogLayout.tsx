import { useLoaderData, Outlet, useNavigation, useLocation } from 'react-router';
import { ItemsList } from '../../pages/Catalog/ItemsList';
import { Pagination } from '../../pages/Catalog/Pagination';
import { SearchInput } from '../../pages/Catalog/SearchInput';
import { itemsLoader } from './loaders/itemsLoader';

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
