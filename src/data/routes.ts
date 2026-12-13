import type { LatLng } from '../lib/geo';
import { PLACES } from './places';
import artwalk1 from '../Map/paths/artwalk1.json';
import artwalk2 from '../Map/paths/artwalk2.json';
import artwalk3 from '../Map/paths/artwalk3.json';
import artwalk4 from '../Map/paths/artwalk4.json';
import beachwalk1 from '../Map/paths/beachwalk1.json';
import beachwalk2 from '../Map/paths/beachwalk2.json';
import beachwalk3 from '../Map/paths/beachwalk3.json';
import bike3k from '../Map/paths/bike3k.json';
import bike10k from '../Map/paths/bike10k.json';
import running1 from '../Map/paths/running1.json';
import running2 from '../Map/paths/running2.json';
import running3 from '../Map/paths/running3.json';

export type CategoryId = 'places' | 'art' | 'running' | 'beach' | 'bike';
export type RouteId =
  | 'all'
  | 'art_one' | 'art_two' | 'art_three' | 'art_four'
  | 'running_one' | 'running_two' | 'running_three'
  | 'beach_one' | 'beach_two' | 'beach_three'
  | 'bike_one' | 'bike_two';

export interface Category {
  id: CategoryId;
  labelKey: string;
  titleKey: string;
  routeIds: RouteId[];
}

export interface Route {
  id: RouteId;
  category: CategoryId;
  titleKey: string;
  descKey: string;
  image: string;
  line: LatLng[] | null;
  placeIds: string[];
}

export const CATEGORIES: Category[] = [
  { id: 'places', labelKey: 'category_places', titleKey: 'all_title', routeIds: ['all'] },
  { id: 'art', labelKey: 'category_art', titleKey: 'art_title', routeIds: ['art_one', 'art_two', 'art_three', 'art_four'] },
  { id: 'running', labelKey: 'category_running', titleKey: 'running_title', routeIds: ['running_one', 'running_two', 'running_three'] },
  { id: 'beach', labelKey: 'category_beach', titleKey: 'beach_title', routeIds: ['beach_one', 'beach_two', 'beach_three'] },
  { id: 'bike', labelKey: 'category_bike', titleKey: 'bike_title', routeIds: ['bike_one', 'bike_two'] },
];

const STADIR = ['breidin', 'gardar', 'gudlaug', 'akrafjall', 'langisandur', 'sementsstrompur', 'akratorg', 'elinarsaeti', 'gardalundur', 'biohollin', 'golf', 'hofrungur'];

const withTag = (tag: string) => PLACES.filter((p) => p.tags.includes(tag)).map((p) => p.id);

// id -> [card image, line, place tag]; insertion order is ROUTES order.
const DEFS: Record<Exclude<RouteId, 'all'>, [string, LatLng[], string?]> = {
  art_one: ['listganga1', artwalk1, 'artwalk1'],
  art_two: ['listganga2', artwalk2, 'artwalk2'],
  art_three: ['listganga3', artwalk3, 'artwalk3'],
  art_four: ['listganga4', artwalk4, 'artwalk4'],
  running_one: ['running1', running1],
  running_two: ['beachwalk3', running2],
  running_three: ['hlaup', running3],
  beach_one: ['beachwalk1', beachwalk1, 'beach1'],
  beach_two: ['beachwalk2', beachwalk2, 'beach2'],
  beach_three: ['beachwalk3', beachwalk3, 'beach3'],
  bike_one: ['bike1', bike3k, 'bike1'],
  bike_two: ['bike2', bike10k, 'bike2'],
};

const route = (id: RouteId, category: CategoryId, img: string, line: LatLng[] | null, placeIds: string[]): Route => ({
  id,
  category,
  titleKey: `${id}_title`,
  descKey: `${id}_desc`,
  image: `/large/${img}_optimized.png`,
  line,
  placeIds,
});

export const ROUTES: Route[] = [
  route('all', 'places', 'akranes', null, STADIR),
  ...CATEGORIES.slice(1).flatMap((c) =>
    c.routeIds.map((id) => {
      const [img, line, tag] = DEFS[id as Exclude<RouteId, 'all'>];
      return route(id, c.id, img, line, tag ? withTag(tag) : []);
    }),
  ),
];

export const getRoute = (id: string): Route | undefined => ROUTES.find((r) => r.id === id);

export const routeForPlace = (placeId: string): RouteId | undefined =>
  ROUTES.find((r) => r.placeIds.includes(placeId))?.id;
