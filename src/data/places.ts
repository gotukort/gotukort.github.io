import raw from './places.json';
import { getCircleImage, getLargeImage } from './images';
import type { LatLng } from '../lib/geo';

export interface Place {
  id: string;
  position: LatLng;
  photo: string;
  image: string;
  moreUrl?: string;
  tags: string[];
}

export const PLACES: Place[] = raw.map((r) => ({
  id: r.id,
  position: { lat: r.lat, lng: r.lng },
  photo: getCircleImage(r.id) ?? '',
  image: getLargeImage(r.id),
  ...(r.more ? { moreUrl: r.more } : {}),
  tags: r.paths.split(',').map((t) => t.trim()).filter(Boolean),
}));

export const getPlace = (id: string): Place | undefined => PLACES.find((p) => p.id === id);

export const placeTitleKey = (id: string) => `${id}_title`;
export const placeDescKey = (id: string) => `${id}_desc`;

const ALTERNATIVE_LABELS = ['thorgeir', 'bowie', 'vinaminni', 'hb'];

export const placeLabelKey = (id: string) =>
  ALTERNATIVE_LABELS.includes(id) ? `${id}_alternativeTitle` : placeTitleKey(id);
