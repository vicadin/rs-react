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
      className={saved ? 'h-4 w-4 text-sky-600' : 'h-4 w-4'}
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
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
      <div>
        <h2 id="current-weather-heading" className="text-base font-semibold text-slate-900">
          Current Observation
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Active search result with preserved search units
        </p>
      </div>
      {result ? (
        <button
          type="button"
          onClick={() => onSave(result)}
          disabled={isLoading}
          className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
            isSaved
              ? 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              : 'bg-slate-900 text-white hover:bg-slate-800'
          }`}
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
    <output aria-live="polite" className="block py-8">
      <div className="h-5 w-40 animate-pulse rounded bg-slate-200" />
      <div className="mt-2 h-3.5 w-56 animate-pulse rounded bg-slate-100" />
      <div className="mt-8 h-14 w-36 animate-pulse rounded bg-slate-200" />
      <div className="mt-8 grid grid-cols-2 gap-4 border-t border-slate-100 pt-6">
        <div className="h-12 animate-pulse rounded bg-slate-100" />
        <div className="h-12 animate-pulse rounded bg-slate-100" />
        <div className="h-12 animate-pulse rounded bg-slate-100" />
        <div className="h-12 animate-pulse rounded bg-slate-100" />
      </div>
      <p className="sr-only">Loading current weather...</p>
    </output>
  );
}

function CurrentObservationMetrics({ result }: { result: LocationWeatherResult }) {
  const tempUnit = formatTemperatureUnit(result.unit);
  const windUnit = formatWindSpeedUnit(result.unit);
  const precipUnit = formatPrecipitationUnit(result.unit);

  return (
    <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-slate-100 pt-6">
      <div>
        <dt className="text-xs text-slate-500">Feels like</dt>
        <dd className="mt-1 font-mono text-base font-medium text-slate-900 tabular-nums">
          {result.weather.apparentTemperature}
          {tempUnit}
        </dd>
      </div>
      <div>
        <dt className="text-xs text-slate-500">Wind speed</dt>
        <dd className="mt-1 font-mono text-base font-medium text-slate-900 tabular-nums">
          {result.weather.windSpeed} {windUnit}
        </dd>
      </div>
      <div>
        <dt className="text-xs text-slate-500">Humidity</dt>
        <dd className="mt-1 font-mono text-base font-medium text-slate-900 tabular-nums">
          {result.weather.humidity}%
        </dd>
      </div>
      <div>
        <dt className="text-xs text-slate-500">Surface pressure</dt>
        <dd className="mt-1 font-mono text-base font-medium text-slate-900 tabular-nums">
          {result.weather.pressure} hPa
        </dd>
      </div>
      <div>
        <dt className="text-xs text-slate-500">Cloud cover</dt>
        <dd className="mt-1 font-mono text-base font-medium text-slate-900 tabular-nums">
          {result.weather.cloudCover}%
        </dd>
      </div>
      <div>
        <dt className="text-xs text-slate-500">Precipitation</dt>
        <dd className="mt-1 font-mono text-base font-medium text-slate-900 tabular-nums">
          {result.weather.precipitation} {precipUnit}
        </dd>
      </div>
    </dl>
  );
}

function CurrentObservationDetails({ result }: { result: LocationWeatherResult }) {
  const locationLabel = result.admin1 ? `${result.admin1}, ${result.country}` : result.country;

  return (
    <div className="pt-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-2xl font-bold tracking-tight text-slate-900 text-balance">
            {result.name}
          </h3>
          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
            <span>{locationLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {result.latitude.toFixed(2)}°, {result.longitude.toFixed(2)}°
            </span>
            <span aria-hidden="true">·</span>
            <span>{result.unit === 'metric' ? 'Metric' : 'Imperial'}</span>
          </p>
        </div>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-sky-600">
          <WeatherIcon
            code={result.weather.weatherCode}
            isDay={result.weather.isDay}
            className="h-6 w-6"
          />
        </div>
      </div>

      <div className="mt-6 flex items-baseline gap-3">
        <span className="font-mono text-5xl font-semibold tracking-tight text-slate-900 tabular-nums">
          {result.weather.temperature}
          {formatTemperatureUnit(result.unit)}
        </span>
        <span className="text-sm font-medium text-slate-600">{result.weather.conditionLabel}</span>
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
    <section
      id="current-weather"
      aria-labelledby="current-weather-heading"
      className="rounded-xl border border-slate-200 bg-white p-6"
    >
      <CurrentObservationHeader
        result={result}
        isLoading={isLoading}
        isSaved={isSaved}
        onSave={onSave}
      />

      {isLoading ? <CurrentObservationLoading /> : null}

      {!isLoading && error ? (
        <div role="alert" className="mt-5 rounded-lg border border-rose-200 bg-rose-50/70 p-4">
          <p className="text-sm font-medium text-rose-800">Unable to load weather</p>
          <p className="mt-1 text-sm text-rose-700">{error}</p>
        </div>
      ) : null}

      {!isLoading && !error && !result ? (
        <div className="py-10 text-center">
          <p className="text-sm font-medium text-slate-700">No city selected yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Search for a city above to inspect live conditions and save it to your monitor list.
          </p>
        </div>
      ) : null}

      {!isLoading && !error && result ? <CurrentObservationDetails result={result} /> : null}
    </section>
  );
}
