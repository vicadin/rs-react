import type { SavedLocation, WeatherData } from '../types/weather.ts';
import { SavedLocationCard } from './SavedLocationCard.tsx';

interface SavedLocationsListProps {
  locations: SavedLocation[];
  onRemove: (id: string) => void;
  onRefreshStart: (id: string, requestId: number) => void;
  onRefreshSuccess: (id: string, weather: WeatherData, requestId: number) => void;
  onRefreshError: (id: string, error: string, requestId: number) => void;
}

function SavedLocationsHeader({ count }: { count: number }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-slate-100 pb-4">
      <div>
        <h2 id="saved-locations-heading" className="text-base font-semibold text-slate-900">
          Saved Locations
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Each station refreshes independently using its saved measurement system
        </p>
      </div>
      <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
        {count} {count === 1 ? 'city' : 'cities'}
      </span>
    </div>
  );
}

export function SavedLocationsList(props: SavedLocationsListProps) {
  const { locations, onRemove, onRefreshStart, onRefreshSuccess, onRefreshError } = props;

  return (
    <section
      id="saved-locations"
      aria-labelledby="saved-locations-heading"
      className="rounded-xl border border-slate-200 bg-white p-6"
    >
      <SavedLocationsHeader count={locations.length} />

      {locations.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm font-medium text-slate-700">No saved locations yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Save a searched city from Current Observation to monitor conditions across reloads.
          </p>
        </div>
      ) : (
        <ul className="mt-5 grid grid-cols-1 gap-4">
          {locations.map((location) => (
            <li key={location.id}>
              <SavedLocationCard
                location={location}
                onRemove={onRemove}
                onRefreshStart={onRefreshStart}
                onRefreshSuccess={onRefreshSuccess}
                onRefreshError={onRefreshError}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
