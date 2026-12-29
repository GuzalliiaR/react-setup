import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider, type LoaderFunctionArgs } from 'react-router';
import { ItemDetail } from './ItemDetail';
import { detailLoader } from './loaders/detailLoader';
import type { Character } from '../../../../types/character';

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

const createDetailLoaderArgs = (id?: string): LoaderFunctionArgs => {
  const url = `http://localhost/character/${id ?? ''}`;
  return {
    request: new Request(url),
    params: id === undefined ? {} : { id },
    context: undefined,
    url: new URL(url),
  } as unknown as LoaderFunctionArgs;
};

describe('detailLoader', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('выдает ответ 404, если идентификатор недействителен', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    for (const invalidId of ['abc', '0', '-5', '1.5']) {
      await expect(detailLoader(createDetailLoaderArgs(invalidId))).rejects.toMatchObject({
        status: 404,
      });
    }

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('извлекает и возвращает персонажа по допустимому идентификатору', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify(mockCharacter), { status: 200 }));

    const result = await detailLoader(createDetailLoaderArgs('1'));

    expect(fetchSpy).toHaveBeenCalledWith(
      'https://rickandmortyapi.com/api/character/1',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
    expect(result).toEqual(mockCharacter);
  });
});

describe('ItemDetail', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('отображает данные о персонаже и возвращается к исходному состоянию, сохраняя параметры запроса', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(mockCharacter), { status: 200 }),
    );

    const router = createMemoryRouter(
      [
        { path: '/', element: <div>Catalog index</div> },
        {
          path: '/character/:id',
          Component: ItemDetail,
          loader: detailLoader,
        },
      ],
      { initialEntries: ['/character/1?page=2&search=rick'] },
    );

    render(<RouterProvider router={router} />);

    expect(await screen.findByText('Name: Rick Sanchez')).toBeInTheDocument();
    expect(screen.getByText('id: 1')).toBeInTheDocument();
    expect(screen.getByText('Status: Alive')).toBeInTheDocument();
    expect(screen.getByText('Species: Human')).toBeInTheDocument();
    expect(screen.getByText('Type: -')).toBeInTheDocument();
    expect(screen.getByText('Gender: Male')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Rick Sanchez' })).toHaveAttribute(
      'src',
      mockCharacter.image,
    );

    await user.click(screen.getByRole('button', { name: 'Close detail' }));

    expect(await screen.findByText('Catalog index')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/');
    expect(router.state.location.search).toBe('?page=2&search=rick');
  });
});
