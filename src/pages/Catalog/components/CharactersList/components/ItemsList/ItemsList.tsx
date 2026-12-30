import type { Character } from '../../../../../../types/character';
import { ItemList } from './components/ItemList';
import styles from './itemsList.module.css';

type ItemsListProps = { characters: Character[] };

export const ItemsList = ({ characters }: ItemsListProps) => {
  if (characters.length === 0) return <p>No characters found</p>;

  return (
    <ul className={styles.list}>
      {characters.map((item) => (
        <ItemList key={item.id} item={item} />
      ))}
    </ul>
  );
};
