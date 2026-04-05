const COLLECTION_KEY = "lifedex.collection";
const RECENT_KEY = "lifedex.recent";

function isBrowser() {
  return typeof window !== "undefined";
}

function readIds(key: string) {
  if (!isBrowser()) {
    return [];
  }

  const stored = window.localStorage.getItem(key);

  if (!stored) {
    return [];
  }

  try {
    const parsed = JSON.parse(stored) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === "string")
      : [];
  } catch {
    return [];
  }
}

function writeIds(key: string, ids: string[]) {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.setItem(key, JSON.stringify(ids));
}

export function getSavedCollectionIds() {
  return readIds(COLLECTION_KEY);
}

export function saveEntryToCollection(id: string) {
  const current = getSavedCollectionIds();
  writeIds(COLLECTION_KEY, [id, ...current.filter((item) => item !== id)]);
}

export function getRecentDiscoveryIds() {
  return readIds(RECENT_KEY);
}

export function markRecentDiscovery(id: string) {
  const current = getRecentDiscoveryIds();
  writeIds(RECENT_KEY, [id, ...current.filter((item) => item !== id)].slice(0, 8));
}
