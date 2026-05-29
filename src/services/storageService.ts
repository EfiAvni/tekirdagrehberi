import AsyncStorage from '@react-native-async-storage/async-storage';
import { GuideItem } from '../types';

const FAVORITES_KEY = '@tekirdag_rehberi_favorites';
const LAST_VISITED_KEY = '@tekirdag_rehberi_last_visited';

/**
 * Tüm favorileri getirir.
 */
export const getFavorites = async (): Promise<GuideItem[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(FAVORITES_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Favoriler yüklenirken hata oluştu:', e);
    return [];
  }
};

/**
 * Bir öğenin favori durumunu kontrol eder.
 */
export const isFavorite = async (itemId: string): Promise<boolean> => {
  const favorites = await getFavorites();
  return favorites.some((fav) => fav.id === itemId);
};

/**
 * Bir öğeyi favorilere ekler veya çıkarır.
 */
export const toggleFavorite = async (item: GuideItem): Promise<boolean> => {
  try {
    const favorites = await getFavorites();
    const isAlreadyFav = favorites.some((fav) => fav.id === item.id);
    
    let updatedFavorites: GuideItem[];
    
    if (isAlreadyFav) {
      // Çıkar
      updatedFavorites = favorites.filter((fav) => fav.id !== item.id);
    } else {
      // Ekle
      updatedFavorites = [...favorites, item];
    }
    
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updatedFavorites));
    return !isAlreadyFav; // Yeni durum döndürülür (true = eklendi, false = çıkarıldı)
  } catch (e) {
    console.error('Favori değiştirilirken hata oluştu:', e);
    return false;
  }
};

/**
 * Son gezilen tüm kayıtları getirir.
 */
export const getLastVisited = async (): Promise<GuideItem[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(LAST_VISITED_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Son gezilenler yüklenirken hata oluştu:', e);
    return [];
  }
};

/**
 * Bir öğeyi son gezilenler listesine ekler (maksimum 10 eleman, mükerrer kayıt engellenir).
 */
export const addToLastVisited = async (item: GuideItem): Promise<GuideItem[]> => {
  try {
    // Otobüs ve acil durum hatlarını son gezilenlerde göstermek istemeyebiliriz ya da hepsini gösterebiliriz.
    // Kullanıcının detayına girdiği her şeyi kaydetmek en doğrusudur.
    const currentList = await getLastVisited();
    
    // Mükerrer kaydı önle: eğer zaten varsa eskisini silip en başa ekleyelim
    const filteredList = currentList.filter((visited) => visited.id !== item.id);
    
    // En başa ekle ve maksimum 10 kayıtla sınırla
    const updatedList = [item, ...filteredList].slice(0, 10);
    
    await AsyncStorage.setItem(LAST_VISITED_KEY, JSON.stringify(updatedList));
    return updatedList;
  } catch (e) {
    console.error('Son gezilenlere ekleme yaparken hata oluştu:', e);
    return [];
  }
};
