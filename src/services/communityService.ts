import AsyncStorage from '@react-native-async-storage/async-storage';

import { BadgeId, CommunityBadge, UserProfile, UserReview } from '../types';

const PROFILE_KEY = '@tekirdag_rehberi_user_profile';
const REVIEWS_KEY = '@tekirdag_rehberi_user_reviews';

export const defaultUserProfile: UserProfile = {
  id: 'u1',
  username: 'tekirdaggezgini',
  bio: 'Tekirdağ sokaklarını, sahil rotalarını ve iyi yemek duraklarını keşfetmeyi seviyor.',
  avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300',
  joinedAt: 'Mayıs 2026',
};

export const communityBadges: CommunityBadge[] = [
  {
    id: 'kasif',
    title: 'Kaşif',
    description: 'Gezilecek yerleri keşfetmeye başladı.',
    icon: 'explore',
    color: '#8B5CF6',
  },
  {
    id: 'gezgin',
    title: 'Gezgin',
    description: 'Farklı rotaları ziyaret etti.',
    icon: 'hiking',
    color: '#10B981',
  },
  {
    id: 'gurme',
    title: 'Gurme',
    description: 'Yeme-içme duraklarını puanladı.',
    icon: 'restaurant',
    color: '#DD6B20',
  },
  {
    id: 'sehir-uzmani',
    title: 'Şehir Uzmanı',
    description: 'Tekirdağ deneyimini büyütüyor.',
    icon: 'workspace-premium',
    color: '#2B6CB0',
  },
  {
    id: 'ilk-favori',
    title: 'İlk Favori',
    description: 'İlk favorisini kaydetti.',
    icon: 'favorite',
    color: '#EF4444',
  },
  {
    id: 'ilk-yorum',
    title: 'İlk Yorum',
    description: 'Topluluğa ilk yorumunu bıraktı.',
    icon: 'rate-review',
    color: '#EC4899',
  },
];

const seedReviews: UserReview[] = [
  {
    id: 'seed-b1-1',
    itemId: 'b1',
    userId: 'u2',
    username: 'Marmara Notları',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300',
    rating: 5,
    comment: 'Köfte, piyaz ve hızlı servis üçlüsü çok iyi. Şehir dışından gelenleri götürmek için güvenilir adres.',
    createdAt: '28 Mayıs 2026',
  },
  {
    id: 'seed-b2-1',
    itemId: 'b2',
    userId: 'u3',
    username: 'Sahil Rotası',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300',
    rating: 4,
    comment: 'Sahil manzarası ve kahvaltısı keyifli. Hafta sonu erken gitmek daha rahat oluyor.',
    createdAt: '27 Mayıs 2026',
  },
  {
    id: 'seed-b5-1',
    itemId: 'b5',
    userId: 'u4',
    username: 'Lezzet Günlüğü',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300',
    rating: 5,
    comment: 'Balıklar taze, gün batımında masa bulursanız atmosfer harika.',
    createdAt: '26 Mayıs 2026',
  },
  {
    id: 'seed-g1-1',
    itemId: 'g1',
    userId: 'u5',
    username: 'Ganos Kaşifi',
    avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=300',
    rating: 5,
    comment: 'Manzara nefes kesici. Rüzgar durumunu kontrol edip gitmek gerekiyor.',
    createdAt: '25 Mayıs 2026',
  },
  {
    id: 'seed-g2-1',
    itemId: 'g2',
    userId: 'u6',
    username: 'Tarih Peşinde',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300',
    rating: 4,
    comment: 'Kısa bir kültür molası için güzel. Yakındaki sokakları yürüyerek gezmek de keyifli.',
    createdAt: '24 Mayıs 2026',
  },
];

export const getUserProfile = async (): Promise<UserProfile> => {
  try {
    const stored = await AsyncStorage.getItem(PROFILE_KEY);
    return stored ? JSON.parse(stored) : defaultUserProfile;
  } catch (error) {
    console.error('Profil yüklenirken hata oluştu:', error);
    return defaultUserProfile;
  }
};

export const getReviews = async (): Promise<UserReview[]> => {
  try {
    const stored = await AsyncStorage.getItem(REVIEWS_KEY);
    const userReviews = stored ? JSON.parse(stored) : [];
    return [...userReviews, ...seedReviews];
  } catch (error) {
    console.error('Yorumlar yüklenirken hata oluştu:', error);
    return seedReviews;
  }
};

export const getReviewsByItemId = async (itemId: string): Promise<UserReview[]> => {
  const reviews = await getReviews();
  return reviews.filter((review) => review.itemId === itemId);
};

export const addReview = async (
  itemId: string,
  rating: UserReview['rating'],
  comment: string
): Promise<UserReview> => {
  const profile = await getUserProfile();
  const stored = await AsyncStorage.getItem(REVIEWS_KEY);
  const userReviews: UserReview[] = stored ? JSON.parse(stored) : [];
  const nextReview: UserReview = {
    id: `review-${Date.now()}`,
    itemId,
    userId: profile.id,
    username: profile.username,
    avatar: profile.avatar,
    rating,
    comment,
    createdAt: 'Bugün',
  };

  await AsyncStorage.setItem(REVIEWS_KEY, JSON.stringify([nextReview, ...userReviews]));
  return nextReview;
};

export const getUserReviews = async (): Promise<UserReview[]> => {
  const profile = await getUserProfile();
  const reviews = await getReviews();
  return reviews.filter((review) => review.userId === profile.id);
};

export const getCommunityRating = async (itemId: string): Promise<{ average: number; count: number }> => {
  const reviews = await getReviewsByItemId(itemId);
  if (reviews.length === 0) {
    return { average: 0, count: 0 };
  }

  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return {
    average: Number((total / reviews.length).toFixed(1)),
    count: reviews.length,
  };
};

export const getEarnedBadgeIds = async (
  favoritesCount: number,
  visitedCount: number,
  reviewsCount: number
): Promise<Set<BadgeId>> => {
  const earned = new Set<BadgeId>();

  if (visitedCount > 0) earned.add('kasif');
  if (visitedCount >= 3) earned.add('gezgin');
  if (reviewsCount > 0) earned.add('ilk-yorum');
  if (favoritesCount > 0) earned.add('ilk-favori');
  if (reviewsCount >= 2) earned.add('gurme');
  if (favoritesCount >= 3 && visitedCount >= 5 && reviewsCount >= 1) earned.add('sehir-uzmani');

  return earned;
};
