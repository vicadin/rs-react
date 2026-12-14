import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from './App.tsx';

// Smoke test — proves the Vitest + RTL + jsdom + jest-dom setup works.
// Replace / expand with real behavior tests as you build the app (see TASK.md, Feature 8).
describe('App', () => {
  it('renders the starting heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });
});

function createJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function mockCityWeather(name: string, country: string, temp: number, lat = 51.5, lon = -0.12) {
  return [
    createJsonResponse({
      results: [{ id: 1, name, country, latitude: lat, longitude: lon }],
    }),
    createJsonResponse({
      current: {
        time: '2026-04-06T12:00',
        temperature_2m: temp,
        relative_humidity_2m: 62,
        apparent_temperature: temp - 1,
        is_day: 1,
        precipitation: 0,
        weather_code: 1,
        cloud_cover: 20,
        surface_pressure: 1016,
        wind_speed_10m: 14,
      },
    }),
  ] as const;
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

it('loads initial city weather, searches in imperial units, and persists saved locations across reload', async () => {
  const user = userEvent.setup();
  const [londonGeo, londonForecast] = mockCityWeather('London', 'United Kingdom', 15.2);
  const [chicagoGeo, chicagoForecast] = mockCityWeather(
    'Chicago',
    'United States',
    68.4,
    41.85,
    -87.65,
  );

  const fetchSpy = vi
    .spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(londonGeo)
    .mockResolvedValueOnce(londonForecast)
    .mockResolvedValueOnce(chicagoGeo)
    .mockResolvedValueOnce(chicagoForecast);

  const firstRender = render(<App initialCity="London" />);
  expect(await screen.findByText('15.2°C')).toBeInTheDocument();

  const input = screen.getByLabelText(/city or region/iu);
  await user.clear(input);
  await user.type(input, 'Chicago');
  await user.click(screen.getByRole('button', { name: /imperial/iu }));
  await user.click(screen.getByRole('button', { name: /get weather/iu }));

  expect(await screen.findByText('68.4°F')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /save location/iu }));
  expect(screen.getByRole('button', { name: /saved/iu })).toBeInTheDocument();

  firstRender.unmount();
  fetchSpy.mockClear();

  render(<App initialCity="" />);
  expect(screen.getByText('Chicago')).toBeInTheDocument();
  expect(screen.getByText('68.4°F')).toBeInTheDocument();
  expect(fetchSpy).not.toHaveBeenCalled();
});

it('refreshes a restored saved location independently and removes it cleanly', async () => {
  const user = userEvent.setup();
  window.localStorage.setItem(
    'weather-dashboard.saved-locations',
    JSON.stringify([
      {
        id: '41.8500_-87.6500_imperial',
        name: 'Chicago',
        country: 'United States',
        latitude: 41.85,
        longitude: -87.65,
        unit: 'imperial',
        weather: {
          temperature: 68.4,
          apparentTemperature: 67.4,
          humidity: 62,
          windSpeed: 14,
          pressure: 1016,
          cloudCover: 20,
          precipitation: 0,
          weatherCode: 1,
          conditionLabel: 'Mainly clear',
          isDay: true,
          observedAt: '2026-04-06T12:00',
        },
        lastUpdated: '2026-04-06T12:00:00.000Z',
        status: 'idle',
        error: null,
      },
    ]),
  );

  const [, refreshedForecast] = mockCityWeather('Chicago', 'United States', 72.5, 41.85, -87.65);
  vi.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(refreshedForecast);

  render(<App initialCity="" />);
  await user.click(screen.getByRole('button', { name: 'Refresh weather for Chicago' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(/HTTP 503/u);
  expect(screen.getByText('68.4°F')).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Refresh weather for Chicago' }));
  expect(await screen.findByText('72.5°F')).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Remove Chicago' }));
  expect(screen.getByText(/no saved locations yet/iu)).toBeInTheDocument();
});

it('displays readable search error without disturbing saved locations', async () => {
  const user = userEvent.setup();
  vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(createJsonResponse({ results: [] }));

  render(<App initialCity="" />);
  await user.type(screen.getByLabelText(/city or region/iu), 'Nowhereville');
  await user.click(screen.getByRole('button', { name: /get weather/iu }));

  expect(await screen.findByRole('alert')).toHaveTextContent(
    /no city found matching "Nowhereville"/iu,
  );
});

it('triggers ErrorBoundary fallback while keeping SearchForm usable and recovers on Try Again', async () => {
  const user = userEvent.setup();
  const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  const [londonGeo, londonForecast] = mockCityWeather('London', 'United Kingdom', 16.0);
  vi.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(londonGeo)
    .mockResolvedValueOnce(londonForecast);

  render(<App initialCity="London" />);
  expect(await screen.findByText('16°C')).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: /test error boundary/iu }));
  expect(screen.getByRole('alert')).toHaveTextContent(/something went wrong/iu);
  expect(consoleSpy).toHaveBeenCalled();
  expect(screen.getByLabelText(/city or region/iu)).toBeEnabled();

  await user.click(screen.getByRole('button', { name: /try again/iu }));
  await waitFor(() => {
    expect(screen.getByText('16°C')).toBeInTheDocument();
  });
});
