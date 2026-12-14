import type { LocationWeatherResult, TemperatureUnit, WeatherData } from '../types/weather.ts';

const GEOCODING_ENDPOINT = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_ENDPOINT = 'https://api.open-meteo.com/v1/forecast';

const CURRENT_FIELDS = [
  'temperature_2m',
  'relative_humidity_2m',
  'apparent_temperature',
  'is_day',
  'precipitation',
  'weather_code',
  'cloud_cover',
  'surface_pressure',
  'wind_speed_10m',
].join(',');

interface GeocodingApiResultItem {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
}

interface GeocodingApiResponse {
  results?: GeocodingApiResultItem[];
}

interface ForecastApiCurrent {
  time: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  is_day: number;
  precipitation: number;
  weather_code: number;
  cloud_cover: number;
  surface_pressure: number;
  wind_speed_10m: number;
}

interface ForecastApiResponse {
  current?: ForecastApiCurrent;
}

const WMO_WEATHER_LABELS: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  56: 'Light freezing drizzle',
  57: 'Dense freezing drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  66: 'Light freezing rain',
  67: 'Heavy freezing rain',
  71: 'Slight snowfall',
  73: 'Moderate snowfall',
  75: 'Heavy snowfall',
  77: 'Snow grains',
  80: 'Slight rain showers',
  81: 'Moderate rain showers',
  82: 'Violent rain showers',
  85: 'Slight snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with slight hail',
  99: 'Thunderstorm with heavy hail',
};

export function describeWeatherCode(code: number): string {
  return WMO_WEATHER_LABELS[code] ?? 'Variable conditions';
}

export function formatTemperatureUnit(unit: TemperatureUnit): string {
  return unit === 'metric' ? '°C' : '°F';
}

export function formatWindSpeedUnit(unit: TemperatureUnit): string {
  return unit === 'metric' ? 'km/h' : 'mph';
}

export function formatPrecipitationUnit(unit: TemperatureUnit): string {
  return unit === 'metric' ? 'mm' : 'in';
}

export function buildLocationId(
  latitude: number,
  longitude: number,
  unit: TemperatureUnit,
): string {
  return `${latitude.toFixed(4)}_${longitude.toFixed(4)}_${unit}`;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidForecastCurrent(current: unknown): current is ForecastApiCurrent {
  if (!isPlainObject(current)) {
    return false;
  }

  return (
    typeof current.time === 'string' &&
    current.time.trim().length > 0 &&
    typeof current.temperature_2m === 'number' &&
    Number.isFinite(current.temperature_2m) &&
    typeof current.apparent_temperature === 'number' &&
    Number.isFinite(current.apparent_temperature) &&
    typeof current.relative_humidity_2m === 'number' &&
    Number.isFinite(current.relative_humidity_2m) &&
    typeof current.wind_speed_10m === 'number' &&
    Number.isFinite(current.wind_speed_10m) &&
    typeof current.surface_pressure === 'number' &&
    Number.isFinite(current.surface_pressure) &&
    typeof current.cloud_cover === 'number' &&
    Number.isFinite(current.cloud_cover) &&
    typeof current.precipitation === 'number' &&
    Number.isFinite(current.precipitation) &&
    typeof current.weather_code === 'number' &&
    Number.isFinite(current.weather_code)
  );
}

function buildForecastParams(
  latitude: number,
  longitude: number,
  unit: TemperatureUnit,
): URLSearchParams {
  return new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: CURRENT_FIELDS,
    temperature_unit: unit === 'metric' ? 'celsius' : 'fahrenheit',
    wind_speed_unit: unit === 'metric' ? 'kmh' : 'mph',
    precipitation_unit: unit === 'metric' ? 'mm' : 'inch',
    timezone: 'auto',
  });
}

function mapForecastCurrent(current: ForecastApiCurrent): WeatherData {
  return {
    temperature: Math.round(current.temperature_2m * 10) / 10,
    apparentTemperature: Math.round(current.apparent_temperature * 10) / 10,
    humidity: Math.round(current.relative_humidity_2m),
    windSpeed: Math.round(current.wind_speed_10m * 10) / 10,
    pressure: Math.round(current.surface_pressure),
    cloudCover: Math.round(current.cloud_cover),
    precipitation: Math.round(current.precipitation * 10) / 10,
    weatherCode: current.weather_code,
    conditionLabel: describeWeatherCode(current.weather_code),
    isDay: current.is_day === 1,
    observedAt: current.time,
  };
}

function isValidGeocodingItem(item: unknown): item is GeocodingApiResultItem {
  return (
    isPlainObject(item) &&
    typeof item.name === 'string' &&
    typeof item.latitude === 'number' &&
    Number.isFinite(item.latitude) &&
    typeof item.longitude === 'number' &&
    Number.isFinite(item.longitude)
  );
}

async function geocodeCity(query: string, signal?: AbortSignal): Promise<GeocodingApiResultItem> {
  const geoParams = new URLSearchParams({
    name: query,
    count: '1',
    language: 'en',
    format: 'json',
  });

  const geoResponse = await fetch(`${GEOCODING_ENDPOINT}?${geoParams.toString()}`, { signal });
  if (!geoResponse.ok) {
    throw new Error(`Location lookup failed (HTTP ${geoResponse.status}).`);
  }

  const rawGeo: unknown = await geoResponse.json();
  if (!isPlainObject(rawGeo)) {
    throw new Error('Location lookup returned an unexpected response.');
  }

  const geoData = rawGeo as GeocodingApiResponse;
  if (geoData.results !== undefined && !Array.isArray(geoData.results)) {
    throw new Error('Location lookup returned an unexpected response.');
  }

  const match = geoData.results?.[0];
  if (!isValidGeocodingItem(match)) {
    throw new Error(`No city found matching "${query}". Verify the spelling and try again.`);
  }

  return match;
}

export interface FetchCoordinatesParams {
  latitude: number;
  longitude: number;
  unit: TemperatureUnit;
  signal?: AbortSignal;
}

export async function fetchWeatherByCoordinates({
  latitude,
  longitude,
  unit,
  signal,
}: FetchCoordinatesParams): Promise<WeatherData> {
  const params = buildForecastParams(latitude, longitude, unit);
  const response = await fetch(`${FORECAST_ENDPOINT}?${params.toString()}`, { signal });

  if (!response.ok) {
    throw new Error(`Weather forecast request failed (HTTP ${response.status}).`);
  }

  const rawData: unknown = await response.json();
  if (!isPlainObject(rawData)) {
    throw new Error('Weather forecast data is unavailable for this location.');
  }

  const data = rawData as ForecastApiResponse;
  if (!isValidForecastCurrent(data.current)) {
    throw new Error('Weather forecast data is unavailable for this location.');
  }

  return mapForecastCurrent(data.current);
}

export async function searchCityWeather(
  query: string,
  unit: TemperatureUnit,
  signal?: AbortSignal,
): Promise<LocationWeatherResult> {
  const trimmed = query.trim();
  if (!trimmed) {
    throw new Error('Enter a city name to search for current weather.');
  }

  const match = await geocodeCity(trimmed, signal);
  const weather = await fetchWeatherByCoordinates({
    latitude: match.latitude,
    longitude: match.longitude,
    unit,
    signal,
  });

  return {
    id: buildLocationId(match.latitude, match.longitude, unit),
    name: match.name,
    country: typeof match.country === 'string' && match.country ? match.country : 'Unknown',
    admin1: typeof match.admin1 === 'string' ? match.admin1 : undefined,
    latitude: match.latitude,
    longitude: match.longitude,
    unit,
    weather,
  };
}
