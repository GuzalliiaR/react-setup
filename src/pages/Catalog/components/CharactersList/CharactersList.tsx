import { useLoaderData } from 'react-router';
import { itemsLoader } from '../../loaders/itemsLoader';
import { ItemsList } from './components/ItemsList/ItemsList';
import { Pagination } from './components/Pagination/Pagination';

export const CharactersList = () => {
  const data = useLoaderData<typeof itemsLoader>();
  return (
    <>
      <ItemsList characters={data.results} />
      <Pagination pageInfo={data.info} />
    </>
  );
};
