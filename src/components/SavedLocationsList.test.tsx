import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import type { SavedLocation } from '../types/weather.ts';
import { SavedLocationsList } from './SavedLocationsList.tsx';

function makeSavedLocation(overrides: Partial<SavedLocation> = {}): SavedLocation {
  return {
    id: '51.5085_-0.1257_metric',
    name: 'London',
    country: 'United Kingdom',
    admin1: 'England',
    latitude: 51.5085,
    longitude: -0.1257,
    unit: 'metric',
    weather: {
      temperature: 14.5,
      apparentTemperature: 13.1,
      humidity: 66,
      windSpeed: 17.2,
      pressure: 1014,
      cloudCover: 40,
      precipitation: 0,
      weatherCode: 2,
      conditionLabel: 'Partly cloudy',
      isDay: true,
      observedAt: '2026-04-06T12:00',
    },
    lastUpdated: '2026-04-06T12:00:00.000Z',
    status: 'idle',
    error: null,
    ...overrides,
  };
}

function makeForecastJson(temp: number) {
  return new Response(
    JSON.stringify({
      current: {
        time: '2026-04-06T13:00',
        temperature_2m: temp,
        relative_humidity_2m: 50,
        apparent_temperature: temp - 1,
        is_day: 1,
        precipitation: 0,
        weather_code: 0,
        cloud_cover: 10,
        surface_pressure: 1018,
        wind_speed_10m: 11.2,
      },
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

it('renders empty state when there are no saved locations', () => {
  render(
    <SavedLocationsList
      locations={[]}
      onRemove={vi.fn()}
      onRefreshStart={vi.fn()}
      onRefreshSuccess={vi.fn()}
      onRefreshError={vi.fn()}
    />,
  );

  expect(screen.getByText(/no saved locations yet/iu)).toBeInTheDocument();
  expect(screen.getByText('0 cities')).toBeInTheDocument();
});

it('preserves each city unit and removes only the selected city', async () => {
  const user = userEvent.setup();
  const onRemove = vi.fn();
  const london = makeSavedLocation();
  const chicago = makeSavedLocation({
    id: '41.8500_-87.6500_imperial',
    name: 'Chicago',
    country: 'United States',
    admin1: 'Illinois',
    unit: 'imperial',
    weather: { ...london.weather!, temperature: 64.2, windSpeed: 9.5 },
  });

  render(
    <SavedLocationsList
      locations={[london, chicago]}
      onRemove={onRemove}
      onRefreshStart={vi.fn()}
      onRefreshSuccess={vi.fn()}
      onRefreshError={vi.fn()}
    />,
  );

  expect(screen.getByText('14.5°C')).toBeInTheDocument();
  expect(screen.getByText('64.2°F')).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Remove Chicago' }));
  expect(onRemove).toHaveBeenCalledTimes(1);
  expect(onRemove).toHaveBeenCalledWith('41.8500_-87.6500_imperial');
});

it('refreshes individual cards independently with preserved units and handles errors', async () => {
  const user = userEvent.setup();
  const onRefreshStart = vi.fn();
  const onRefreshSuccess = vi.fn();
  const onRefreshError = vi.fn();
  const fetchSpy = vi
    .spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(new Response(null, { status: 502 }))
    .mockResolvedValueOnce(makeForecastJson(71.3));

  const london = makeSavedLocation();
  const chicago = makeSavedLocation({
    id: '41.8500_-87.6500_imperial',
    name: 'Chicago',
    unit: 'imperial',
    latitude: 41.85,
    longitude: -87.65,
  });

  render(
    <SavedLocationsList
      locations={[london, chicago]}
      onRemove={vi.fn()}
      onRefreshStart={onRefreshStart}
      onRefreshSuccess={onRefreshSuccess}
      onRefreshError={onRefreshError}
    />,
  );

  await user.click(screen.getByRole('button', { name: 'Refresh weather for London' }));
  await user.click(screen.getByRole('button', { name: 'Refresh weather for Chicago' }));

  await waitFor(() => {
    expect(onRefreshError).toHaveBeenCalledWith(london.id, expect.stringContaining('HTTP 502'), 1);
    expect(onRefreshSuccess).toHaveBeenCalledWith(
      chicago.id,
      expect.objectContaining({ temperature: 71.3 }),
      1,
    );
  });
  expect(String(fetchSpy.mock.calls[1]?.[0])).toContain('temperature_unit=fahrenheit');
});

it('displays loading indicator, isolated error banner, and aborts pending refresh on unmount', async () => {
  const user = userEvent.setup();
  const onRefreshSuccess = vi.fn();
  const onRefreshError = vi.fn();
  let capturedSignal: AbortSignal | undefined;

  vi.spyOn(globalThis, 'fetch').mockImplementation((_url, init) => {
    capturedSignal = init?.signal ?? undefined;
    return new Promise(() => {
      // Pending until unmounted.
    });
  });

  const loadingCity = makeSavedLocation({ status: 'loading' });
  const erroredCity = makeSavedLocation({
    id: 'paris-id',
    name: 'Paris',
    status: 'error',
    error: 'Offline cache only',
    weather: null,
  });

  const { unmount } = render(
    <SavedLocationsList
      locations={[loadingCity, erroredCity]}
      onRemove={vi.fn()}
      onRefreshStart={vi.fn()}
      onRefreshSuccess={onRefreshSuccess}
      onRefreshError={onRefreshError}
    />,
  );

  expect(screen.getByText('Refreshing...')).toBeInTheDocument();
  expect(screen.getByRole('alert')).toHaveTextContent('Offline cache only');

  await user.click(screen.getByRole('button', { name: 'Refresh weather for Paris' }));
  expect(capturedSignal?.aborted).toBe(false);

  unmount();
  expect(capturedSignal?.aborted).toBe(true);
  expect(onRefreshSuccess).not.toHaveBeenCalled();
  expect(onRefreshError).not.toHaveBeenCalled();
});
