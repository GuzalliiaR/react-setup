import type { LoaderFunctionArgs } from 'react-router';
import { itemsLoader } from './loaders/itemsLoader';
import type { Characters } from '../../types/character';

const mockCharacters: Characters = {
  info: { count: 2, pages: 1, next: null, prev: null },
  results: [],
};

const createLoaderArgs = (url: string): LoaderFunctionArgs => {
  return {
    request: new Request(url),
    params: {},
    context: undefined,
    url: new URL(url),
    pattern: '/',
    unstable_pattern: '/',
  } as unknown as LoaderFunctionArgs;
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('itemsLoader', () => {
  it('Перенаправляет на page=1 при отсутствии параметра page', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    const result = await itemsLoader(createLoaderArgs('http://localhost/?search=rick'));

    expect(result).toBeInstanceOf(Response);
    const response = result as Response;
    expect(response.status).toBe(302);
    expect(response.headers.get('Location')).toBe('?search=rick&page=1');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('Перенаправляет на page=1, если параметр page не валиден (равен нулю, отрицательному числу или не является целым числом)', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    for (const invalidPage of ['0', '-2', 'abc', '1.5']) {
      const result = await itemsLoader(createLoaderArgs(`http://localhost/?page=${invalidPage}`));
      expect(result).toBeInstanceOf(Response);
      expect((result as Response).headers.get('Location')).toBe('?page=1');
    }

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('возвращает персонажей, если параметр page действителен', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify(mockCharacters), { status: 200 }));

    const result = await itemsLoader(createLoaderArgs('http://localhost/?page=2&search=morty'));

    expect(fetchSpy).toHaveBeenCalledWith(
      'https://rickandmortyapi.com/api/character?page=2&name=morty',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
    expect(result).toEqual(mockCharacters);
  });
});
