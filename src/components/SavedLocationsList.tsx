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
    <div className="wd-section-header">
      <div>
        <h2 id="saved-locations-heading" className="wd-section-title">
          Saved Locations
        </h2>
        <p className="wd-section-subtitle">
          Each station refreshes independently using its saved measurement system
        </p>
      </div>
      <span className="wd-count-label wd-mono">
        {count} {count === 1 ? 'city' : 'cities'}
      </span>
    </div>
  );
}

export function SavedLocationsList(props: SavedLocationsListProps) {
  const { locations, onRemove, onRefreshStart, onRefreshSuccess, onRefreshError } = props;

  return (
    <section id="saved-locations" aria-labelledby="saved-locations-heading" className="wd-card">
      <SavedLocationsHeader count={locations.length} />

      {locations.length === 0 ? (
        <div className="wd-empty-box">
          <p className="wd-empty-title">No saved locations yet</p>
          <p className="wd-empty-text">
            Save a searched city from Current Observation to monitor conditions across reloads.
          </p>
        </div>
      ) : (
        <ul className="wd-saved-list">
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
