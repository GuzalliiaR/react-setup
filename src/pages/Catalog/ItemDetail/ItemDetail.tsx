import { useLoaderData, useNavigate, useLocation } from 'react-router';
import { detailLoader } from './loaders/detailLoader';

export const ItemDetail = () => {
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
};
