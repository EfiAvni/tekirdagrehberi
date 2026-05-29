import AsyncStorage from '@react-native-async-storage/async-storage';

export type OfflineCacheKey =
  | 'businesses'
  | 'events'
  | 'news'
  | 'places'
  | 'discover_collections'
  | 'discover_recommendations';

interface CacheEnvelope<T> {
  data: T;
  syncedAt: string;
}

const CACHE_PREFIX = '@tekirdag_rehberi_cache_';
const CONNECTIVITY_TEST_URL = 'https://www.google.com/generate_204';

const getCacheKey = (key: OfflineCacheKey) => `${CACHE_PREFIX}${key}`;

export const checkInternetConnection = async (): Promise<boolean> => {
  if (typeof fetch !== 'function') {
    return true;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);

  try {
    const response = await fetch(CONNECTIVITY_TEST_URL, {
      method: 'HEAD',
      cache: 'no-store',
      signal: controller.signal,
    });
    return response.ok || response.status === 204;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
};

export const saveCachedData = async <T>(key: OfflineCacheKey, data: T): Promise<void> => {
  try {
    const envelope: CacheEnvelope<T> = {
      data,
      syncedAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem(getCacheKey(key), JSON.stringify(envelope));
  } catch (error) {
    console.error('Offline cache kaydedilirken hata oluştu:', error);
  }
};

export const getCachedData = async <T>(key: OfflineCacheKey): Promise<T | null> => {
  try {
    const stored = await AsyncStorage.getItem(getCacheKey(key));
    if (!stored) return null;

    const envelope = JSON.parse(stored) as CacheEnvelope<T>;
    return envelope.data;
  } catch (error) {
    console.error('Offline cache okunurken hata oluştu:', error);
    return null;
  }
};

export const getCacheSyncedAt = async (key: OfflineCacheKey): Promise<string | null> => {
  try {
    const stored = await AsyncStorage.getItem(getCacheKey(key));
    if (!stored) return null;

    const envelope = JSON.parse(stored) as CacheEnvelope<unknown>;
    return envelope.syncedAt;
  } catch (error) {
    console.error('Offline cache tarihi okunurken hata oluştu:', error);
    return null;
  }
};

export const getLatestSyncTime = async (keys: OfflineCacheKey[]): Promise<string | null> => {
  const dates = await Promise.all(keys.map((key) => getCacheSyncedAt(key)));
  const validDates = dates
    .filter((date): date is string => Boolean(date))
    .sort((a, b) => b.localeCompare(a));

  return validDates[0] || null;
};

export const formatSyncTime = (isoDate: string | null): string => {
  if (!isoDate) return 'Henüz senkronize edilmedi';

  return new Intl.DateTimeFormat('tr-TR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(isoDate));
};

export const getOfflineAwareData = async <T>(
  key: OfflineCacheKey,
  loader: () => Promise<T>,
  bundledFallback: T
): Promise<T> => {
  const isOnline = await checkInternetConnection();

  if (!isOnline) {
    const cached = await getCachedData<T>(key);
    return cached ?? bundledFallback;
  }

  try {
    const freshData = await loader();
    await saveCachedData(key, freshData);
    return freshData;
  } catch (error) {
    const cached = await getCachedData<T>(key);
    if (cached) return cached;
    throw error;
  }
};
