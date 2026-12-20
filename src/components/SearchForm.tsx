import { useState } from 'react';
import type { FormEvent } from 'react';

interface SearchFormProps {
  value: string;
  onSubmitSearch: (nextSearch: string) => void;
}

function ClearSearchButton({ onClear }: { onClear: () => void }) {
  return (
    <button type="button" className="search-clear-btn" aria-label="Clear search" onClick={onClear}>
      <span aria-hidden="true">&times;</span>
    </button>
  );
}

export function SearchForm({ value, onSubmitSearch }: SearchFormProps) {
  const [inputValue, setInputValue] = useState(value);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = inputValue.trim();
    if (trimmed !== value) onSubmitSearch(trimmed);
  };

  const handleClear = () => {
    setInputValue('');
    if (value !== '') onSubmitSearch('');
  };

  return (
    <search>
      <form className="search-form" onSubmit={handleSubmit}>
        <label htmlFor="character-search" className="sr-only">
          Search characters by name
        </label>
        <div className="search-input-wrap">
          <input
            id="character-search"
            type="search"
            className="search-input"
            placeholder="Search characters (e.g. Rick)"
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
          />
          {inputValue.length > 0 ? <ClearSearchButton onClear={handleClear} /> : null}
        </div>
        <button type="submit" className="btn btn-primary">
          Search
        </button>
      </form>
    </search>
  );
}
