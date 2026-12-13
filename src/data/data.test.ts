import { expect, test } from 'vitest';
import { PLACES, getPlace, placeLabelKey } from './places';
import { CATEGORIES, ROUTES, getRoute, routeForPlace } from './routes';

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
