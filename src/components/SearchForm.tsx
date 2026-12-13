import { useState, type FormEvent } from 'react';
import type { TemperatureUnit } from '../types/weather.ts';

interface SearchFormProps {
  initialQuery?: string;
  initialUnit?: TemperatureUnit;
  isLoading: boolean;
  onSearch: (query: string, unit: TemperatureUnit) => void;
}

interface UnitSelectorProps {
  unit: TemperatureUnit;
  onChange: (unit: TemperatureUnit) => void;
}

interface CityInputFieldProps {
  query: string;
  hasError: boolean;
  onQueryChange: (value: string) => void;
}

function SearchMagnifierIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function CityInputField({ query, hasError, onQueryChange }: CityInputFieldProps) {
  return (
    <div className="flex-1">
      <label htmlFor="city-search-input" className="block text-xs font-medium text-slate-600">
        City or region
      </label>
      <div className="relative mt-1.5">
        <SearchMagnifierIcon />
        <input
          id="city-search-input"
          type="text"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search city (e.g., Tokyo, Reykjavik, Chicago)"
          aria-invalid={hasError ? 'true' : 'false'}
          aria-describedby={hasError ? 'city-search-error' : undefined}
          className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50/70 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-sky-600 focus:bg-white focus:outline-none"
        />
      </div>
    </div>
  );
}

function UnitSelector({ unit, onChange }: UnitSelectorProps) {
  return (
    <div>
      <span id="unit-selector-label" className="block text-xs font-medium text-slate-600">
        Measurement system
      </span>
      <fieldset
        aria-labelledby="unit-selector-label"
        className="mt-1.5 inline-flex h-11 items-center rounded-lg border border-slate-200 bg-slate-100 p-1"
      >
        <button
          type="button"
          onClick={() => onChange('metric')}
          aria-pressed={unit === 'metric'}
          className={`h-9 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            unit === 'metric'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Metric (°C, km/h)
        </button>
        <button
          type="button"
          onClick={() => onChange('imperial')}
          aria-pressed={unit === 'imperial'}
          className={`h-9 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            unit === 'imperial'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Imperial (°F, mph)
        </button>
      </fieldset>
    </div>
  );
}

function SearchSubmitButton({ isLoading }: { isLoading: boolean }) {
  return (
    <button
      type="submit"
      disabled={isLoading}
      className="inline-flex h-11 items-center justify-center rounded-lg bg-sky-600 px-5 text-sm font-medium text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap shrink-0"
    >
      {isLoading ? 'Searching...' : 'Get Weather'}
    </button>
  );
}

function SearchErrorMessage({ message }: { message: string | null }) {
  if (!message) {
    return null;
  }

  return (
    <p id="city-search-error" role="alert" className="mt-2.5 text-xs font-medium text-rose-600">
      {message}
    </p>
  );
}

export function SearchForm(props: SearchFormProps) {
  const { initialQuery = '', initialUnit = 'metric', isLoading, onSearch } = props;
  const [query, setQuery] = useState(initialQuery);
  const [unit, setUnit] = useState<TemperatureUnit>(initialUnit);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setValidationError('Please enter a city name before searching.');
      return;
    }
    setValidationError(null);
    onSearch(trimmed, unit);
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    if (validationError) {
      setValidationError(null);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="City weather search"
      className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-end">
        <CityInputField
          query={query}
          hasError={Boolean(validationError)}
          onQueryChange={handleQueryChange}
        />
        <UnitSelector unit={unit} onChange={setUnit} />
        <SearchSubmitButton isLoading={isLoading} />
      </div>
      <SearchErrorMessage message={validationError} />
    </form>
  );
}
