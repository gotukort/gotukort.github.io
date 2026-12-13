import { getPlace } from '../data/places';

// Only known place IDs count; anything else (encoded junk, query strings) is ignored.
export const readPlaceHash = (hash: string): string | undefined => getPlace(hash.replace(/^#/, ''))?.id;

// replaceState doesn't add history entries or fire hashchange.
export function writePlaceHash(placeId: string | undefined): void {
  history.replaceState(history.state, '', placeId ? `#${placeId}` : location.pathname + location.search);
}
