interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const cache = new Map<string, CacheEntry<unknown>>();

export const marketCache = {
  get: <T>(key: string, ttl: number = 30000): T | null => {
    const entry = cache.get(key);
    if (!entry) return null;
    if (Date.now() - entry.timestamp > ttl) {
      cache.delete(key);
      return null;
    }
    return entry.data as T;
  },
  set: <T>(key: string, data: T): void => {
    cache.set(key, { data, timestamp: Date.now() });
  }
};
