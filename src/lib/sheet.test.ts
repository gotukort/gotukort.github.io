import { expect, test } from 'vitest';
import { nearestPosition, sheetHeight } from './sheet';

test('sheetHeight: 120 px plus the safe area collapsed, half and 85% of the viewport open', () => {
  expect(sheetHeight('collapsed', 800, 34)).toBe(154);
  expect(sheetHeight('half', 800, 34)).toBe(400);
  expect(sheetHeight('full', 800, 34)).toBe(680);
});
test('nearestPosition snaps to the nearest height', () => {
  // On an 800 px viewport the heights are 120, 400, and 680, with midpoints at 260 and 540.
  expect(nearestPosition(0, 800)).toBe('collapsed');
  expect(nearestPosition(250, 800)).toBe('collapsed');
  expect(nearestPosition(270, 800)).toBe('half');
  expect(nearestPosition(530, 800)).toBe('half');
  expect(nearestPosition(550, 800)).toBe('full');
  expect(nearestPosition(800, 800)).toBe('full');
});
