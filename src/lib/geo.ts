export type LatLng = { lat: number; lng: number };

export const toLngLat = (p: LatLng): [number, number] => [p.lng, p.lat];

export function boundsOf(points: LatLng[]): [[number, number], [number, number]] {
  const lngs = points.map((p) => p.lng);
  const lats = points.map((p) => p.lat);
  return [
    [Math.min(...lngs), Math.min(...lats)],
    [Math.max(...lngs), Math.max(...lats)],
  ];
}
