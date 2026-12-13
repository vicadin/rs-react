export type TemperatureUnit = 'metric' | 'imperial';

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
