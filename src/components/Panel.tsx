import { useCallback, useEffect, useRef } from 'react';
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
  onSelectRoute: (id: RouteId, keepOpen?: boolean) => void;
  onSelectPlace: (id: string | undefined) => void;
}

export default function Panel({ route, placeId, onSelectRoute, onSelectPlace }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const lastPlaceId = useRef(placeId);
  const returnFocus = useRef(false); // set when Back or Escape closes the place

  const close = useCallback(() => {
    returnFocus.current = true;
    onSelectPlace(undefined);
  }, [onSelectPlace]);

  useEffect(() => {
    if (!placeId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [placeId, close]);

  useEffect(() => {
    // scrollIntoView scrolls whichever container holds the panel (sidebar or sheet).
    ref.current?.scrollIntoView({ block: 'start' });
    // Back and Escape remove the focused element; give focus back to that place in the list. Other ways
    // to close, such as "change route", leave focus alone, since focus() would scroll the list into view.
    if (!placeId && returnFocus.current && document.activeElement === document.body) {
      ref.current?.querySelector<HTMLElement>(`[data-place-id="${lastPlaceId.current}"]`)?.focus();
    }
    returnFocus.current = false;
    lastPlaceId.current = placeId;
  }, [route.id, placeId]);

  const place = placeId ? getPlace(placeId) : undefined;
  return (
    <div className="Panel" ref={ref}>
      {place ? (
        <PlaceDetail key={place.id} place={place} onBack={close} />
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
