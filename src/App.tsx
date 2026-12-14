/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { type Dispatch, useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { CurrentWeatherCard } from './components/CurrentWeatherCard.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { SavedLocationsList } from './components/SavedLocationsList.tsx';
import { SearchForm } from './components/SearchForm.tsx';
import { useLocalStorage } from './hooks/useLocalStorage.ts';
import { searchCityWeather } from './services/weatherApi.ts';
import {
  type SavedLocationsAction,
  sanitizeSavedLocations,
  savedLocationsReducer,
} from './state/savedLocationsReducer.ts';
import type {
  LocationWeatherResult,
  SavedLocation,
  SearchRequest,
  TemperatureUnit,
  WeatherData,
} from './types/weather.ts';

const STORAGE_KEY = 'weather-dashboard.saved-locations';

interface AppProps {
  initialCity?: string;
}

function CrashProbe({ shouldCrash }: { shouldCrash: boolean }) {
  if (shouldCrash) {
    throw new Error('Simulated render failure triggered for Error Boundary verification.');
  }
  return null;
}

function BrandGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-5 w-5 text-sky-600"
    >
      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
    </svg>
  );
}

function DashboardHeader({ onTriggerCrash }: { onTriggerCrash: () => void }) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50">
            <BrandGlyph />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">Weather Dashboard</h1>
            <p className="text-xs text-slate-500">Open-Meteo live telemetry</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onTriggerCrash}
          className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 whitespace-nowrap shrink-0"
        >
          Test Error Boundary
        </button>
      </div>
    </header>
  );
}

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unable to fetch weather right now.';
}

function useWeatherSearch(initialCity: string) {
  const [searchRequest, setSearchRequest] = useState<SearchRequest>({
    query: initialCity,
    unit: 'metric',
    requestId: 1,
  });
  const [currentResult, setCurrentResult] = useState<LocationWeatherResult | null>(null);
  const [isSearching, setIsSearching] = useState(() => Boolean(initialCity.trim()));
  const [searchError, setSearchError] = useState<string | null>(null);

  useEffect(() => {
    const trimmed = searchRequest.query.trim();
    if (!trimmed) {
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    searchCityWeather(trimmed, searchRequest.unit, controller.signal)
      .then((result) => {
        if (!cancelled) {
          setCurrentResult(result);
          setSearchError(null);
          setIsSearching(false);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled && !controller.signal.aborted) {
          setCurrentResult(null);
          setSearchError(toErrorMessage(error));
          setIsSearching(false);
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [searchRequest]);

  const submitSearch = useCallback((query: string, unit: TemperatureUnit) => {
    setIsSearching(true);
    setSearchError(null);
    setSearchRequest((prev) => ({ query, unit, requestId: prev.requestId + 1 }));
  }, []);

  return { searchRequest, currentResult, isSearching, searchError, submitSearch };
}

function useSavedLocationActions(dispatch: Dispatch<SavedLocationsAction>) {
  const saveLocation = useCallback(
    (payload: LocationWeatherResult) =>
      dispatch({ type: 'ADD_LOCATION', payload, timestamp: new Date().toISOString() }),
    [dispatch],
  );
  const removeLocation = useCallback(
    (id: string) => dispatch({ type: 'REMOVE_LOCATION', id }),
    [dispatch],
  );
  const refreshStart = useCallback(
    (id: string, requestId: number) => dispatch({ type: 'REFRESH_START', id, requestId }),
    [dispatch],
  );
  const refreshSuccess = useCallback(
    (id: string, weather: WeatherData, requestId: number) =>
      dispatch({
        type: 'REFRESH_SUCCESS',
        id,
        weather,
        timestamp: new Date().toISOString(),
        requestId,
      }),
    [dispatch],
  );
  const refreshError = useCallback(
    (id: string, error: string, requestId: number) =>
      dispatch({ type: 'REFRESH_ERROR', id, error, requestId }),
    [dispatch],
  );

  return { saveLocation, removeLocation, refreshStart, refreshSuccess, refreshError };
}

function usePersistedLocations() {
  const [persistedLocations, setPersistedLocations] = useLocalStorage<SavedLocation[]>(
    STORAGE_KEY,
    [],
    sanitizeSavedLocations,
  );
  const [savedLocations, dispatch] = useReducer(savedLocationsReducer, persistedLocations);
  const isFirstMountRef = useRef(true);

  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }
    setPersistedLocations(savedLocations);
  }, [savedLocations, setPersistedLocations]);

  return { savedLocations, ...useSavedLocationActions(dispatch) };
}

export function App({ initialCity = 'London' }: AppProps) {
  const { searchRequest, currentResult, isSearching, searchError, submitSearch } =
    useWeatherSearch(initialCity);
  const saved = usePersistedLocations();
  const [shouldCrash, setShouldCrash] = useState(false);

  const isCurrentSaved = currentResult
    ? saved.savedLocations.some((location) => location.id === currentResult.id)
    : false;

  const handleSearch = (query: string, unit: TemperatureUnit) => {
    setShouldCrash(false);
    submitSearch(query, unit);
  };

  return (
    <div className="min-h-screen bg-[#f6f8fa] text-slate-900">
      <DashboardHeader onTriggerCrash={() => setShouldCrash(true)} />
      <main className="mx-auto max-w-[1200px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <SearchForm initialQuery={initialCity} isLoading={isSearching} onSearch={handleSearch} />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <ErrorBoundary key={searchRequest.requestId} onReset={() => setShouldCrash(false)}>
              <CrashProbe shouldCrash={shouldCrash} />
              <CurrentWeatherCard
                result={currentResult}
                isLoading={isSearching}
                error={searchError}
                isSaved={isCurrentSaved}
                onSave={saved.saveLocation}
              />
            </ErrorBoundary>
          </div>
          <div className="lg:col-span-7">
            <SavedLocationsList
              locations={saved.savedLocations}
              onRemove={saved.removeLocation}
              onRefreshStart={saved.refreshStart}
              onRefreshSuccess={saved.refreshSuccess}
              onRefreshError={saved.refreshError}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
