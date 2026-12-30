import { Outlet, useNavigation, useLocation } from 'react-router';
import { SearchInput } from './components/SearchInput/SearchInput';
import { CharactersList } from './components/CharactersList/CharactersList';

export const CatalogLayout = () => {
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
        {isListLoading ? <p>Loading the list...</p> : <CharactersList />}
      </section>

      <aside>{isDetailLoading ? <p>Loading character information...</p> : <Outlet />}</aside>
    </>
  );
};
