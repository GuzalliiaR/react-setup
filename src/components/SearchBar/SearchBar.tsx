import { useState, type SubmitEvent } from 'react';
import type { SearchInput, Units } from '../../types/weather.ts';

interface SearchBarProps {
  onSubmit: (input: SearchInput) => void;
  onClear: () => void;
}

export default function SearchBar(props: SearchBarProps) {
  const { onSubmit, onClear } = props;

  const [query, setQuery] = useState('');
  const [unit, setUnit] = useState<Units>('metric');
  const [err, setErr] = useState('');

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    if (query.trim() === '') {
      setErr('Enter the location name');
      onClear();
    } else {
      onSubmit({ query: query.trim(), unit });
      setErr('');
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        aria-label="Input query"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {err !== '' && <p role="alert">{err}</p>}
      <button type="submit">Search</button>
      <select
        name="unit"
        id="units"
        aria-label="Units"
        value={unit}
        onChange={(e) => {
          const value = e.target.value;
          if (value === 'metric' || value === 'imperial') {
            setUnit(value);
          }
        }}
      >
        <option value="metric">Metric (°C)</option>
        <option value="imperial">Imperial (°F)</option>
      </select>
    </form>
  );
}
