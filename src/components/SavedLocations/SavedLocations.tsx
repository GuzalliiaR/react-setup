import type { Dispatch } from 'react';
import SavedLocationItem from '../SavedLocationItem/SavedLocationItem.tsx';
import type { SavedLocation, ActionLocation } from '../../types/weather.ts';
import styles from './SavedLocations.module.css';

interface SavedLocationsProps {
  locations: SavedLocation[];
  dispatch: Dispatch<ActionLocation>;
}

export default function SavedLocations(props: SavedLocationsProps) {
  const { locations, dispatch } = props;
  return (
    <aside className={styles.aside}>
      <ul>
        {locations.map((item) => (
          <li key={`${item.id}-${item.units}`} className={styles.listItem}>
            <SavedLocationItem savedLocation={item} dispatch={dispatch} />
          </li>
        ))}
      </ul>
    </aside>
  );
}
