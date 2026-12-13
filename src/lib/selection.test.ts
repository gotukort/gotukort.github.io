import { expect, test } from 'vitest';
import { selectionFromHash, withPlace } from './selection';

test('a known place hash opens the first route that has the place', () => {
  expect(selectionFromHash('#gudlaug')).toEqual({ routeId: 'all', placeId: 'gudlaug' });
  expect(selectionFromHash('#bowie')).toEqual({ routeId: 'art_one', placeId: 'bowie' });
});

test.each(['', '#', '#nope'])('selectionFromHash(%j) is undefined', (hash) => {
  expect(selectionFromHash(hash)).toBeUndefined();
});

test('withPlace opens a place on the current route', () => {
  expect(withPlace({ routeId: 'art_one' }, 'bowie')).toEqual({ routeId: 'art_one', placeId: 'bowie' });
});

test('withPlace ignores a place that is not on the current route', () => {
  const selection = { routeId: 'art_one' as const, placeId: 'bowie' };
  expect(withPlace(selection, 'gudlaug')).toBe(selection);
  expect(withPlace(selection, 'nope')).toBe(selection);
});

test('withPlace(undefined) closes the place and keeps the route', () => {
  expect(withPlace({ routeId: 'art_one', placeId: 'bowie' }, undefined)).toEqual({ routeId: 'art_one' });
});
