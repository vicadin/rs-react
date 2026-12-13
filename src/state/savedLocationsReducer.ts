import type {
  LocationWeatherResult,
  SavedLocation,
  SavedLocationStatus,
  WeatherData,
} from '../types/weather.ts';

export type SavedLocationsAction =
  | {
      type: 'ADD_LOCATION';
      payload: LocationWeatherResult;
      timestamp: string;
    }
  | {
      type: 'REMOVE_LOCATION';
      id: string;
    }
  | {
      type: 'REFRESH_START';
      id: string;
      requestId?: number;
    }
  | {
      type: 'REFRESH_SUCCESS';
      id: string;
      weather: WeatherData;
      timestamp: string;
      requestId?: number;
    }
  | {
      type: 'REFRESH_ERROR';
      id: string;
      error: string;
      requestId?: number;
    };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidWeatherData(value: unknown): value is WeatherData {
  if (!isPlainObject(value)) {
    return false;
  }

  return (
    typeof value.temperature === 'number' &&
    Number.isFinite(value.temperature) &&
    typeof value.apparentTemperature === 'number' &&
    Number.isFinite(value.apparentTemperature) &&
    typeof value.humidity === 'number' &&
    Number.isFinite(value.humidity) &&
    typeof value.windSpeed === 'number' &&
    Number.isFinite(value.windSpeed) &&
    typeof value.pressure === 'number' &&
    Number.isFinite(value.pressure) &&
    typeof value.cloudCover === 'number' &&
    Number.isFinite(value.cloudCover) &&
    typeof value.precipitation === 'number' &&
    Number.isFinite(value.precipitation) &&
    typeof value.weatherCode === 'number' &&
    Number.isFinite(value.weatherCode) &&
    typeof value.conditionLabel === 'string' &&
    typeof value.isDay === 'boolean' &&
    typeof value.observedAt === 'string'
  );
}

function normalizeStatusOnRestore(rawStatus: unknown): SavedLocationStatus {
  if (rawStatus === 'success') {
    return 'success';
  }
  return 'idle';
}

function parseSavedLocation(item: unknown): SavedLocation | null {
  if (!isPlainObject(item)) {
    return null;
  }

  if (
    typeof item.id !== 'string' ||
    item.id.length === 0 ||
    typeof item.name !== 'string' ||
    item.name.length === 0 ||
    typeof item.country !== 'string' ||
    typeof item.latitude !== 'number' ||
    !Number.isFinite(item.latitude) ||
    typeof item.longitude !== 'number' ||
    !Number.isFinite(item.longitude) ||
    (item.unit !== 'metric' && item.unit !== 'imperial')
  ) {
    return null;
  }

  return {
    id: item.id,
    name: item.name,
    country: item.country,
    admin1: typeof item.admin1 === 'string' ? item.admin1 : undefined,
    latitude: item.latitude,
    longitude: item.longitude,
    unit: item.unit,
    weather: isValidWeatherData(item.weather) ? item.weather : null,
    lastUpdated: typeof item.lastUpdated === 'string' ? item.lastUpdated : null,
    status: normalizeStatusOnRestore(item.status),
    error: null,
  };
}

export function sanitizeSavedLocations(raw: unknown): SavedLocation[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const seenIds = new Set<string>();
  const sanitized: SavedLocation[] = [];

  for (const item of raw) {
    const parsed = parseSavedLocation(item);
    if (parsed && !seenIds.has(parsed.id)) {
      seenIds.add(parsed.id);
      sanitized.push(parsed);
    }
  }

  return sanitized;
}

function addOrUpdateLocation(
  state: SavedLocation[],
  payload: LocationWeatherResult,
  timestamp: string,
): SavedLocation[] {
  const existingIndex = state.findIndex((location) => location.id === payload.id);
  const nextEntry: SavedLocation = {
    id: payload.id,
    name: payload.name,
    country: payload.country,
    admin1: payload.admin1,
    latitude: payload.latitude,
    longitude: payload.longitude,
    unit: payload.unit,
    weather: payload.weather,
    lastUpdated: timestamp,
    status: 'success',
    error: null,
  };

  if (existingIndex === -1) {
    return [nextEntry, ...state];
  }

  return state.map((location, index) => (index === existingIndex ? nextEntry : location));
}

function updateLocationOnStart(
  location: SavedLocation,
  requestId: number | undefined,
): SavedLocation {
  return {
    ...location,
    status: 'loading',
    error: null,
    activeRequestId: requestId,
  };
}

function updateLocationOnSuccess(
  location: SavedLocation,
  weather: WeatherData,
  timestamp: string,
  requestId: number | undefined,
): SavedLocation {
  if (requestId !== undefined && location.activeRequestId !== requestId) {
    return location;
  }

  return {
    ...location,
    weather,
    lastUpdated: timestamp,
    status: 'success',
    error: null,
    activeRequestId: undefined,
  };
}

function updateLocationOnError(
  location: SavedLocation,
  error: string,
  requestId: number | undefined,
): SavedLocation {
  if (requestId !== undefined && location.activeRequestId !== requestId) {
    return location;
  }

  return {
    ...location,
    status: 'error',
    error,
    activeRequestId: undefined,
  };
}

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'ADD_LOCATION':
      return addOrUpdateLocation(state, action.payload, action.timestamp);
    case 'REMOVE_LOCATION':
      return state.filter((location) => location.id !== action.id);
    case 'REFRESH_START':
      return state.map((loc) =>
        loc.id === action.id ? updateLocationOnStart(loc, action.requestId) : loc,
      );
    case 'REFRESH_SUCCESS':
      return state.map((loc) =>
        loc.id === action.id
          ? updateLocationOnSuccess(loc, action.weather, action.timestamp, action.requestId)
          : loc,
      );
    case 'REFRESH_ERROR':
      return state.map((loc) =>
        loc.id === action.id ? updateLocationOnError(loc, action.error, action.requestId) : loc,
      );
    default:
      return state;
  }
}
