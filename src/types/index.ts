export type CategoryType =
  | 'işletmeler'
  | 'nöbetçi eczaneler'
  | 'taksi durakları'
  | 'otobüs saatleri'
  | 'gezilecek yerler'
  | 'etkinlikler'
  | 'haberler'
  | 'acil numaralar';

export interface Category {
  id: CategoryType;
  title: string;
  icon: string;
  color: string;
  description: string;
}

// 1. İşletmeler
export interface Business {
  id: string;
  name: string;
  category: 'işletmeler';
  type: 'Restoran' | 'Kafe' | 'Otel' | 'Alışveriş';
  district: 'Süleymanpaşa' | 'Çorlu' | 'Çerkezköy' | 'Şarköy' | 'Malkara';
  rating: number;
  address: string;
  phone: string;
  workingHours: string;
  image: string;
  description: string;
  latitude: number;
  longitude: number;
  isSponsored?: boolean;
  whatsapp?: string;
  instagram?: string;
  website?: string;
  services?: string[];
}

// 2. Nöbetçi Eczaneler
export interface Pharmacy {
  id: string;
  name: string;
  category: 'nöbetçi eczaneler';
  district: 'Süleymanpaşa' | 'Çorlu' | 'Çerkezköy' | 'Şarköy' | 'Malkara';
  address: string;
  phone: string;
  workingHours: string;
  latitude: number;
  longitude: number;
}

// 3. Taksi Durakları
export interface TaxiStand {
  id: string;
  name: string;
  category: 'taksi durakları';
  district: 'Süleymanpaşa' | 'Çorlu' | 'Çerkezköy' | 'Şarköy' | 'Malkara';
  address: string;
  phone: string;
  latitude: number;
  longitude: number;
}

// 4. Otobüs Saatleri
export interface BusSchedule {
  id: string;
  name: string;
  category: 'otobüs saatleri';
  route: string;
  weekdays: string[];
  weekends: string[];
}

// 5. Gezilecek Yerler
export interface Place {
  id: string;
  name: string;
  category: 'gezilecek yerler';
  district: 'Süleymanpaşa' | 'Çorlu' | 'Çerkezköy' | 'Şarköy' | 'Malkara';
  rating: number;
  description: string;
  address: string;
  image: string;
  latitude: number;
  longitude: number;
  tips: string;
}

// 6. Etkinlikler
export interface Event {
  id: string;
  name: string;
  category: 'etkinlikler';
  type: 'Konser' | 'Festival' | 'Tiyatro' | 'Spor' | 'Aile' | 'Gezi';
  district: 'Süleymanpaşa' | 'Çorlu' | 'Çerkezköy' | 'Şarköy' | 'Malkara';
  date: string;
  isoDate: string;
  time: string;
  location: string;
  description: string;
  image: string;
  admission: string;
  latitude: number;
  longitude: number;
}

// 7. Haberler
export interface News {
  id: string;
  title: string;
  category: 'haberler';
  type: 'Belediye' | 'Ulaşım' | 'Etkinlik' | 'Duyuru' | 'Yaşam' | 'Turizm';
  date: string;
  isoDate: string;
  summary: string;
  content: string;
  image: string;
  source: string;
  isAnnouncement: boolean;
}

// 8. Acil Numaralar
export interface EmergencyNumber {
  id: string;
  name: string;
  category: 'acil numaralar';
  number: string;
  icon: string;
}

// 9. Hastaneler (Acil Durum için)
export interface Hospital {
  id: string;
  name: string;
  district: 'Süleymanpaşa' | 'Çorlu' | 'Çerkezköy' | 'Şarköy' | 'Malkara';
  address: string;
  phone: string;
  latitude: number;
  longitude: number;
}

// 10. Keşfet Koleksiyonları
export interface Collection {
  id: string;
  title: string;
  icon: string;
  description: string;
  color: string;
  itemIds: string[];
}

export type BadgeId =
  | 'kasif'
  | 'gezgin'
  | 'gurme'
  | 'sehir-uzmani'
  | 'ilk-favori'
  | 'ilk-yorum';

export interface CommunityBadge {
  id: BadgeId;
  title: string;
  description: string;
  icon: string;
  color: string;
}

export interface UserProfile {
  id: string;
  username: string;
  bio: string;
  avatar: string;
  joinedAt: string;
}

export interface UserReview {
  id: string;
  itemId: string;
  userId: string;
  username: string;
  avatar: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  createdAt: string;
}

export type NotificationPreferenceKey =
  | 'news'
  | 'events'
  | 'emergency'
  | 'municipality';

export interface NotificationPreferences {
  news: boolean;
  events: boolean;
  emergency: boolean;
  municipality: boolean;
}

export interface AppNotification {
  id: string;
  preferenceKey: NotificationPreferenceKey;
  title: string;
  message: string;
  date: string;
  icon: string;
  color: string;
  isRead: boolean;
}

export type GuideItem =
  | Business
  | Pharmacy
  | TaxiStand
  | BusSchedule
  | Place
  | Event
  | News
  | EmergencyNumber;

// Navigation Types
export type RootStackParamList = {
  Splash: undefined;
  MainTabs: undefined;
  Favorites: undefined;
  Profile: undefined;
  Notifications: undefined;
  CategoryDetail: { categoryId: CategoryType; title: string };
  ItemDetail: { item: GuideItem; categoryId: CategoryType };
  CollectionDetail: { collectionId: string; title: string };
};

export type BottomTabParamList = {
  HomeTab: undefined;
  CategoriesTab: undefined;
  DiscoverTab: undefined;
  EmergencyTab: undefined;
  AiAssistantTab: undefined;
};

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'assistant';
  timestamp: string;
  cards?: GuideItem[];
}
