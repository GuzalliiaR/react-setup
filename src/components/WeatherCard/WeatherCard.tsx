import getWeatherDescription from '../../utils/weatherCode.ts';
import type { WeatherResult } from '../../types/api';

interface WeatherCardProps {
  weather: WeatherResult;
}

export default function WeatherCard({ weather }: WeatherCardProps) {
  const { name, country, time, weatherCode, weatherParameters } = weather;
  const { description, icon } = getWeatherDescription(weatherCode);

  const [dataPart, timePart] = time.split('T');
  const [year, month, day] = dataPart.split('-');
  const normalizedTime = `${timePart} ${day}.${month}.${year}`;

  return (
    <article>
      <header>
        <h2>
          {name}, {country}
        </h2>
        <time dateTime={time}>Local time: {normalizedTime}</time>
        <div>
          <span aria-hidden="true">{icon}</span>
          <span>{description}</span>
        </div>
      </header>

      <table>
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
    </article>
  );
}
