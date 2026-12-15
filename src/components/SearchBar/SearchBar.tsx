import { useState, type SubmitEvent } from 'react';
import type { SearchInput, Units } from '../../types/weather.ts';
import styles from './SearchBar.module.css';
import SelectUnits from '../SelectUnits/SelectUnits.tsx';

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
    <form onSubmit={handleSubmit} className={styles.form}>
      <div>
        <input
          type="text"
          aria-label="Input query"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={`${styles.input} ${err === '' ? '' : styles.inputErr}`}
        />
        {err !== '' && (
          <p role="alert" className={styles.errorMsg}>
            {err}
          </p>
        )}
      </div>
      <button type="submit" className={styles.btnSearch}>
        Search
      </button>
      <SelectUnits unit={unit} setUnit={setUnit} />
    </form>
  );
}
