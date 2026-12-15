import { useEffect, useState } from 'react';
import { fetchWeather } from '../api/fetchWeather';
import type { SearchInput, Status } from '../types/weather';
import type { WeatherResult } from '../types/api';

export function useWeatherSearch() {
  const [searchInput, setSearchInput] = useState<SearchInput>({ query: '', unit: 'metric' });
  const [searchStatus, setSearchStatus] = useState<Status>('idle');
  const [weather, setWeather] = useState<WeatherResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function onClear(): void {
    setSearchStatus('idle');
    setWeather(null);
    setErrorMessage(null);
    setSearchInput((prev) => ({ ...prev, query: '' }));
  }

  useEffect(() => {
    if (searchInput.query.trim() === '') return;

    const controller = new AbortController();
    async function loadWeather() {
      setSearchStatus('loading');
      setErrorMessage(null);

      try {
        const weatherData = await fetchWeather(searchInput, controller.signal);
        setWeather(weatherData);
        setSearchStatus('success');
      } catch (error) {
        if (controller.signal.aborted) return;

        const newErrorMessage = error instanceof Error ? error.message : 'Unknown error';
        setErrorMessage(newErrorMessage);
        setWeather(null);
        setSearchStatus('error');
      }
    }

    loadWeather();

    return () => controller.abort();
  }, [searchInput]);

  return { setSearchInput, searchStatus, weather, errorMessage, onClear };
}
