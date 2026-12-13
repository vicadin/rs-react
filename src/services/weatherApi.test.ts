import { afterEach, expect, it, vi } from 'vitest';
import {
  buildLocationId,
  describeWeatherCode,
  fetchWeatherByCoordinates,
  formatPrecipitationUnit,
  formatTemperatureUnit,
  formatWindSpeedUnit,
  searchCityWeather,
} from './weatherApi.ts';

function createJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function createLondonGeoResponse(): Response {
  return createJsonResponse({
    results: [
      {
        id: 2643743,
        name: 'London',
        latitude: 51.50853,
        longitude: -0.12574,
        country: 'United Kingdom',
        admin1: 'England',
      },
    ],
  });
}

function createLondonForecastResponse(): Response {
  return createJsonResponse({
    current: {
      time: '2026-04-06T12:00',
      temperature_2m: 14.36,
      relative_humidity_2m: 67.8,
      apparent_temperature: 13.12,
      is_day: 1,
      precipitation: 0.24,
      weather_code: 2,
      cloud_cover: 42.3,
      surface_pressure: 1015.6,
      wind_speed_10m: 18.44,
    },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

it('searches a city in metric units and normalizes forecast telemetry', async () => {
  const fetchSpy = vi
    .spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(createLondonGeoResponse())
    .mockResolvedValueOnce(createLondonForecastResponse());

  const controller = new AbortController();
  const result = await searchCityWeather('  London ', 'metric', controller.signal);

  expect(fetchSpy).toHaveBeenCalledTimes(2);
  expect(String(fetchSpy.mock.calls[0]?.[0])).toContain('name=London');
  const forecastUrl = String(fetchSpy.mock.calls[1]?.[0]);
  expect(forecastUrl).toContain('temperature_unit=celsius');
  expect(forecastUrl).toContain('wind_speed_unit=kmh');
  expect(forecastUrl).toContain('precipitation_unit=mm');
  expect(fetchSpy.mock.calls[0]?.[1]?.signal).toBe(controller.signal);
  expect(fetchSpy.mock.calls[1]?.[1]?.signal).toBe(controller.signal);

  expect(result).toEqual({
    id: '51.5085_-0.1257_metric',
    name: 'London',
    country: 'United Kingdom',
    admin1: 'England',
    latitude: 51.50853,
    longitude: -0.12574,
    unit: 'metric',
    weather: {
      temperature: 14.4,
      apparentTemperature: 13.1,
      humidity: 68,
      windSpeed: 18.4,
      pressure: 1016,
      cloudCover: 42,
      precipitation: 0.2,
      weatherCode: 2,
      conditionLabel: 'Partly cloudy',
      isDay: true,
      observedAt: '2026-04-06T12:00',
    },
  });
});

it('requests imperial parameters and preserves unit when searching', async () => {
  const fetchSpy = vi
    .spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(
      createJsonResponse({
        results: [
          {
            id: 5128581,
            name: 'New York',
            latitude: 40.71427,
            longitude: -74.00597,
            country: 'United States',
          },
        ],
      }),
    )
    .mockResolvedValueOnce(
      createJsonResponse({
        current: {
          time: '2026-04-06T07:00',
          temperature_2m: 58.2,
          relative_humidity_2m: 55,
          apparent_temperature: 56.1,
          is_day: 0,
          precipitation: 0,
          weather_code: 0,
          cloud_cover: 10,
          surface_pressure: 1020,
          wind_speed_10m: 9.7,
        },
      }),
    );

  const result = await searchCityWeather('New York', 'imperial');
  const forecastUrl = String(fetchSpy.mock.calls[1]?.[0]);

  expect(forecastUrl).toContain('temperature_unit=fahrenheit');
  expect(forecastUrl).toContain('wind_speed_unit=mph');
  expect(forecastUrl).toContain('precipitation_unit=inch');
  expect(result.unit).toBe('imperial');
  expect(result.id).toBe('40.7143_-74.0060_imperial');
  expect(result.weather.isDay).toBe(false);
  expect(result.weather.conditionLabel).toBe('Clear sky');
});

it('rejects empty city queries before calling fetch', async () => {
  const fetchSpy = vi.spyOn(globalThis, 'fetch');

  await expect(searchCityWeather('   ', 'metric')).rejects.toThrow(/enter a city name to search/iu);
  expect(fetchSpy).not.toHaveBeenCalled();
});

it('throws readable errors when geocoding returns no matches or malformed payloads', async () => {
  vi.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(createJsonResponse({ results: [] }))
    .mockResolvedValueOnce(createJsonResponse(['unexpected-array']));

  await expect(searchCityWeather('Atlantis', 'metric')).rejects.toThrow(
    /no city found matching "Atlantis"/iu,
  );
  await expect(searchCityWeather('Paris', 'metric')).rejects.toThrow(/unexpected response/iu);
});

it('throws readable errors on HTTP failures and non-finite forecast payloads', async () => {
  vi.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(new Response(null, { status: 500 }))
    .mockResolvedValueOnce(
      createJsonResponse({
        current: {
          time: '2026-04-06T12:00',
          temperature_2m: Number.NaN,
        },
      }),
    );

  await expect(searchCityWeather('Tokyo', 'metric')).rejects.toThrow(/HTTP 503/u);
  await expect(
    fetchWeatherByCoordinates({ latitude: 35.68, longitude: 139.69, unit: 'metric' }),
  ).rejects.toThrow(/HTTP 500/u);
  await expect(
    fetchWeatherByCoordinates({ latitude: 35.68, longitude: 139.69, unit: 'metric' }),
  ).rejects.toThrow(/unavailable/iu);
});

it('formats unit labels, location ids, and weather codes cleanly', () => {
  expect(formatTemperatureUnit('metric')).toBe('°C');
  expect(formatTemperatureUnit('imperial')).toBe('°F');
  expect(formatWindSpeedUnit('metric')).toBe('km/h');
  expect(formatWindSpeedUnit('imperial')).toBe('mph');
  expect(formatPrecipitationUnit('metric')).toBe('mm');
  expect(formatPrecipitationUnit('imperial')).toBe('in');
  expect(buildLocationId(48.85661, 2.35222, 'metric')).toBe('48.8566_2.3522_metric');
  expect(describeWeatherCode(95)).toBe('Thunderstorm');
  expect(describeWeatherCode(999)).toBe('Variable conditions');
});
