import AsyncStorage from '@react-native-async-storage/async-storage';

import { AppNotification, NotificationPreferenceKey, NotificationPreferences } from '../types';

const NOTIFICATION_READ_KEY = '@tekirdag_rehberi_notification_read_ids';
const NOTIFICATION_PREFERENCES_KEY = '@tekirdag_rehberi_notification_preferences';

export const defaultNotificationPreferences: NotificationPreferences = {
  news: true,
  events: true,
  emergency: true,
  municipality: true,
};

export const notificationPreferenceLabels: Record<NotificationPreferenceKey, {
  title: string;
  description: string;
  icon: string;
  color: string;
}> = {
  news: {
    title: 'Haberler',
    description: 'Tekirdağ gündemi ve yerel haberler',
    icon: 'newspaper',
    color: '#2B6CB0',
  },
  events: {
    title: 'Etkinlikler',
    description: 'Konser, festival ve şehir etkinlikleri',
    icon: 'event',
    color: '#EC4899',
  },
  emergency: {
    title: 'Acil durumlar',
    description: 'Kritik uyarılar ve güvenlik bilgilendirmeleri',
    icon: 'warning',
    color: '#E53E3E',
  },
  municipality: {
    title: 'Belediye duyuruları',
    description: 'Ulaşım, altyapı ve resmi duyurular',
    icon: 'account-balance',
    color: '#10B981',
  },
};

const mockNotifications: Omit<AppNotification, 'isRead'>[] = [
  {
    id: 'n1',
    preferenceKey: 'emergency',
    title: 'Kıyı hattı için kuvvetli rüzgar uyarısı',
    message: 'Sahil yürüyüş yollarında dikkatli olunması ve deniz ulaşımı duyurularının takip edilmesi önerilir.',
    date: 'Bugün, 09:20',
    icon: 'warning',
    color: '#E53E3E',
  },
  {
    id: 'n2',
    preferenceKey: 'events',
    title: 'Hafta sonu sahil konserleri başladı',
    message: 'Süleymanpaşa sahil bandındaki ücretsiz etkinlik programı güncellendi.',
    date: 'Bugün, 08:45',
    icon: 'event',
    color: '#EC4899',
  },
  {
    id: 'n3',
    preferenceKey: 'municipality',
    title: 'Geçici yol bakım çalışması',
    message: 'Hükümet Caddesi üzerinde akşam saatlerine kadar tek şerit trafik akışı uygulanacak.',
    date: 'Dün, 18:10',
    icon: 'account-balance',
    color: '#10B981',
  },
  {
    id: 'n4',
    preferenceKey: 'news',
    title: 'Tekirdağ turizm rotaları yenilendi',
    message: 'Ganos, Şarköy ve Süleymanpaşa odaklı yeni gezi önerileri rehbere eklendi.',
    date: 'Dün, 12:30',
    icon: 'newspaper',
    color: '#2B6CB0',
  },
  {
    id: 'n5',
    preferenceKey: 'events',
    title: 'Çocuk atölyeleri için kayıtlar açıldı',
    message: 'Hafta sonu aile etkinlikleri kontenjanları sınırlı olarak yayınlandı.',
    date: '27 Mayıs, 16:05',
    icon: 'celebration',
    color: '#DD6B20',
  },
];

const getReadIds = async (): Promise<Set<string>> => {
  try {
    const stored = await AsyncStorage.getItem(NOTIFICATION_READ_KEY);
    const ids: string[] = stored ? JSON.parse(stored) : [];
    return new Set(ids);
  } catch (error) {
    console.error('Bildirim okundu bilgisi yüklenirken hata oluştu:', error);
    return new Set();
  }
};

const saveReadIds = async (ids: Set<string>): Promise<void> => {
  await AsyncStorage.setItem(NOTIFICATION_READ_KEY, JSON.stringify([...ids]));
};

export const getNotificationPreferences = async (): Promise<NotificationPreferences> => {
  try {
    const stored = await AsyncStorage.getItem(NOTIFICATION_PREFERENCES_KEY);
    return stored
      ? { ...defaultNotificationPreferences, ...JSON.parse(stored) }
      : defaultNotificationPreferences;
  } catch (error) {
    console.error('Bildirim tercihleri yüklenirken hata oluştu:', error);
    return defaultNotificationPreferences;
  }
};

export const saveNotificationPreferences = async (
  preferences: NotificationPreferences
): Promise<void> => {
  await AsyncStorage.setItem(NOTIFICATION_PREFERENCES_KEY, JSON.stringify(preferences));
};

export const toggleNotificationPreference = async (
  key: NotificationPreferenceKey
): Promise<NotificationPreferences> => {
  const preferences = await getNotificationPreferences();
  const nextPreferences = {
    ...preferences,
    [key]: !preferences[key],
  };
  await saveNotificationPreferences(nextPreferences);
  return nextPreferences;
};

export const getNotifications = async (): Promise<AppNotification[]> => {
  const [preferences, readIds] = await Promise.all([
    getNotificationPreferences(),
    getReadIds(),
  ]);

  return mockNotifications
    .filter((notification) => preferences[notification.preferenceKey])
    .map((notification) => ({
      ...notification,
      isRead: readIds.has(notification.id),
    }));
};

export const markNotificationRead = async (notificationId: string): Promise<void> => {
  const readIds = await getReadIds();
  readIds.add(notificationId);
  await saveReadIds(readIds);
};

export const markAllNotificationsRead = async (): Promise<void> => {
  await saveReadIds(new Set(mockNotifications.map((notification) => notification.id)));
};
