import { expect, test } from 'vitest';
import { detectLanguage } from './language';

test.each([
  ['en', 'en'],
  ['is', 'is'],
  [null, 'is'],
  ['fr', 'is'],
])('detectLanguage(%s) is %s', (saved, expected) => {
  expect(detectLanguage(saved)).toBe(expected);
});
