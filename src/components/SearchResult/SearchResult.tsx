import WeatherCard from '../WeatherCard/WeatherCard.tsx';
import type { Status } from '../../types/weather.ts';
import type { WeatherResult } from '../../types/api.ts';

interface SearchResultProps {
  status: Status;
  weather: WeatherResult | null;
  errorMessage: string | null;
}

export default function SearchResult(props: SearchResultProps) {
  const { status, weather, errorMessage } = props;

  function renderSearchResult() {
    if (status === 'idle') {
      return <p>There has been no request yet</p>;
    }

    if (status === 'loading') {
      return <p>Loading...</p>;
    }

    if (status === 'error') {
      return <p role="alert">{errorMessage}</p>;
    }

    if (status === 'success' && weather !== null) {
      return <WeatherCard weather={weather} />;
    }

    return null;
  }

  return <section>{renderSearchResult()}</section>;
}
