import { Map as MapIcon } from 'lucide-react';
import type { RoomId } from '@/lib/portfolio-data';
import { ObjectArt } from './art';

export type TravelDockRoom = { id: RoomId; name: string; art: string };

/**
 * Bar pinned to the bottom of the viewport while exploring: one button back
 * to the map and one per room. It removes the scroll-to-top trip that the
 * heading's "Back to map" button needs once the visitor has scrolled down.
 */
export function TravelDock({
  label,
  mapLabel,
  youAreHere,
  travelTo,
  rooms,
  current,
  onMap,
  visited,
  onMapClick,
  onTravel,
}: {
  label: string;
  mapLabel: string;
  youAreHere: string;
  travelTo: (name: string) => string;
  rooms: TravelDockRoom[];
  /** Room the hero is inside, or null on the map. */
  current: RoomId | null;
  /** True while the castle map is showing. */
  onMap: boolean;
  visited: string[];
  onMapClick: () => void;
  onTravel: (id: RoomId) => void;
}) {
  return (
    <nav className="travel-dock" aria-label={label}>
      <button
        type="button"
        className="travel-dock-map"
        aria-current={onMap ? 'page' : undefined}
        onClick={onMapClick}
        title={mapLabel}
      >
        <MapIcon size={17} aria-hidden="true" />
        <span className="travel-dock-text">{mapLabel}</span>
      </button>
      <span className="travel-dock-divider" aria-hidden="true" />
      <ul>
        {rooms.map((r) => {
          const here = current === r.id;
          return (
            <li key={r.id}>
              <button
                type="button"
                className="travel-dock-room"
                aria-current={here ? 'location' : undefined}
                aria-label={here ? `${r.name} · ${youAreHere}` : travelTo(r.name)}
                title={here ? `${r.name} · ${youAreHere}` : travelTo(r.name)}
                data-visited={visited.includes(r.id) || undefined}
                onClick={() => {
                  if (!here) onTravel(r.id);
                }}
              >
                <ObjectArt kind={r.art} className="travel-dock-art" />
                <span className="travel-dock-text">{r.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
