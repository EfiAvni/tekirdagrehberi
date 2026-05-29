import {
  GuideItem,
  Business,
  Pharmacy,
  TaxiStand,
  BusSchedule,
  Place,
  Event,
  News,
  EmergencyNumber,
  CategoryType,
  Hospital,
  Collection
} from '../types';
import {
  businesses,
  pharmacies,
  taxiStands,
  busSchedules,
  places,
  events,
  news,
  emergencyNumbers,
  hospitals,
  collections
} from '../data/mockData';
import { getOfflineAwareData } from './offlineCacheService';

/**
 * Gerçekçi bir sunucu yanıt gecikmesini (API Latency) simüle etmek için gecikme fonksiyonu.
 * İleride Laravel API bağlandığında bu gecikme ortadan kalkıp yerini gerçek HTTP isteklerine bırakacaktır.
 */
const simulateApiDelay = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 300));

// 1. Businesses Service (İşletmeler)
export class BusinessesService {
  static async getAll(): Promise<Business[]> {
    const fallback = [...businesses].sort((a, b) => (b.isSponsored ? 1 : 0) - (a.isSponsored ? 1 : 0));
    return getOfflineAwareData('businesses', async () => {
      await simulateApiDelay();
      return fallback;
    }, fallback);
  }

  static async getById(id: string): Promise<Business | null> {
    await simulateApiDelay();
    return businesses.find((b) => b.id === id) || null;
  }

  static async getByType(type: Business['type'] | 'Tümü'): Promise<Business[]> {
    await simulateApiDelay();
    const list = type === 'Tümü' ? [...businesses] : businesses.filter((b) => b.type === type);
    return list.sort((a, b) => (b.isSponsored ? 1 : 0) - (a.isSponsored ? 1 : 0));
  }

  static async getByDistrict(district: Business['district'] | 'Tümü'): Promise<Business[]> {
    await simulateApiDelay();
    const list = district === 'Tümü' ? [...businesses] : businesses.filter((b) => b.district === district);
    return list.sort((a, b) => (b.isSponsored ? 1 : 0) - (a.isSponsored ? 1 : 0));
  }
}

// 2. Pharmacy Service (Nöbetçi Eczaneler)
export class PharmacyService {
  static async getAll(): Promise<Pharmacy[]> {
    await simulateApiDelay();
    return [...pharmacies];
  }

  static async getById(id: string): Promise<Pharmacy | null> {
    await simulateApiDelay();
    return pharmacies.find((p) => p.id === id) || null;
  }

  static async getByDistrict(district: Pharmacy['district'] | 'Tümü'): Promise<Pharmacy[]> {
    await simulateApiDelay();
    if (district === 'Tümü') return [...pharmacies];
    return pharmacies.filter((p) => p.district === district);
  }
}

// 3. Taxi Service (Taksi Durakları)
export class TaxiService {
  static async getAll(): Promise<TaxiStand[]> {
    await simulateApiDelay();
    return [...taxiStands];
  }

  static async getById(id: string): Promise<TaxiStand | null> {
    await simulateApiDelay();
    return taxiStands.find((t) => t.id === id) || null;
  }

  static async getByDistrict(district: TaxiStand['district'] | 'Tümü'): Promise<TaxiStand[]> {
    await simulateApiDelay();
    if (district === 'Tümü') return [...taxiStands];
    return taxiStands.filter((t) => t.district === district);
  }
}

// 4. Events Service (Etkinlikler)
export class EventsService {
  private static getWeekendDates(currentDate: Date = new Date('2026-05-29')): { saturday: string; sunday: string } {
    const day = currentDate.getDay();
    const distSat = (6 - day + 7) % 7;
    const distSun = (7 - day) % 7;
    
    const satDate = new Date(currentDate);
    satDate.setDate(currentDate.getDate() + (distSat === 0 && day === 6 ? 0 : distSat));
    
    const sunDate = new Date(currentDate);
    sunDate.setDate(currentDate.getDate() + (distSun === 0 && day === 0 ? 0 : distSun));
    
    const formatDate = (d: Date) => d.toISOString().split('T')[0];
    return {
      saturday: formatDate(satDate),
      sunday: formatDate(sunDate)
    };
  }

