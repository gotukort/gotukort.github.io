export type ShareResult = 'shared' | 'copied' | 'cancelled' | 'failed';

// Web Share where available, else copy to the clipboard. Never rejects.
export async function shareLink(
  url: string,
  title: string,
  nav: Pick<Navigator, 'share' | 'clipboard'> = navigator,
): Promise<ShareResult> {
  try {
    if (nav.share) {
      await nav.share({ url, title });
      return 'shared';
    }
    await nav.clipboard.writeText(url);
    return 'copied';
  } catch (e) {
    return e instanceof DOMException && e.name === 'AbortError' ? 'cancelled' : 'failed';
  }
}
