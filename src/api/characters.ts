import type { Characters } from '../types/character';

export interface CharactersQuery {
  page: string;
  name: string | null;
}

export async function getCharacters(
  query: CharactersQuery,
  signal?: AbortSignal,
): Promise<Characters> {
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
}
