import { type LoaderFunctionArgs } from 'react-router';
import { getCharacterById } from '../../../../../api/characters';
import type { Character } from '../../../../../types/character';

export const detailLoader = async ({ request, params }: LoaderFunctionArgs): Promise<Character> => {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new Response('Invalid character ID', { status: 404 });
  }

  const character = await getCharacterById(id, request.signal);
  return character;
};