  static async getAll(): Promise<Event[]> {
    return getOfflineAwareData('events', async () => {
      await simulateApiDelay();
      return [...events];
    }, [...events]);
  }

  static async getById(id: string): Promise<Event | null> {
    await simulateApiDelay();
    return events.find((e) => e.id === id) || null;
  }

  static async getUpcoming(): Promise<Event[]> {
    const sourceEvents = await this.getAll();
    const todayStr = '2026-05-29'; // Projenin baz tarihi
    return sourceEvents
      .filter((e) => e.isoDate >= todayStr)
      .sort((a, b) => a.isoDate.localeCompare(b.isoDate));
  }

  static async getPast(): Promise<Event[]> {
    const sourceEvents = await this.getAll();
    const todayStr = '2026-05-29'; // Projenin baz tarihi
    return sourceEvents
      .filter((e) => e.isoDate < todayStr)
      .sort((a, b) => b.isoDate.localeCompare(a.isoDate));
  }

  static async getWeekend(): Promise<Event[]> {
    const sourceEvents = await this.getAll();
    const today = new Date('2026-05-29'); // Projenin baz tarihi
    const { saturday, sunday } = this.getWeekendDates(today);
    
    // Hafta sonuna denk gelen etkinlikleri filtrele
    const weekendEvents = sourceEvents.filter((e) => e.isoDate === saturday || e.isoDate === sunday);
    
    if (weekendEvents.length > 0) {
      return weekendEvents.sort((a, b) => a.isoDate.localeCompare(b.isoDate));
    }
    
    // Hafta sonu etkinliği yoksa en yakın yaklaşan 3 etkinliği dön (Fallback UX!)
    const upcoming = await this.getUpcoming();
    return upcoming.slice(0, 3);
  }

  static async getByType(type: Event['type'] | 'Tümü'): Promise<Event[]> {
    const sourceEvents = await this.getAll();
    if (type === 'Tümü') return sourceEvents;
    return sourceEvents.filter((e) => e.type === type);
  }

  static async getByDistrict(district: Event['district'] | 'Tümü'): Promise<Event[]> {
    const sourceEvents = await this.getAll();
    if (district === 'Tümü') return sourceEvents;
    return sourceEvents.filter((e) => e.district === district);
  }
}

// 5. News Service (Haberler)
export class NewsService {
  static async getAll(): Promise<News[]> {
    const fallback = [...news].sort((a, b) => b.isoDate.localeCompare(a.isoDate));
    return getOfflineAwareData('news', async () => {
      await simulateApiDelay();
      return fallback;
    }, fallback);
  }

  static async getById(id: string): Promise<News | null> {
    await simulateApiDelay();
    return news.find((n) => n.id === id) || null;
  }

  static async getByType(type: News['type'] | 'Tümü'): Promise<News[]> {
    const sourceNews = await this.getAll();
    const filtered = type === 'Tümü' ? sourceNews : sourceNews.filter((n) => n.type === type);
    return filtered.sort((a, b) => b.isoDate.localeCompare(a.isoDate));
  }

  static async getLatest(count: number = 3): Promise<News[]> {
    const sorted = await this.getAll();
    return sorted.slice(0, count);
  }
}

// 6. Places Service (Gezilecek Yerler)
export class PlacesService {
  static async getAll(): Promise<Place[]> {
    return getOfflineAwareData('places', async () => {
      await simulateApiDelay();
      return [...places];
    }, [...places]);
  }

  static async getById(id: string): Promise<Place | null> {
    await simulateApiDelay();
    return places.find((p) => p.id === id) || null;
  }

  static async getByDistrict(district: Place['district'] | 'Tümü'): Promise<Place[]> {
    await simulateApiDelay();
    if (district === 'Tümü') return [...places];
    return places.filter((p) => p.district === district);
  }
}

