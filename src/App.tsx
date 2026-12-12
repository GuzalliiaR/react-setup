/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { useReducer } from 'react';
import { useWeatherSearch } from './hooks/useWeatherSearch.ts';
import SearchBar from './components/SearchBar/SearchBar.tsx';
import SearchResult from './components/SearchResult/SearchResult.tsx';
import { locationsReducer } from './reducers/locationsReducer.ts';

export function App() {
  const { setSearchInput, searchStatus, weather, errorMessage, onClear } = useWeatherSearch();
  const [locations, dispatch] = useReducer(locationsReducer, []);

  console.log(locations);

  function onSaveLocation() {
    if (!weather) return;
    dispatch({ type: 'add_location', newLocation: weather });
  }

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <SearchBar onSubmit={setSearchInput} onClear={onClear} />
      <SearchResult
        status={searchStatus}
        weather={weather}
        errorMessage={errorMessage}
        onSaveLocation={onSaveLocation}
      />
    </main>
  );
}
