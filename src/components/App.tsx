import { useCallback, useEffect, useState } from 'react';
import { getRoute, routeForPlace, type RouteId } from '../data/routes';
import { readPlaceHash, writePlaceHash } from '../lib/hash';
import Header from './Header';
import MapView from './MapView';
import Panel from './Panel';
import WelcomeCard from './WelcomeCard';
import './App.css';

interface Selection {
  routeId: RouteId;
  placeId?: string;
}

// The 380 px sidebar covers the map's left edge; keep the camera clear of it.
const DESKTOP_PADDING = { top: 48, right: 48, bottom: 48, left: 380 + 48 };

// A place in the hash opens on the first route (Staðir first) that has it; anything else opens Staðir.
function selectionFromHash(): Selection {
  const placeId = readPlaceHash(location.hash);
  const routeId = placeId && routeForPlace(placeId);
  return routeId ? { routeId, placeId } : { routeId: 'all' };
}

export default function App() {
  const [{ routeId, placeId }, setSelection] = useState(selectionFromHash);
  const route = getRoute(routeId)!;

  const selectRoute = useCallback((id: RouteId) => setSelection({ routeId: id }), []);

  // Keeps the invariant: a selected place is always on the current route.
  const selectPlace = useCallback((id: string | undefined) => {
    setSelection((s) => {
      if (!id) return s.placeId ? { routeId: s.routeId } : s;
      if (getRoute(s.routeId)!.placeIds.includes(id)) return { routeId: s.routeId, placeId: id };
      const routeId = routeForPlace(id);
      return routeId ? { routeId, placeId: id } : s;
    });
  }, []);

  useEffect(() => {
    // A known place opens; an emptied hash closes the place; anything else is ignored.
    const onHashChange = () => {
      const id = readPlaceHash(location.hash);
      if (id) setSelection({ routeId: routeForPlace(id)!, placeId: id });
      else if (!location.hash) selectPlace(undefined);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) selectPlace(undefined);
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectPlace]);

  useEffect(() => writePlaceHash(placeId), [placeId]);

  return (
    <div className="App">
      <div className="App__map">
        <MapView route={route} placeId={placeId} onSelectPlace={selectPlace} padding={DESKTOP_PADDING} />
      </div>
      <aside className="App__sidebar">
        <Header />
        <div className="App__panel">
          <Panel route={route} placeId={placeId} onSelectRoute={selectRoute} onSelectPlace={selectPlace} />
        </div>
      </aside>
      <WelcomeCard />
    </div>
  );
}
