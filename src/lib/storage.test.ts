import { expect, test } from 'vitest';
import { readStorage, writeStorage } from './storage';

const throwing = {
  getItem() { throw new Error('denied'); },
  setItem() { throw new Error('denied'); },
  removeItem() { throw new Error('denied'); },
} as unknown as Storage;

test('readStorage returns null when storage throws', () => {
  expect(readStorage('lang', throwing)).toBeNull();
});
test('writeStorage does not throw when storage throws', () => {
  expect(() => writeStorage('lang', 'en', throwing)).not.toThrow();
});
test('writeStorage stores and removes values', () => {
  const map = new Map<string, string>();
  const fake = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => { map.set(k, v); },
    removeItem: (k: string) => { map.delete(k); },
  } as unknown as Storage;
  writeStorage('lang', 'en', fake);
  expect(readStorage('lang', fake)).toBe('en');
  writeStorage('lang', null, fake);
  expect(readStorage('lang', fake)).toBeNull();
});
