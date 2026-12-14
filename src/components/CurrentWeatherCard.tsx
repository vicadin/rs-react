import {
  formatPrecipitationUnit,
  formatTemperatureUnit,
  formatWindSpeedUnit,
} from '../services/weatherApi.ts';
import type { LocationWeatherResult } from '../types/weather.ts';
import { WeatherIcon } from './WeatherIcon.tsx';

interface CurrentWeatherCardProps {
  result: LocationWeatherResult | null;
  isLoading: boolean;
  error: string | null;
  isSaved: boolean;
  onSave: (location: LocationWeatherResult) => void;
}

function BookmarkIcon({ saved }: { saved: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={saved ? 'wd-icon-md wd-icon-saved' : 'wd-icon-md'}
    >
      <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
      {saved ? <path d="m9 10 2 2 4-4" /> : null}
    </svg>
  );
}

function CurrentObservationHeader({
  result,
  isLoading,
  isSaved,
  onSave,
}: Pick<CurrentWeatherCardProps, 'result' | 'isLoading' | 'isSaved' | 'onSave'>) {
  return (
    <div className="wd-section-header">
      <div>
        <h2 id="current-weather-heading" className="wd-section-title">
          Current Observation
        </h2>
        <p className="wd-section-subtitle">Active search result with preserved search units</p>
      </div>
      {result ? (
        <button
          type="button"
          onClick={() => onSave(result)}
          disabled={isLoading}
          className={isSaved ? 'wd-save-btn wd-save-btn--saved' : 'wd-save-btn'}
        >
          <BookmarkIcon saved={isSaved} />
          {isSaved ? 'Saved' : 'Save Location'}
        </button>
      ) : null}
    </div>
  );
}

function CurrentObservationLoading() {
  return (
    <output aria-live="polite" className="wd-skeleton">
      <div className="wd-skeleton-bar" style={{ height: '1.25rem', width: '10rem' }} />
      <div
        className="wd-skeleton-bar wd-skeleton-bar--soft"
        style={{ height: '0.875rem', width: '14rem', marginTop: '0.5rem' }}
      />
      <div
        className="wd-skeleton-bar"
        style={{ height: '3.5rem', width: '9rem', marginTop: '2rem' }}
      />
      <div className="wd-skeleton-grid">
        <div className="wd-skeleton-bar wd-skeleton-bar--soft" style={{ height: '3rem' }} />
        <div className="wd-skeleton-bar wd-skeleton-bar--soft" style={{ height: '3rem' }} />
        <div className="wd-skeleton-bar wd-skeleton-bar--soft" style={{ height: '3rem' }} />
        <div className="wd-skeleton-bar wd-skeleton-bar--soft" style={{ height: '3rem' }} />
      </div>
      <p className="wd-sr-only">Loading current weather...</p>
    </output>
  );
}

function CurrentObservationMetrics({ result }: { result: LocationWeatherResult }) {
  const tempUnit = formatTemperatureUnit(result.unit);
  const windUnit = formatWindSpeedUnit(result.unit);
  const precipUnit = formatPrecipitationUnit(result.unit);

  return (
    <dl className="wd-metrics-grid">
      <div>
        <dt className="wd-metric-label">Feels like</dt>
        <dd className="wd-metric-value wd-mono">
          {result.weather.apparentTemperature}
          {tempUnit}
        </dd>
      </div>
      <div>
        <dt className="wd-metric-label">Wind speed</dt>
        <dd className="wd-metric-value wd-mono">
          {result.weather.windSpeed} {windUnit}
        </dd>
      </div>
      <div>
        <dt className="wd-metric-label">Humidity</dt>
        <dd className="wd-metric-value wd-mono">{result.weather.humidity}%</dd>
      </div>
      <div>
        <dt className="wd-metric-label">Surface pressure</dt>
        <dd className="wd-metric-value wd-mono">{result.weather.pressure} hPa</dd>
      </div>
      <div>
        <dt className="wd-metric-label">Cloud cover</dt>
        <dd className="wd-metric-value wd-mono">{result.weather.cloudCover}%</dd>
      </div>
      <div>
        <dt className="wd-metric-label">Precipitation</dt>
        <dd className="wd-metric-value wd-mono">
          {result.weather.precipitation} {precipUnit}
        </dd>
      </div>
    </dl>
  );
}

function CurrentObservationDetails({ result }: { result: LocationWeatherResult }) {
  const locationLabel = result.admin1 ? `${result.admin1}, ${result.country}` : result.country;

  return (
    <div className="wd-current-body">
      <div className="wd-current-top">
        <div>
          <h3 className="wd-city-title">{result.name}</h3>
          <p className="wd-city-meta">
            <span>{locationLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="wd-mono">
              {result.latitude.toFixed(2)}°, {result.longitude.toFixed(2)}°
            </span>
            <span aria-hidden="true">·</span>
            <span>{result.unit === 'metric' ? 'Metric' : 'Imperial'}</span>
          </p>
        </div>
        <div className="wd-weather-badge">
          <WeatherIcon
            code={result.weather.weatherCode}
            isDay={result.weather.isDay}
            className="wd-icon-xl"
          />
        </div>
      </div>

      <div className="wd-temp-row">
        <span className="wd-temp-value wd-mono">
          {result.weather.temperature}
          {formatTemperatureUnit(result.unit)}
        </span>
        <span className="wd-condition-label">{result.weather.conditionLabel}</span>
      </div>

      <CurrentObservationMetrics result={result} />
    </div>
  );
}

export function CurrentWeatherCard({
  result,
  isLoading,
  error,
  isSaved,
  onSave,
}: CurrentWeatherCardProps) {
  return (
    <section id="current-weather" aria-labelledby="current-weather-heading" className="wd-card">
      <CurrentObservationHeader
        result={result}
        isLoading={isLoading}
        isSaved={isSaved}
        onSave={onSave}
      />

      {isLoading ? <CurrentObservationLoading /> : null}

      {!isLoading && error ? (
        <div role="alert" className="wd-alert-box">
          <p className="wd-alert-title">Unable to load weather</p>
          <p className="wd-alert-text">{error}</p>
        </div>
      ) : null}

      {!isLoading && !error && !result ? (
        <div className="wd-empty-box">
          <p className="wd-empty-title">No city selected yet</p>
          <p className="wd-empty-text">
            Search for a city above to inspect live conditions and save it to your monitor list.
          </p>
        </div>
      ) : null}

      {!isLoading && !error && result ? <CurrentObservationDetails result={result} /> : null}
    </section>
  );
}
