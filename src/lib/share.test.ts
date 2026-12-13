import { expect, test, vi } from 'vitest';
import { shareLink } from './share';

test('uses Web Share when available', async () => {
  const share = vi.fn().mockResolvedValue(undefined);
  expect(await shareLink('u', 't', { share } as never)).toBe('shared');
  expect(share).toHaveBeenCalledWith({ url: 'u', title: 't' });
});
test('a cancelled share is cancelled', async () => {
  const share = vi.fn().mockRejectedValue(new DOMException('x', 'AbortError'));
  expect(await shareLink('u', 't', { share } as never)).toBe('cancelled');
});
test('copies when Web Share is missing', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  expect(await shareLink('u', 't', { clipboard: { writeText } } as never)).toBe('copied');
});
test('denied clipboard access fails without rejecting', async () => {
  const writeText = vi.fn().mockRejectedValue(new Error('denied'));
  expect(await shareLink('u', 't', { clipboard: { writeText } } as never)).toBe('failed');
});
