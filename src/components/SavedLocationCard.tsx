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
      className={spinning ? 'wd-icon-sm wd-spin' : 'wd-icon-sm'}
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
      className="wd-icon-sm"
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
    <div className="wd-saved-card-header">
      <div className="wd-saved-card-info">
        <h3 className="wd-saved-card-title">{location.name}</h3>
        <p className="wd-saved-card-sub">
          {subtitle} · {location.unit === 'metric' ? 'Metric' : 'Imperial'}
        </p>
      </div>
      <div className="wd-saved-card-actions">
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          aria-label={`Refresh weather for ${location.name}`}
          className="wd-btn-refresh"
        >
          <RefreshGlyph spinning={isRefreshing} />
          <span>{isRefreshing ? 'Refreshing' : 'Refresh'}</span>
        </button>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${location.name}`}
          className="wd-btn-remove"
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
      <p className="wd-empty-text" style={{ marginTop: '1rem' }}>
        No cached telemetry yet. Trigger Refresh to load live conditions.
      </p>
    );
  }

  return (
    <div className="wd-saved-weather-row">
      <div className="wd-saved-weather-main">
        <div className="wd-saved-icon-box">
          <WeatherIcon code={weather.weatherCode} isDay={weather.isDay} className="wd-icon-lg" />
        </div>
        <div>
          <p className="wd-saved-temp wd-mono">
            {weather.temperature}
            {formatTemperatureUnit(location.unit)}
          </p>
          <p className="wd-saved-cond">{weather.conditionLabel}</p>
        </div>
      </div>
      <div className="wd-saved-right wd-mono">
        <p>
          {weather.windSpeed} {formatWindSpeedUnit(location.unit)}
        </p>
        <p className="wd-saved-rh">{weather.humidity}% RH</p>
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
    <div className="wd-saved-footer">
      <span>{isRefreshing ? 'Refreshing...' : formatUpdatedLabel(location.lastUpdated)}</span>
      {location.status === 'error' && location.error ? (
        <span role="alert" className="wd-inline-alert">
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
    <article className="wd-saved-card">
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
