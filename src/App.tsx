/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { useState } from 'react';
import SearchBar from './components/SearchBar/SearchBar.tsx';
import type { SearchInput } from './types/weather.ts';

export function App() {
  const [searchInput, setSearchInput] = useState<SearchInput>({ query: '', unit: 'metric' });
  console.log(searchInput);

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <SearchBar onSubmit={setSearchInput} />
    </main>
  );
}
