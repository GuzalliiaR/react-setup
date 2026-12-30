import type { Characters, Character } from '../types/character';

export type CharactersQuery = {
  page: string;
  name: string | null;
};

export const getCharacters = async (
  query: CharactersQuery,
  signal?: AbortSignal,
): Promise<Characters> => {
  const { page, name } = query;

  const params = new URLSearchParams({ page });
  if (name) params.set('name', name);

  const response = await fetch(`https://rickandmortyapi.com/api/character?${params.toString()}`, {
    signal,
  });

  if (response.status === 404) {
    return {
      info: { count: 0, pages: 0, next: null, prev: null },
      results: [],
    };
  }

  if (!response.ok) throw new Error(`Error HTTP: ${response.status}.`);

  const characters: Characters = await response.json();
  return characters;
};

export const getCharacterById = async (id: number, signal?: AbortSignal): Promise<Character> => {
  const response = await fetch(`https://rickandmortyapi.com/api/character/${id}`, { signal });

  if (response.status === 404) {
    throw new Response('The character was not found.', { status: 404 });
  }

  if (!response.ok) throw new Error(`Error HTTP: ${response.status}.`);

  const character: Character = await response.json();
  return character;
};
