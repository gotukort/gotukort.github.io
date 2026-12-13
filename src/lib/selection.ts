import { getRoute, routeForPlace, type RouteId } from '../data/routes';
import { readPlaceHash } from './hash';

export interface Selection {
  routeId: RouteId;
  placeId?: string;
}

// A known place opens on the first route (Staðir first) that has it; any other hash gives undefined.
export function selectionFromHash(hash: string): Selection | undefined {
  const placeId = readPlaceHash(hash);
  const routeId = placeId && routeForPlace(placeId);
  return routeId ? { routeId, placeId } : undefined;
}

// Opens a place on the current route, or closes the open place (undefined). A place that isn't on
// the current route is ignored, so a selected place is always on the current route.
export function withPlace(selection: Selection, placeId: string | undefined): Selection {
  if (!placeId) return selection.placeId ? { routeId: selection.routeId } : selection;
  return getRoute(selection.routeId)!.placeIds.includes(placeId) ? { routeId: selection.routeId, placeId } : selection;
}