// 7. Bus Service (Otobüs Saatleri)
export class BusService {
  static async getAll(): Promise<BusSchedule[]> {
    await simulateApiDelay();
    return [...busSchedules];
  }

  static async getById(id: string): Promise<BusSchedule | null> {
    await simulateApiDelay();
    return busSchedules.find((b) => b.id === id) || null;
  }
}

// 8. Emergency Service (Acil Numaralar)
export class EmergencyService {
  static async getAll(): Promise<EmergencyNumber[]> {
    await simulateApiDelay();
    return [...emergencyNumbers];
  }
}

// 9. Hospital Service (Hastaneler)
export class HospitalService {
  static async getAll(): Promise<Hospital[]> {
    await simulateApiDelay();
    return [...hospitals];
  }
}

// 10. Discover Service (Keşfet)
export class DiscoverService {
  static async getCollections(): Promise<Collection[]> {
    return getOfflineAwareData('discover_collections', async () => {
      await simulateApiDelay();
      return [...collections];
    }, [...collections]);
  }

  static async getCollectionById(id: string): Promise<Collection | null> {
    const sourceCollections = await this.getCollections();
    return sourceCollections.find((c) => c.id === id) || null;
  }

  static async getItemsByCollection(collectionId: string): Promise<GuideItem[]> {
    const [sourceCollections, allP, allB] = await Promise.all([
      this.getCollections(),
      PlacesService.getAll(),
      BusinessesService.getAll(),
    ]);
    const col = sourceCollections.find((c) => c.id === collectionId);
    if (!col) return [];

    const matchedItems: GuideItem[] = [];
    for (const itemId of col.itemIds) {
      const matchP = allP.find((p) => p.id === itemId);
      if (matchP) {
        matchedItems.push(matchP);
        continue;
      }
      const matchB = allB.find((b) => b.id === itemId);
      if (matchB) {
        matchedItems.push(matchB);
      }
    }
    return matchedItems;
  }

  static async getRandomRecommendations(count: number = 3): Promise<GuideItem[]> {
    const fallbackCombined: GuideItem[] = [
      ...places,
      ...businesses.filter((b) => ['Restoran', 'Kafe'].includes(b.type)),
    ];

    return getOfflineAwareData('discover_recommendations', async () => {
      await simulateApiDelay();
      const [allP, allB] = await Promise.all([
        PlacesService.getAll(),
        BusinessesService.getAll(),
      ]);
      const combined: GuideItem[] = [...allP, ...allB.filter((b) => ['Restoran', 'Kafe'].includes(b.type))];
      const shuffled = [...combined].sort(() => 0.5 - Math.random());
      return shuffled.slice(0, count);
    }, fallbackCombined.slice(0, count));
  }
}

/**
 * API ve Servis Katmanı Birleşik Facade Modülü.
 * Ekranların tek bir merkezden dinamik veri çekmesini sağlar.
 */
export const ApiService = {
  businesses: BusinessesService,
  pharmacies: PharmacyService,
  taxis: TaxiService,
  events: EventsService,
  news: NewsService,
  places: PlacesService,
  bus: BusService,
  emergency: EmergencyService,
  hospitals: HospitalService,
  discover: DiscoverService,

  /**
   * Kategori ID'sine göre ilgili servisi dinamik olarak çağırır.
   * @param categoryId Kategori Kimliği
   */
  getItemsByCategory: async (categoryId: CategoryType): Promise<GuideItem[]> => {
    switch (categoryId) {
      case 'işletmeler':
        return BusinessesService.getAll();
      case 'nöbetçi eczaneler':
        return PharmacyService.getAll();
      case 'taksi durakları':
        return TaxiService.getAll();
      case 'otobüs saatleri':
        return BusService.getAll();
      case 'gezilecek yerler':
        return PlacesService.getAll();
      case 'etkinlikler':
        return EventsService.getAll();
      case 'haberler':
        return NewsService.getAll();
      case 'acil numaralar':
        return EmergencyService.getAll();
      default:
        return [];
    }
  }
};
