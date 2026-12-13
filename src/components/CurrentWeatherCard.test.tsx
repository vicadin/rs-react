import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import type { LocationWeatherResult } from '../types/weather.ts';
import { CurrentWeatherCard } from './CurrentWeatherCard.tsx';
import { WeatherIcon } from './WeatherIcon.tsx';

function makeSampleResult(): LocationWeatherResult {
  return {
    id: '41.8500_-87.6500_imperial',
    name: 'Chicago',
    country: 'United States',
    admin1: 'Illinois',
    latitude: 41.85,
    longitude: -87.65,
    unit: 'imperial',
    weather: {
      temperature: 64.5,
      apparentTemperature: 62.1,
      humidity: 58,
      windSpeed: 12.4,
      pressure: 1018,
      cloudCover: 30,
      precipitation: 0.1,
      weatherCode: 61,
      conditionLabel: 'Slight rain',
      isDay: true,
      observedAt: '2026-04-06T14:00',
    },
  };
}

it('renders loading skeleton, readable alert errors, and empty guidance', () => {
  const { rerender } = render(
    <CurrentWeatherCard
      result={null}
      isLoading={true}
      error={null}
      isSaved={false}
      onSave={vi.fn()}
    />,
  );
  expect(screen.getByText(/loading current weather/iu)).toBeInTheDocument();

  rerender(
    <CurrentWeatherCard
      result={null}
      isLoading={false}
      error="City lookup timed out"
      isSaved={false}
      onSave={vi.fn()}
    />,
  );
  expect(screen.getByRole('alert')).toHaveTextContent('City lookup timed out');

  rerender(
    <CurrentWeatherCard
      result={null}
      isLoading={false}
      error={null}
      isSaved={false}
      onSave={vi.fn()}
    />,
  );
  expect(screen.getByText(/no city selected yet/iu)).toBeInTheDocument();
});

it('displays telemetry in preserved units and triggers Save Location', async () => {
  const user = userEvent.setup();
  const onSave = vi.fn();
  const sample = makeSampleResult();

  const { rerender } = render(
    <CurrentWeatherCard
      result={sample}
      isLoading={false}
      error={null}
      isSaved={false}
      onSave={onSave}
    />,
  );

  expect(screen.getByText('Chicago')).toBeInTheDocument();
  expect(screen.getByText('Illinois, United States')).toBeInTheDocument();
  expect(screen.getByText('64.5°F')).toBeInTheDocument();
  expect(screen.getByText('12.4 mph')).toBeInTheDocument();
  expect(screen.getByText('0.1 in')).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: /save location/iu }));
  expect(onSave).toHaveBeenCalledWith(sample);

  rerender(
    <CurrentWeatherCard
      result={sample}
      isLoading={false}
      error={null}
      isSaved={true}
      onSave={onSave}
    />,
  );
  expect(screen.getByRole('button', { name: /saved/iu })).toBeInTheDocument();
});

it('renders accessible SVG WeatherIcon variants across WMO codes', () => {
  const { container } = render(
    <div>
      <WeatherIcon code={0} isDay={true} />
      <WeatherIcon code={0} isDay={false} />
      <WeatherIcon code={2} isDay={true} />
      <WeatherIcon code={45} isDay={true} />
      <WeatherIcon code={71} isDay={false} />
      <WeatherIcon code={95} isDay={true} />
      <WeatherIcon code={999} isDay={true} />
    </div>,
  );

  expect(container.querySelectorAll('svg')).toHaveLength(7);
});
