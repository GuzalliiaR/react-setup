import { useState, type SubmitEvent } from 'react';
import { useSearchParams } from 'react-router';

export default function SearchInput() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlSearch = searchParams.get('search') ?? '';

  const [inputValue, setInputValue] = useState(urlSearch);
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);

  if (urlSearch !== prevUrlSearch) {
    setInputValue(urlSearch);
    setPrevUrlSearch(urlSearch);
  }

  const handleSubmitForm = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    setSearchParams((prevParams) => {
      const newSearchParams = new URLSearchParams(prevParams);

      if (inputValue.trim() === '') {
        newSearchParams.delete('search');
      } else {
        newSearchParams.set('search', inputValue.trim());
      }

      newSearchParams.set('page', '1');
      return newSearchParams;
    });
  };

  return (
    <search>
      <form onSubmit={handleSubmitForm}>
        <input
          aria-label="Search input"
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>
    </search>
  );
}
