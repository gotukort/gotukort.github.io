import { expect, test } from 'vitest';
import { detectLanguage } from './language';

test.each([
  ['en', ['is-IS'], 'en'],
  ['is', ['de-DE'], 'is'],
  [null, ['is-IS', 'en'], 'is'],
  [null, ['en-GB', 'is'], 'is'],
  [null, ['de-DE', 'fr'], 'en'],
  [null, ['en-US'], 'en'],
  [null, [], 'is'],
  ['fr', ['de'], 'en'],
])('detectLanguage(%s, %j) is %s', (saved, langs, expected) => {
  expect(detectLanguage(saved, langs)).toBe(expected);
});
