import { type Dispatch } from 'react';
import { Button } from '../Button/Button.tsx';
import getWeatherDescription from '../../utils/weatherCode.ts';
import { useLocationRefetch } from '../../hooks/useLocationRefetch.ts';
import type { SavedLocation, ActionLocation } from '../../types/weather.ts';
import styles from './SavedLocationItem.module.css';

interface SavedLocationItemProps {
  savedLocation: SavedLocation;
  dispatch: Dispatch<ActionLocation>;
}

function formatDate(time: number | undefined): string {
  if (time === undefined) return '';

  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
    .format(time)
    .replace(',', '');
}

export default function SavedLocationItem(props: SavedLocationItemProps) {
  const { savedLocation, dispatch } = props;
  const { description, icon } = getWeatherDescription(savedLocation.weather?.code ?? -1);
  const unit = savedLocation.units === 'metric' ? '°C' : '°F';

  useLocationRefetch(savedLocation, dispatch);

  return (
    <article className={styles.article}>
      <h3>{savedLocation.name}</h3>

      {savedLocation.status === 'loading' && <p>Updating...</p>}
      {savedLocation.status === 'error' && <p role="alert">{savedLocation.error}</p>}
      {(savedLocation.status === 'idle' || savedLocation.status === 'success') && (
        <div>
          <p>
            Temperature: {savedLocation.weather?.tempC}
            {unit}
          </p>
          <p>
            <span>{description}</span>
            <span aria-hidden="true">{icon}</span>
          </p>
          <time dateTime={String(savedLocation.weather?.fetchedAt)}>
            {formatDate(savedLocation.weather?.fetchedAt)}
          </time>
        </div>
      )}

      <Button
        className={styles.btnRemove}
        onClick={() =>
          dispatch({ type: 'remove_location', id: savedLocation.id, units: savedLocation.units })
        }
        text="Remove location"
      />
      <Button
        className={styles.btnRefetch}
        onClick={() =>
          dispatch({ type: 'refetch_loading', id: savedLocation.id, units: savedLocation.units })
        }
        text="Update information"
      />
    </article>
  );
}
