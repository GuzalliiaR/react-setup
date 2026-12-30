import { getCharacterById, getCharacters } from './characters';
import type { Character, Characters } from '../types/character';

const mockCharacter: Character = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'Earth (C-137)', url: 'https://rickandmortyapi.com/api/location/1' },
  location: { name: 'Citadel of Ricks', url: 'https://rickandmortyapi.com/api/location/3' },
  image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
  url: 'https://rickandmortyapi.com/api/character/1',
};

const mockCharactersResponse: Characters = {
  info: { count: 1, pages: 1, next: null, prev: null },
  results: [mockCharacter],
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('getCharacters', () => {
  it('запрашивает персонажей с заданными параметрами page и name', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify(mockCharactersResponse), { status: 200 }));
    const controller = new AbortController();

    const result = await getCharacters({ page: '2', name: 'Rick' }, controller.signal);

    expect(fetchSpy).toHaveBeenCalledWith(
      'https://rickandmortyapi.com/api/character?page=2&name=Rick',
      { signal: controller.signal },
    );
    expect(result).toEqual(mockCharactersResponse);
  });

  it('пропускает параметр name, если name === null', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify(mockCharactersResponse), { status: 200 }));

    await getCharacters({ page: '1', name: null });

    expect(fetchSpy).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character?page=1', {
      signal: undefined,
    });
  });

  it('возвращает пустые результаты, когда API отвечает кодом 404', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 404 }));

    const result = await getCharacters({ page: '1', name: 'NonExistent' });

    expect(result).toEqual({
      info: { count: 0, pages: 0, next: null, prev: null },
      results: [],
    });
  });

  it('выбросит ошибку Error при статусе, отличном от ok и не равном 404', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 500 }));

    await expect(getCharacters({ page: '1', name: null })).rejects.toThrow('Error HTTP: 500.');
  });
});

describe('getCharacterById', () => {
  it('запрашивает персонажа по id и возвращает распарсенный JSON', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify(mockCharacter), { status: 200 }));
    const controller = new AbortController();

    const result = await getCharacterById(1, controller.signal);

    expect(fetchSpy).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character/1', {
      signal: controller.signal,
    });
    expect(result).toEqual(mockCharacter);
  });

  it('выбросит a 404 Response, если персонаж не найден', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 404 }));

    await expect(getCharacterById(9999)).rejects.toMatchObject({
      status: 404,
    });
  });

  it('выбросит ошибку Error при статусе, отличном от ok и не равном 404', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 503 }));

    await expect(getCharacterById(1)).rejects.toThrow('Error HTTP: 503.');
  });
});
