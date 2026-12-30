import { Link, useLocation, useParams } from 'react-router';
import type { Character } from '../../../../types/character';
import styles from './itemsList.module.css';
import { PATHS } from '../../../../constants/paths';

type ItemsListProps = { characters: Character[] };

export const ItemsList = ({ characters }: ItemsListProps) => {
  const { search } = useLocation();
  const { id } = useParams();

  if (characters.length === 0) return <p>No characters found</p>;

  return (
    <ul className={styles.list}>
      {characters.map((item) => (
        <li key={item.id}>
          <Link
            to={`${PATHS.characterPrefix}/${item.id}${search}`}
            className={`${styles.listItem} ${Number(id) === item.id ? styles.highlight : ''}`}
          >
            <img src={item.image} alt="" />
            {item.name}
          </Link>
        </li>
      ))}
    </ul>
  );
};
