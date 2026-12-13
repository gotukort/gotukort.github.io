import raw from '../Map/rawJson.json';
import { getCircleImage, getLargeImage } from '../Map/imageUtils';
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

const ALTERNATIVE_LABELS = ['thorgeir', 'bowie', 'vinaminni', 'hb'];

export const placeLabelKey = (id: string) =>
  ALTERNATIVE_LABELS.includes(id) ? `${id}_alternativeTitle` : placeTitleKey(id);
