import { expect, it } from 'vitest';
import type { LocationWeatherResult, SavedLocation, WeatherData } from '../types/weather.ts';
import { sanitizeSavedLocations, savedLocationsReducer } from './savedLocationsReducer.ts';

function makeWeather(temperature = 15): WeatherData {
  return {
    temperature,
    apparentTemperature: temperature - 1,
    humidity: 60,
    windSpeed: 12,
    pressure: 1015,
    cloudCover: 25,
    precipitation: 0,
    weatherCode: 1,
    conditionLabel: 'Mainly clear',
    isDay: true,
    observedAt: '2026-04-06T12:00',
  };
}

function makeLocationResult(
  id: string,
  name: string,
  unit: 'metric' | 'imperial' = 'metric',
  temperature = 15,
): LocationWeatherResult {
  return {
    id,
    name,
    country: 'Country',
    latitude: 51.5,
    longitude: -0.12,
    unit,
    weather: makeWeather(temperature),
  };
}

it('adds locations immutably and updates existing entries without duplicating', () => {
  const initial: SavedLocation[] = [];
  const added = savedLocationsReducer(initial, {
    type: 'ADD_LOCATION',
    payload: makeLocationResult('london-m', 'London', 'metric', 14),
    timestamp: '2026-04-06T12:00:00.000Z',
  });

  expect(initial).toEqual([]);
  expect(added).toHaveLength(1);
  expect(added[0]?.status).toBe('success');
  expect(added[0]?.unit).toBe('metric');

  const secondCity = savedLocationsReducer(added, {
    type: 'ADD_LOCATION',
    payload: makeLocationResult('london-i', 'London', 'imperial', 57),
    timestamp: '2026-04-06T12:05:00.000Z',
  });
  expect(secondCity).toHaveLength(2);

  const updated = savedLocationsReducer(secondCity, {
    type: 'ADD_LOCATION',
    payload: makeLocationResult('london-m', 'London', 'metric', 19),
    timestamp: '2026-04-06T12:10:00.000Z',
  });

  expect(updated).toHaveLength(2);
  expect(updated[1]?.weather?.temperature).toBe(19);
  expect(updated[1]?.lastUpdated).toBe('2026-04-06T12:10:00.000Z');
});

it('removes only the location with the matching id', () => {
  const state = [
    ...savedLocationsReducer([], {
      type: 'ADD_LOCATION',
      payload: makeLocationResult('a', 'Alpha'),
      timestamp: 't1',
    }),
    ...savedLocationsReducer([], {
      type: 'ADD_LOCATION',
      payload: makeLocationResult('b', 'Beta'),
      timestamp: 't2',
    }),
  ];

  const afterRemove = savedLocationsReducer(state, { type: 'REMOVE_LOCATION', id: 'a' });
  expect(afterRemove.map((item) => item.id)).toEqual(['b']);
});

it('tracks per-location refresh status independently and preserves cached weather on error', () => {
  const withAlpha = savedLocationsReducer([], {
    type: 'ADD_LOCATION',
    payload: makeLocationResult('a', 'Alpha', 'metric', 12),
    timestamp: 't1',
  });
  const base = savedLocationsReducer(withAlpha, {
    type: 'ADD_LOCATION',
    payload: makeLocationResult('b', 'Beta', 'imperial', 68),
    timestamp: 't2',
  });

  const loadingB = savedLocationsReducer(base, {
    type: 'REFRESH_START',
    id: 'b',
    requestId: 10,
  });
  expect(loadingB.find((item) => item.id === 'b')?.status).toBe('loading');
  expect(loadingB.find((item) => item.id === 'a')?.status).toBe('success');

  const errorB = savedLocationsReducer(loadingB, {
    type: 'REFRESH_ERROR',
    id: 'b',
    error: 'Network timeout',
    requestId: 10,
  });
  const betaAfterError = errorB.find((item) => item.id === 'b');
  expect(betaAfterError?.status).toBe('error');
  expect(betaAfterError?.error).toBe('Network timeout');
  expect(betaAfterError?.weather?.temperature).toBe(68);
});

it('ignores stale requestId replies after a newer refresh or re-save', () => {
  const base = savedLocationsReducer([], {
    type: 'ADD_LOCATION',
    payload: makeLocationResult('a', 'Alpha', 'metric', 10),
    timestamp: 't1',
  });
  const secondStart = savedLocationsReducer(
    savedLocationsReducer(base, { type: 'REFRESH_START', id: 'a', requestId: 1 }),
    { type: 'REFRESH_START', id: 'a', requestId: 2 },
  );

  const afterStaleSuccess = savedLocationsReducer(secondStart, {
    type: 'REFRESH_SUCCESS',
    id: 'a',
    weather: makeWeather(99),
    timestamp: 'stale',
    requestId: 1,
  });
  expect(afterStaleSuccess[0]?.status).toBe('loading');
  expect(afterStaleSuccess[0]?.weather?.temperature).toBe(10);

  const afterCurrentSuccess = savedLocationsReducer(afterStaleSuccess, {
    type: 'REFRESH_SUCCESS',
    id: 'a',
    weather: makeWeather(22),
    timestamp: 'fresh',
    requestId: 2,
  });
  expect(afterCurrentSuccess[0]?.status).toBe('success');
  expect(afterCurrentSuccess[0]?.weather?.temperature).toBe(22);
  expect(afterCurrentSuccess[0]?.activeRequestId).toBeUndefined();
});

function makeRawStoredEntry(overrides: Record<string, unknown>): Record<string, unknown> {
  return {
    id: 'ok-1',
    name: 'Oslo',
    country: 'Norway',
    latitude: 59.91,
    longitude: 10.75,
    unit: 'metric',
    weather: makeWeather(4),
    lastUpdated: 't1',
    status: 'loading',
    error: 'Old error',
    ...overrides,
  };
}

it('sanitizes persisted entries, deduplicates ids, and resets transient statuses', () => {
  expect(sanitizeSavedLocations('invalid-non-array')).toEqual([]);

  const sanitized = sanitizeSavedLocations([
    null,
    makeRawStoredEntry({ id: '', name: 'EmptyId' }),
    makeRawStoredEntry({ id: 'ok-1', name: 'Oslo', status: 'loading' }),
    makeRawStoredEntry({ id: 'ok-1', name: 'DuplicateOslo', weather: null, status: 'success' }),
    makeRawStoredEntry({
      id: 'ok-2',
      name: 'Denver',
      unit: 'imperial',
      weather: { broken: true },
      status: 'error',
    }),
  ]);

  expect(sanitized).toHaveLength(2);
  expect(sanitized[0]?.name).toBe('Oslo');
  expect(sanitized[0]?.status).toBe('idle');
  expect(sanitized[0]?.error).toBeNull();
  expect(sanitized[0]?.weather?.temperature).toBe(4);
  expect(sanitized[1]?.status).toBe('idle');
  expect(sanitized[1]?.weather).toBeNull();
});
