import { useEffect, useRef } from 'react';
import { getPlace } from '../data/places';
import type { Route, RouteId } from '../data/routes';
import PlaceDetail from './PlaceDetail';
import PlaceList from './PlaceList';
import RouteCard from './RouteCard';
import RoutePicker from './RoutePicker';
import './Panel.css';

interface Props {
  route: Route;
  placeId: string | undefined;
  onSelectRoute: (id: RouteId) => void;
  onSelectPlace: (id: string | undefined) => void;
}

export default function Panel({ route, placeId, onSelectRoute, onSelectPlace }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const lastPlaceId = useRef(placeId);

  useEffect(() => {
    // scrollIntoView scrolls whichever container holds the panel (sidebar or sheet).
    ref.current?.scrollIntoView({ block: 'start' });
    // Closing a place removes the focused element; give focus back to that place in the list.
    if (!placeId && lastPlaceId.current && document.activeElement === document.body) {
      ref.current?.querySelector<HTMLElement>(`[data-place-id="${lastPlaceId.current}"]`)?.focus();
    }
    lastPlaceId.current = placeId;
  }, [route.id, placeId]);

  const place = placeId ? getPlace(placeId) : undefined;
  return (
    <div className="Panel" ref={ref}>
      {place ? (
        <PlaceDetail key={place.id} place={place} onBack={() => onSelectPlace(undefined)} />
      ) : (
        <>
          <RoutePicker route={route} onSelectRoute={onSelectRoute} />
          <RouteCard route={route} />
          <PlaceList route={route} onSelectPlace={onSelectPlace} />
        </>
      )}
    </div>
  );
}
