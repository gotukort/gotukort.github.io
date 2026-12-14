import { expect, test } from 'vitest';
import { pickPlace } from './pickPlace';

test('a direct hit on a visible photo beats a nearer dot under it', () => {
  expect(pickPlace([
    { id: 'dot', layer: 'place-dots', distance: 3 },
    { id: 'photo', layer: 'place-photos', distance: 15 },
  ])).toBe('photo');
});
test('a hit outside the drawn circle does not count', () => {
  // In the corner of the photo's square hit box, and right on a dot.
  expect(pickPlace([
    { id: 'photo', layer: 'place-photos', distance: 26 },
    { id: 'dot', layer: 'place-dots', distance: 4 },
  ])).toBe('dot');
});
test('the selected place wins over a photo', () => {
  expect(pickPlace([
    { id: 'photo', layer: 'place-photos', distance: 10 },
    { id: 'selected', layer: 'place-selected', distance: 25 },
  ])).toBe('selected');
});
test('a near miss picks the nearest dot', () => {
  expect(pickPlace([
    { id: 'far', layer: 'place-dots', distance: 11 },
    { id: 'near', layer: 'place-dots', distance: 8 },
  ])).toBe('near');
});
test('nothing hit picks nothing', () => {
  expect(pickPlace([])).toBeUndefined();
});
