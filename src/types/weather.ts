export type TemperatureUnit = 'metric' | 'imperial';

export type SavedLocationStatus = 'idle' | 'loading' | 'success' | 'error';

export interface WeatherData {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  pressure: number;
  cloudCover: number;
  precipitation: number;
  weatherCode: number;
  conditionLabel: string;
  isDay: boolean;
  observedAt: string;
}

export interface LocationWeatherResult {
  id: string;
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  unit: TemperatureUnit;
  weather: WeatherData;
}

export interface SavedLocation {
  id: string;
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  unit: TemperatureUnit;
  weather: WeatherData | null;
  lastUpdated: string | null;
  status: SavedLocationStatus;
  error: string | null;
  activeRequestId?: number;
}

export interface SearchRequest {
  query: string;
  unit: TemperatureUnit;
  requestId: number;
}
