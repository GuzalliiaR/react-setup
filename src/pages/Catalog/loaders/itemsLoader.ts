import { redirect, type LoaderFunctionArgs } from 'react-router';
import { getCharacters } from '../../../api/characters';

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
