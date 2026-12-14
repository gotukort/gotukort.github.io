// localStorage can be missing or throw (private mode, blocked cookies), so every access is guarded.
export function readStorage(key: string, storage?: Storage): string | null {
  try {
    return (storage ?? globalThis.localStorage).getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string | null, storage?: Storage): void {
  try {
    const s = storage ?? globalThis.localStorage;
    if (value === null) s.removeItem(key);
    else s.setItem(key, value);
  } catch {
    // Not saving the value is fine.
  }
}
