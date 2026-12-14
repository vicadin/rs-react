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
      className="wd-icon-search"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function CityInputField({ query, hasError, onQueryChange }: CityInputFieldProps) {
  return (
    <div className="wd-field-grow">
      <label htmlFor="city-search-input" className="wd-field-label">
        City or region
      </label>
      <div className="wd-input-wrap">
        <SearchMagnifierIcon />
        <input
          id="city-search-input"
          type="text"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search city (e.g., Tokyo, Reykjavik, Chicago)"
          aria-invalid={hasError ? 'true' : 'false'}
          aria-describedby={hasError ? 'city-search-error' : undefined}
          className="wd-input"
        />
      </div>
    </div>
  );
}

function UnitSelector({ unit, onChange }: UnitSelectorProps) {
  return (
    <div>
      <span id="unit-selector-label" className="wd-field-label">
        Measurement system
      </span>
      <fieldset aria-labelledby="unit-selector-label" className="wd-fieldset">
        <button
          type="button"
          onClick={() => onChange('metric')}
          aria-pressed={unit === 'metric'}
          className={unit === 'metric' ? 'wd-unit-btn wd-unit-btn--active' : 'wd-unit-btn'}
        >
          Metric (°C, km/h)
        </button>
        <button
          type="button"
          onClick={() => onChange('imperial')}
          aria-pressed={unit === 'imperial'}
          className={unit === 'imperial' ? 'wd-unit-btn wd-unit-btn--active' : 'wd-unit-btn'}
        >
          Imperial (°F, mph)
        </button>
      </fieldset>
    </div>
  );
}

function SearchSubmitButton({ isLoading }: { isLoading: boolean }) {
  return (
    <button type="submit" disabled={isLoading} className="wd-submit-btn">
      {isLoading ? 'Searching...' : 'Get Weather'}
    </button>
  );
}

function SearchErrorMessage({ message }: { message: string | null }) {
  if (!message) {
    return null;
  }

  return (
    <p id="city-search-error" role="alert" className="wd-form-error">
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
    <form onSubmit={handleSubmit} noValidate aria-label="City weather search" className="wd-card">
      <div className="wd-search-row">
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
