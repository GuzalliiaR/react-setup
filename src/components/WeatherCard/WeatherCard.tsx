import getWeatherDescription from '../../utils/weatherCode.ts';
import type { WeatherResult } from '../../types/api.ts';
import styles from './WeatherCard.module.css';
import { Button } from '../Button/Button.tsx';

interface WeatherCardProps {
  weather: WeatherResult;
  onSaveLocation: () => void;
}

export default function WeatherCard({ weather, onSaveLocation }: WeatherCardProps) {
  const { name, country, time, weatherCode, weatherParameters } = weather;
  const { description, icon } = getWeatherDescription(weatherCode);

  const [dataPart, timePart] = time.split('T');
  const [year, month, day] = dataPart.split('-');
  const normalizedTime = `${timePart} ${day}.${month}.${year}`;

  return (
    <article className={styles.card}>
      <header className={styles.headerCard}>
        <div>
          <h2>
            {name}, {country}
          </h2>
          <time dateTime={time}>Local time: {normalizedTime}</time>
        </div>

        <div className={styles.weatherCode}>
          <span className={styles.description}>{description}</span>
          <span aria-hidden="true" className={styles.icon}>
            {icon}
          </span>
        </div>
      </header>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Parameter</th>
            <th scope="col">Value</th>
            <th scope="col">Unit</th>
          </tr>
        </thead>
        <tbody>
          {weatherParameters.map(({ id, label, value, unit }) => (
            <tr key={id}>
              <td>{label}</td>
              <td>{value}</td>
              <td>{unit}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Button className={styles.btnSaveLocation} onClick={onSaveLocation} text="Save location" />
    </article>
  );
}
