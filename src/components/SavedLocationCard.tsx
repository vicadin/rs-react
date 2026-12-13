import { useEffect, useRef, useState } from 'react';
import {
  fetchWeatherByCoordinates,
  formatTemperatureUnit,
  formatWindSpeedUnit,
} from '../services/weatherApi.ts';
import type { SavedLocation, WeatherData } from '../types/weather.ts';
import { WeatherIcon } from './WeatherIcon.tsx';

export interface SavedLocationCardProps {
  location: SavedLocation;
  onRemove: (id: string) => void;
  onRefreshStart: (id: string, requestId: number) => void;
  onRefreshSuccess: (id: string, weather: WeatherData, requestId: number) => void;
  onRefreshError: (id: string, error: string, requestId: number) => void;
}

function RefreshGlyph({ spinning }: { spinning: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`h-3.5 w-3.5 ${spinning ? 'animate-spin' : ''}`}
    >
      <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
    </svg>
  );
}

function RemoveGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-3.5 w-3.5"
    >
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    </svg>
  );
}

function formatUpdatedLabel(isoTimestamp: string | null): string {
  if (!isoTimestamp) {
    return 'Cached snapshot';
  }
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) {
    return 'Cached snapshot';
  }
  return `Updated ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
}

function SavedCardHeader({
  location,
  isRefreshing,
  onRefresh,
  onRemove,
}: {
  location: SavedLocation;
  isRefreshing: boolean;
  onRefresh: () => void;
  onRemove: () => void;
}) {
  const subtitle = location.admin1 ? `${location.admin1}, ${location.country}` : location.country;

  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="truncate text-base font-semibold text-slate-900">{location.name}</h3>
        <p className="mt-0.5 truncate text-xs text-slate-500">
          {subtitle} · {location.unit === 'metric' ? 'Metric' : 'Imperial'}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          aria-label={`Refresh weather for ${location.name}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
        >
          <RefreshGlyph spinning={isRefreshing} />
          <span>{isRefreshing ? 'Refreshing' : 'Refresh'}</span>
        </button>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${location.name}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
        >
          <RemoveGlyph />
        </button>
      </div>
    </div>
  );
}

function SavedCardWeather({ location }: { location: SavedLocation }) {
  const weather = location.weather;
  if (!weather) {
    return (
      <p className="mt-4 text-xs text-slate-500">
        No cached telemetry yet. Trigger Refresh to load live conditions.
      </p>
    );
  }

  return (
    <div className="mt-4 flex items-end justify-between gap-4 border-t border-slate-100 pt-3.5">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-sky-600">
          <WeatherIcon code={weather.weatherCode} isDay={weather.isDay} className="h-5 w-5" />
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {weather.temperature}
            {formatTemperatureUnit(location.unit)}
          </p>
          <p className="text-xs text-slate-500">{weather.conditionLabel}</p>
        </div>
      </div>
      <div className="text-right font-mono text-xs text-slate-600 tabular-nums">
        <p>
          {weather.windSpeed} {formatWindSpeedUnit(location.unit)}
        </p>
        <p className="mt-0.5 text-slate-500">{weather.humidity}% RH</p>
      </div>
    </div>
  );
}

function SavedCardFooter({
  location,
  isRefreshing,
}: {
  location: SavedLocation;
  isRefreshing: boolean;
}) {
  return (
    <div className="mt-3 flex items-center justify-between gap-2 text-xs text-slate-500">
      <span>{isRefreshing ? 'Refreshing...' : formatUpdatedLabel(location.lastUpdated)}</span>
      {location.status === 'error' && location.error ? (
        <span role="alert" className="font-medium text-rose-600">
          {location.error}
        </span>
      ) : null}
    </div>
  );
}

function useLocationRefresh(props: SavedLocationCardProps) {
  const { location, onRefreshStart, onRefreshSuccess, onRefreshError } = props;
  const [refreshNonce, setRefreshNonce] = useState(0);
  const handlersRef = useRef({ onRefreshStart, onRefreshSuccess, onRefreshError });

  useEffect(() => {
    handlersRef.current = { onRefreshStart, onRefreshSuccess, onRefreshError };
  }, [onRefreshStart, onRefreshSuccess, onRefreshError]);

  useEffect(() => {
    if (refreshNonce === 0) {
      return;
    }

    const controller = new AbortController();
    let cancelled = false;
    handlersRef.current.onRefreshStart(location.id, refreshNonce);

    fetchWeatherByCoordinates({
      latitude: location.latitude,
      longitude: location.longitude,
      unit: location.unit,
      signal: controller.signal,
    })
      .then((weather) => {
        if (!cancelled) {
          handlersRef.current.onRefreshSuccess(location.id, weather, refreshNonce);
        }
      })
      .catch((error: unknown) => {
        if (cancelled || controller.signal.aborted) {
          return;
        }
        const message =
          error instanceof Error ? error.message : 'Unable to refresh weather right now.';
        handlersRef.current.onRefreshError(location.id, message, refreshNonce);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [refreshNonce, location.id, location.latitude, location.longitude, location.unit]);

  return () => setRefreshNonce((prev) => prev + 1);
}

export function SavedLocationCard(props: SavedLocationCardProps) {
  const { location, onRemove } = props;
  const triggerRefresh = useLocationRefresh(props);
  const isRefreshing = location.status === 'loading';

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300">
      <SavedCardHeader
        location={location}
        isRefreshing={isRefreshing}
        onRefresh={triggerRefresh}
        onRemove={() => onRemove(location.id)}
      />
      <SavedCardWeather location={location} />
      <SavedCardFooter location={location} isRefreshing={isRefreshing} />
    </article>
  );
}
