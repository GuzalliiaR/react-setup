import type { Character } from '../../types/character';

type ItemsListProps = { characters: Character[] };

export default function ItemsList({ characters }: ItemsListProps) {
  if (characters.length === 0) return <p>No characters found</p>;

  return (
    <ul>
      {characters.map((item) => (
        <li key={item.id}>
          <img src={item.image} alt="" />
          {item.name}
        </li>
      ))}
    </ul>
  );
}
