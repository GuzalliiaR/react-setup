import { useLoaderData, useNavigate, useLocation, type LoaderFunctionArgs } from 'react-router';
import { getCharacterById } from '../../api/characters';
import type { Character } from '../../types/character';

export async function detailLoader({ request, params }: LoaderFunctionArgs): Promise<Character> {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new Response('Invalid character ID', { status: 404 });
  }

  const character = await getCharacterById(id, request.signal);
  return character;
}

export default function ItemDetail() {
  const data = useLoaderData<typeof detailLoader>();
  const { search } = useLocation();
  const navigate = useNavigate();

  return (
    <article>
      <p>id: {data.id}</p>
      <p>Name: {data.name}</p>
      <p>Status: {data.status}</p>
      <p>Species: {data.species}</p>
      <p>Type: {data.type || '-'}</p>
      <p>Gender: {data.gender}</p>
      <img src={data.image} alt={data.name} />

      <button type="button" onClick={() => navigate(`/${search}`)}>
        Close detail
      </button>
    </article>
  );
}
