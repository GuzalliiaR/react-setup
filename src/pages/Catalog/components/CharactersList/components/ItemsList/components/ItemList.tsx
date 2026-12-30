import { Link, useLocation, useParams } from 'react-router';
import { PATHS } from '../../../../../../../constants/paths';
import type { Character } from '../../../../../../../types/character';
import styles from '../itemsList.module.css';

export const ItemList = ({ item }: { item: Character }) => {
  const { search } = useLocation();
  const { id } = useParams();

  return (
    <li>
      <Link
        to={`${PATHS.characterPrefix}/${item.id}${search}`}
        className={`${styles.listItem} ${Number(id) === item.id ? styles.highlight : ''}`}
      >
        <img src={item.image} alt="" />
        {item.name}
      </Link>
    </li>
  );
};
