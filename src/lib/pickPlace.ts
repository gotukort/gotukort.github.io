// A place under the pointer: the map layer it was found in and its center's distance in px.
export interface PlaceHit {
  id: string;
  layer: string;
  distance: number;
}

// Top layer first, with the radius in px that each layer draws: the selected photo (40 px at 1.4x),
// a photo, and a dot with its stroke.
const VISIBLE_RADIUS: [string, number][] = [
  ['place-selected', 28],
  ['place-photos', 20],
  ['place-dots', 6.5],
];

const nearest = (hits: PlaceHit[]) => hits.reduce<PlaceHit | undefined>((a, b) => (a && a.distance <= b.distance ? a : b), undefined);

// The place drawn on top at the pointer. A hit counts only inside what its layer draws there, since a
// symbol's hit box is a square and a photo can cover a neighbour's dot. Failing that, the nearest hit,
// so a near miss still picks something.
export function pickPlace(hits: PlaceHit[]): string | undefined {
  for (const [layer, radius] of VISIBLE_RADIUS) {
    const hit = nearest(hits.filter((h) => h.layer === layer && h.distance <= radius));
    if (hit) return hit.id;
  }
  return nearest(hits)?.id;
}
