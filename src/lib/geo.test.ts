import { expect, test } from 'vitest';
import { boundsOf, toLngLat } from './geo';

test('toLngLat swaps the order', () => {
  expect(toLngLat({ lat: 64.3, lng: -22.06 })).toEqual([-22.06, 64.3]);
});
test('boundsOf returns [[minLng, minLat], [maxLng, maxLat]]', () => {
  expect(boundsOf([{ lat: 64.31, lng: -22.09 }, { lat: 64.33, lng: -22.04 }, { lat: 64.30, lng: -22.06 }]))
    .toEqual([[-22.09, 64.30], [-22.04, 64.33]]);
});
