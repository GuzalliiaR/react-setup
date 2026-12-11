/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { useEffect, useState } from 'react';
import SearchBar from './components/SearchBar/SearchBar.tsx';
import SearchResult from './components/SearchResult/SearchResult.tsx';
import { fetchWeather } from './api/fetchWeather.ts';
import type { SearchInput, Status } from './types/weather.ts';
import type { WeatherResult } from './types/api.ts';

export function App() {
  const [searchInput, setSearchInput] = useState<SearchInput>({ query: '', unit: 'metric' });
  const [searchStatus, setSearchStatus] = useState<Status>('idle');
  const [weather, setWeather] = useState<WeatherResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function onClear() {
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

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <SearchBar onSubmit={setSearchInput} onClear={onClear} />
      <SearchResult status={searchStatus} weather={weather} errorMessage={errorMessage} />
    </main>
  );
}
