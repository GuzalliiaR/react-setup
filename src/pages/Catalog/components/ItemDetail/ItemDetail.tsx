import { useLoaderData, useNavigate, useLocation } from 'react-router';
import { detailLoader } from './loaders/detailLoader';

export const ItemDetail = () => {
  const { id, name, status, species, type, gender, image } = useLoaderData<typeof detailLoader>();
  const { search } = useLocation();
  const navigate = useNavigate();

  const handleCloseDetail = () => {
    navigate(`/${search}`);
  };

  return (
    <article>
      <p>id: {id}</p>
      <p>Name: {name}</p>
      <p>Status: {status}</p>
      <p>Species: {species}</p>
      <p>Type: {type || '-'}</p>
      <p>Gender: {gender}</p>
      <img src={image} alt={name} />

      <button type="button" onClick={handleCloseDetail}>
        Close detail
      </button>
    </article>
  );
};
