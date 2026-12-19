import type { Characters } from '../types/character';

export interface CharactersQuery {
  page: number;
  name?: string;
}

export async function getCharacters(
  query: CharactersQuery,
  signal?: AbortSignal,
): Promise<Characters> {
  const { page, name } = query;

  const params = new URLSearchParams({ page: String(page) });
  if (name) params.set('name', name);

  const response = await fetch(`https://rickandmortyapi.com/api/character?${params.toString()}`, {
    signal,
  });

  if (response.status === 404) throw new Response('There is nothing here', { status: 404 });

  if (!response.ok) throw new Error(`Error HTTP: ${response.status}.`);

  const characters: Characters = await response.json();
  return characters;
}
