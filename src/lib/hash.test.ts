import { expect, test } from 'vitest';
import { readPlaceHash } from './hash';

test.each(['', '#', '#nope', '#%E0%A4%A', '#gudlaug?x=1'])('readPlaceHash(%j) is undefined', (h) => {
  expect(readPlaceHash(h)).toBeUndefined();
});
test('readPlaceHash returns a known place', () => {
  expect(readPlaceHash('#gudlaug')).toBe('gudlaug');
});
