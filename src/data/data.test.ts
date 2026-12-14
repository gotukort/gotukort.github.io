import { expect, test } from 'vitest';
import en from '../translations/en.json';
import { PLACES, getPlace, placeDescKey, placeLabelKey, placeTitleKey } from './places';
import { CATEGORIES, ROUTES, getRoute, routeForPlace } from './routes';

// Icelandic is every translation file except en.json, as in i18n.ts and scripts/check-i18n.mjs.
const isFiles = import.meta.glob<Record<string, string>>(['../translations/*.json', '!../translations/en.json'], {
  eager: true,
  import: 'default',
});
const LANGUAGES: Record<string, Record<string, string>> = { is: Object.assign({}, ...Object.values(isFiles)), en };

test('there are 52 places with unique ids', () => {
  expect(PLACES).toHaveLength(52);
  expect(new Set(PLACES.map((p) => p.id)).size).toBe(52);
});
test('categories are in picker order', () => {
  expect(CATEGORIES.map((c) => c.id)).toEqual(['places', 'art', 'running', 'beach', 'bike']);
  expect(CATEGORIES.find((c) => c.id === 'art')!.routeIds).toEqual(['art_one', 'art_two', 'art_three', 'art_four']);
});
test('every route place exists, and every place is on a route', () => {
  for (const r of ROUTES) for (const id of r.placeIds) expect(getPlace(id)).toBeDefined();
  for (const p of PLACES) expect(routeForPlace(p.id)).toBeDefined();
});
test('every route except all has a line of at least 2 points', () => {
  for (const r of ROUTES.filter((r) => r.id !== 'all')) expect(r.line!.length).toBeGreaterThanOrEqual(2);
});
test('route place lists match the current site', () => {
  expect(getRoute('all')!.placeIds).toEqual(['breidin', 'gardar', 'gudlaug', 'akrafjall', 'langisandur', 'sementsstrompur', 'akratorg', 'elinarsaeti', 'gardalundur', 'biohollin', 'golf', 'hofrungur']);
  expect(getRoute('bike_two')!.placeIds).toEqual(['gardar', 'gudlaug']);
  expect(getRoute('running_one')!.placeIds).toEqual([]);
});
test('routeForPlace prefers Staðir, then picker order', () => {
  expect(routeForPlace('gudlaug')).toBe('all');
  expect(routeForPlace('hringras')).toBe('art_one');
  expect(routeForPlace('aefingartaeki')).toBe('beach_three');
  expect(routeForPlace('nope')).toBeUndefined();
});
test('placeLabelKey uses the alternative title for four places', () => {
  expect(placeLabelKey('bowie')).toBe('bowie_alternativeTitle');
  expect(placeLabelKey('gudlaug')).toBe('gudlaug_title');
});
test('every place has a photo and an image', () => {
  for (const p of PLACES) {
    expect(p.photo, p.id).not.toBe('');
    expect(p.image, p.id).not.toBe('');
  }
});
test('each route keeps its card image and line', () => {
  const expected: [string, string, number | null][] = [
    ['all', '/large/akranes_optimized.png', null],
    ['art_one', '/large/listganga1_optimized.png', 137],
    ['art_two', '/large/listganga2_optimized.png', 129],
    ['art_three', '/large/listganga3_optimized.png', 79],
    ['art_four', '/large/listganga4_optimized.png', 152],
    ['running_one', '/large/running1_optimized.png', 184],
    ['running_two', '/large/beachwalk3_optimized.png', 158],
    ['running_three', '/large/hlaup_optimized.png', 349],
    ['beach_one', '/large/beachwalk1_optimized.png', 141],
    ['beach_two', '/large/beachwalk2_optimized.png', 23],
    ['beach_three', '/large/beachwalk3_optimized.png', 53],
    ['bike_one', '/large/bike1_optimized.png', 113],
    ['bike_two', '/large/bike2_optimized.png', 542],
  ];
  expect(ROUTES.map((r) => [r.id, r.image, r.line?.length ?? null])).toEqual(expected);
});
test('every translation key the data layer uses exists in both languages', () => {
  const keys = new Set([
    ...PLACES.flatMap((p) => [placeTitleKey(p.id), placeDescKey(p.id), placeLabelKey(p.id)]),
    ...ROUTES.flatMap((r) => [r.titleKey, r.descKey]),
    ...CATEGORIES.flatMap((c) => [c.labelKey, c.titleKey]),
  ]);
  for (const [lang, strings] of Object.entries(LANGUAGES)) for (const key of keys) expect(strings[key], `${lang} ${key}`).toBeTruthy();
});
