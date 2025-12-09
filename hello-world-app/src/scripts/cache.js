class DataCache {
  static CACHE_KEY = 'covid-data-cache';
  static CACHE_DURATION = 5 * 60 * 1000; // 5 min

  static async get(url) {
    const cached = localStorage.getItem(`${this.CACHE_KEY}:${url}`);
    if (cached) {
      const { data, timestamp } = JSON.parse(cached);
      if (Date.now() - timestamp < this.CACHE_DURATION) {
        return data;
      }
    }
    return null;
  }

  static set(url, data) {
    localStorage.setItem(`${this.CACHE_KEY}:${url}`, JSON.stringify({
      data,
      timestamp: Date.now()
    }));
  }

  static clear() {
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith(this.CACHE_KEY)) localStorage.removeItem(key);
    });
  }
}

// Wrap fetch with cache
const cachedFetch = async (url) => {
  const cached = await DataCache.get(url);
  if (cached) return cached;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    DataCache.set(url, data);
    return data;
  } catch (e) {
    const fallback = await DataCache.get(url);
    if (fallback) {
      Toast.info('Using cached data (offline mode)');
      return fallback;
    }
    throw e;
  }
};