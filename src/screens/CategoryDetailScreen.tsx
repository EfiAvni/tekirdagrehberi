import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
  Linking,
  ScrollView,
  Dimensions,
  ActivityIndicator,
  ImageBackground
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp, useIsFocused } from '@react-navigation/native';

import * as Location from 'expo-location';

import { RootStackParamList, GuideItem, CategoryType, Pharmacy, Business, TaxiStand, BusSchedule, Place, Event, News, EmergencyNumber } from '../types';
import { ApiService } from '../services/api';
import { callNumber, openMaps, calculateDistance, formatDistance } from '../utils/helpers';
import { CustomButton } from '../components/CustomButton';
import { getFavorites, toggleFavorite } from '../services/storageService';

type CategoryDetailScreenRouteProp = RouteProp<RootStackParamList, 'CategoryDetail'>;
type CategoryDetailScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'CategoryDetail'>;

interface CategoryDetailScreenProps {
  route: CategoryDetailScreenRouteProp;
  navigation: CategoryDetailScreenNavigationProp;
}

const { width } = Dimensions.get('window');

export const CategoryDetailScreen: React.FC<CategoryDetailScreenProps> = ({
  route,
  navigation
}) => {
  const { categoryId } = route.params;
  const [rawItems, setRawItems] = useState<GuideItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isFocused = useIsFocused();

  // Asenkron veri çekme
  const loadCategoryData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await ApiService.getItemsByCategory(categoryId);
      setRawItems(data);
    } catch (err) {
      console.error('Veri çekilirken hata oluştu:', err);
      setError('Veriler yüklenirken bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategoryData();
  }, [categoryId]);
  
  // Favori Kimlikleri
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());

  // Favori durumunu yükle
  const loadFavoritesState = async () => {
    const list = await getFavorites();
    setFavoriteIds(new Set(list.map((f) => f.id)));
  };

  useEffect(() => {
    if (isFocused) {
      loadFavoritesState();
    }
  }, [isFocused]);

  const handleToggleFavorite = async (item: GuideItem) => {
    const isNowFav = await toggleFavorite(item);
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (isNowFav) {
        next.add(item.id);
      } else {
        next.delete(item.id);
      }
      return next;
    });
  };

  // Filtreleme Durumları
  const [selectedDistrict, setSelectedDistrict] = useState<'Tümü' | 'Süleymanpaşa' | 'Çorlu' | 'Çerkezköy' | 'Şarköy'>('Tümü');
  const [selectedBusinessType, setSelectedBusinessType] = useState<'Tümü' | 'Restoran' | 'Kafe' | 'Otel' | 'Alışveriş'>('Tümü');
  
  // Otobüs Saatleri için seçili hat detayı (Accordion mantığı)
  const [expandedBusLine, setExpandedBusLine] = useState<string | null>(null);

  // Etkinlikler için Filtreleme Durumu
  const [selectedEventType, setSelectedEventType] = useState<'Tümü' | 'Konser' | 'Festival' | 'Tiyatro' | 'Spor' | 'Aile' | 'Gezi'>('Tümü');

  // Haberler için Filtreleme Durumu
  const [selectedNewsType, setSelectedNewsType] = useState<'Tümü' | 'Belediye' | 'Ulaşım' | 'Etkinlik' | 'Duyuru' | 'Yaşam' | 'Turizm'>('Tümü');

  // Konum bazlı sıralama durumları
  const [sortByDistance, setSortByDistance] = useState(false);
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);

  const DEFAULT_COORDS = { latitude: 40.9780, longitude: 27.5110 }; // Tekirdağ merkez

  const handleToggleDistanceSort = async () => {
    if (sortByDistance) {
      setSortByDistance(false);
      return;
    }
    
    try {
      setLocationLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced
        });
        setUserCoords({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude
        });
        setSortByDistance(true);
      } else {
        setUserCoords(DEFAULT_COORDS);
        setSortByDistance(true);
      }
    } catch (error) {
      console.warn('Konum alınırken hata oluştu:', error);
      setUserCoords(DEFAULT_COORDS);
      setSortByDistance(true);
    } finally {
      setLocationLoading(false);
    }
  };

  // Filtrelenmiş elemanlar listesi
  const filteredItems = useMemo(() => {
    let items = [...rawItems];
    
    if (categoryId === 'nöbetçi eczaneler') {
      const pharmacies = items as Pharmacy[];
      items = selectedDistrict === 'Tümü' ? pharmacies : pharmacies.filter(p => p.district === selectedDistrict);
    } else if (categoryId === 'işletmeler') {
      const businesses = items as Business[];
      items = selectedBusinessType === 'Tümü' ? businesses : businesses.filter(b => b.type === selectedBusinessType);
    } else if (categoryId === 'etkinlikler') {
      const eventsList = items as Event[];
      const todayStr = '2026-05-29'; // Projenin baz tarihi
      
      // Filtreleme yap
      const filtered = selectedEventType === 'Tümü' ? eventsList : eventsList.filter(e => e.type === selectedEventType);
      
      // Sıralama yap: önce yaklaşanlar (tarihe göre artan), sonra geçmiştekiler (tarihe göre azalan)
      const upcoming = filtered
        .filter(e => e.isoDate >= todayStr)
        .sort((a, b) => a.isoDate.localeCompare(b.isoDate));
        
      const past = filtered
        .filter(e => e.isoDate < todayStr)
        .sort((a, b) => b.isoDate.localeCompare(a.isoDate));
        
      items = [...upcoming, ...past];
    } else if (categoryId === 'haberler') {
      const newsList = items as News[];
      const filtered = selectedNewsType === 'Tümü' ? newsList : newsList.filter(n => n.type === selectedNewsType);
      items = filtered.sort((a, b) => b.isoDate.localeCompare(a.isoDate));
    }
    
    // Konuma göre sıralama (Sadece koordinatları olan kategoriler için - Etkinlikler konum sıralamasına girmesin, tarih bazlı sıralama korunsun)
    const hasCoordinates = ['işletmeler', 'nöbetçi eczaneler', 'taksi durakları', 'gezilecek yerler'].includes(categoryId);
    
    if (sortByDistance && hasCoordinates && userCoords) {
      items = items.map(item => {
        const geoItem = item as any;
        if (geoItem.latitude && geoItem.longitude) {
          const dist = calculateDistance(
            userCoords.latitude,
            userCoords.longitude,
            geoItem.latitude,
            geoItem.longitude
          );
          return { ...geoItem, distance: dist };
        }
        return { ...geoItem, distance: 99999 };
      }).sort((a, b) => (a.distance || 99999) - (b.distance || 99999));
    }
    
    return items;
  }, [categoryId, rawItems, selectedDistrict, selectedBusinessType, selectedEventType, selectedNewsType, sortByDistance, userCoords]);

  // Eczaneler için İlçe Filtre Çubuğu
  const renderDistrictFilter = () => (
    <View style={styles.filterOuterContainer}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterContainer}>
        {(['Tümü', 'Süleymanpaşa', 'Çorlu', 'Çerkezköy', 'Şarköy'] as const).map((dist) => (
          <TouchableOpacity
            key={dist}
            style={[styles.filterTab, selectedDistrict === dist && styles.activeFilterTab]}
            onPress={() => setSelectedDistrict(dist)}
            activeOpacity={0.7}
          >
            <Text style={[styles.filterTabText, selectedDistrict === dist && styles.activeFilterTabText]}>
              {dist}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  // İşletmeler için Tür Filtre Çubuğu
  const renderBusinessFilter = () => (
    <View style={styles.filterOuterContainer}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterContainer}>
        {(['Tümü', 'Restoran', 'Kafe', 'Otel', 'Alışveriş'] as const).map((type) => (
          <TouchableOpacity
            key={type}
            style={[styles.filterTab, selectedBusinessType === type && styles.activeFilterTab]}
            onPress={() => setSelectedBusinessType(type)}
            activeOpacity={0.7}
          >
            <Text style={[styles.filterTabText, selectedBusinessType === type && styles.activeFilterTabText]}>
              {type}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  // Etkinlikler için Tür Filtre Çubuğu
  const renderEventFilter = () => (
    <View style={styles.filterOuterContainer}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterContainer}>
        {(['Tümü', 'Konser', 'Festival', 'Tiyatro', 'Spor', 'Aile', 'Gezi'] as const).map((type) => (
          <TouchableOpacity
            key={type}
            style={[styles.filterTab, selectedEventType === type && styles.activeFilterTab]}
            onPress={() => setSelectedEventType(type)}
            activeOpacity={0.7}
          >
            <Text style={[styles.filterTabText, selectedEventType === type && styles.activeFilterTabText]}>
              {type}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  // Haberler için Tür Filtre Çubuğu
  const renderNewsFilter = () => (
    <View style={styles.filterOuterContainer}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterContainer}>
        {(['Tümü', 'Belediye', 'Ulaşım', 'Etkinlik', 'Duyuru', 'Yaşam', 'Turizm'] as const).map((type) => (
          <TouchableOpacity
            key={type}
            style={[styles.filterTab, selectedNewsType === type && styles.activeFilterTab]}
            onPress={() => setSelectedNewsType(type)}
            activeOpacity={0.7}
          >
            <Text style={[styles.filterTabText, selectedNewsType === type && styles.activeFilterTabText]}>
              {type}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  // 1. İşletmeler Kartı
  const renderBusinessItem = (business: Business) => (
    <TouchableOpacity
      activeOpacity={0.8}
      style={[styles.card, business.isSponsored && styles.sponsoredCard]}
      onPress={() => navigation.navigate('ItemDetail', { item: business, categoryId })}
    >
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleContainer}>
          {business.isSponsored && (
            <View style={styles.sponsoredBadge}>
              <MaterialIcons name="verified" size={10} color="#FFFFFF" style={{ marginRight: 2 }} />
              <Text style={styles.sponsoredBadgeText}>SPONSORLU</Text>
            </View>
          )}
          <Text style={styles.cardTitle}>{business.name}</Text>
          <View style={styles.badgeContainer}>
            <Text style={styles.badgeText}>
              {business.district} • {business.type}
              {sortByDistance && (business as any).distance !== undefined && ` • ${formatDistance((business as any).distance)}`}
            </Text>
          </View>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <TouchableOpacity
            style={styles.cardFavoriteBtn}
            onPress={() => handleToggleFavorite(business)}
            activeOpacity={0.6}
          >
            <MaterialIcons
              name={favoriteIds.has(business.id) ? "favorite" : "favorite-border"}
              size={22}
              color={favoriteIds.has(business.id) ? "#EF4444" : "#A0AEC0"}
            />
          </TouchableOpacity>
          <View style={[styles.ratingRow, { marginTop: 6 }]}>
            <MaterialIcons name="star" size={16} color="#F59E0B" />
            <Text style={styles.ratingText}>{business.rating}</Text>
          </View>
        </View>
      </View>
      <Text style={styles.cardDesc} numberOfLines={2}>{business.description}</Text>
      
      <View style={styles.cardDetailRow}>
        <MaterialIcons name="phone" size={16} color="#718096" />
        <Text style={styles.cardDetailText}>{business.phone}</Text>
      </View>

      <View style={styles.cardDetailRow}>
        <MaterialIcons name="location-on" size={16} color="#718096" />
        <Text style={styles.cardDetailText} numberOfLines={1}>{business.address}</Text>
      </View>
      
      <View style={styles.cardActions}>
        <CustomButton
          title="Ara"
          icon="call"
          type="outline"
          onPress={() => callNumber(business.phone)}
          style={styles.actionBtn}
        />
        <CustomButton
          title="Yol Tarifi"
          icon="directions"
          type="primary"
          onPress={() => openMaps(business.latitude, business.longitude, business.name)}
          style={styles.actionBtn}
        />
      </View>
    </TouchableOpacity>
  );

  // 2. Nöbetçi Eczaneler Kartı
  const renderPharmacyItem = (pharmacy: Pharmacy) => (
    <TouchableOpacity
      activeOpacity={0.8}
      style={[styles.card, styles.pharmacyCard]}
      onPress={() => navigation.navigate('ItemDetail', { item: pharmacy, categoryId })}
    >
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleContainer}>
          <Text style={[styles.cardTitle, { color: '#DC2626' }]}>{pharmacy.name}</Text>
          <View style={[styles.badgeContainer, { backgroundColor: '#FEE2E2' }]}>
            <Text style={[styles.badgeText, { color: '#DC2626' }]}>
              {pharmacy.district}
              {sortByDistance && (pharmacy as any).distance !== undefined && ` • ${formatDistance((pharmacy as any).distance)}`}
            </Text>
          </View>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <TouchableOpacity
            style={styles.cardFavoriteBtn}
            onPress={() => handleToggleFavorite(pharmacy)}
            activeOpacity={0.6}
          >
            <MaterialIcons
              name={favoriteIds.has(pharmacy.id) ? "favorite" : "favorite-border"}
              size={22}
              color={favoriteIds.has(pharmacy.id) ? "#EF4444" : "#A0AEC0"}
            />
          </TouchableOpacity>
          <View style={[styles.ratingRow, { marginTop: 6 }]}>
            <MaterialIcons name="star" size={16} color="#F59E0B" />
            <Text style={styles.ratingText}>5.0</Text>
          </View>
        </View>
      </View>
      
      <Text style={styles.cardDesc}>Bugün Tekirdağ genelinde nöbetçi eczanedir. Saatler: {pharmacy.workingHours}</Text>
      
      <View style={styles.cardDetailRow}>
        <MaterialIcons name="phone" size={16} color="#718096" />
        <Text style={styles.cardDetailText}>{pharmacy.phone}</Text>
      </View>

      <View style={styles.cardDetailRow}>
        <MaterialIcons name="location-on" size={16} color="#718096" />
        <Text style={styles.cardDetailText}>{pharmacy.address}</Text>
      </View>
      
      <View style={styles.cardActions}>
        <CustomButton
          title="Ara"
          icon="call"
          type="outline"
          onPress={() => callNumber(pharmacy.phone)}
          style={styles.actionBtn}
        />
        <CustomButton
          title="Yol Tarifi"
          icon="directions"
          type="danger"
          onPress={() => openMaps(pharmacy.latitude, pharmacy.longitude, pharmacy.name + ' Eczanesi')}
          style={styles.actionBtn}
        />
      </View>
    </TouchableOpacity>
  );

  // 3. Taksi Durakları Kartı
  const renderTaxiItem = (stand: TaxiStand) => (
    <TouchableOpacity
      activeOpacity={0.8}
      style={styles.card}
      onPress={() => navigation.navigate('ItemDetail', { item: stand, categoryId })}
    >
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleContainer}>
          <Text style={styles.cardTitle}>{stand.name}</Text>
          <View style={[styles.badgeContainer, { backgroundColor: '#FEF3C7' }]}>
            <Text style={[styles.badgeText, { color: '#D97706' }]}>
              {stand.district}
              {sortByDistance && (stand as any).distance !== undefined && ` • ${formatDistance((stand as any).distance)}`}
            </Text>
          </View>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <TouchableOpacity
            style={styles.cardFavoriteBtn}
            onPress={() => handleToggleFavorite(stand)}
            activeOpacity={0.6}
          >
            <MaterialIcons
              name={favoriteIds.has(stand.id) ? "favorite" : "favorite-border"}
              size={22}
              color={favoriteIds.has(stand.id) ? "#EF4444" : "#A0AEC0"}
            />
          </TouchableOpacity>
          <View style={[styles.ratingRow, { marginTop: 6 }]}>
            <MaterialIcons name="star" size={16} color="#F59E0B" />
            <Text style={styles.ratingText}>4.7</Text>
          </View>
        </View>
      </View>
      
      <Text style={styles.cardDesc}>Tekirdağ genelinde 7/24 güvenli, hızlı ve konforlu ulaşım hizmeti sağlayan taksi durağı.</Text>

      <View style={styles.cardDetailRow}>
        <MaterialIcons name="phone" size={16} color="#718096" />
        <Text style={styles.cardDetailText}>{stand.phone}</Text>
      </View>

      <View style={styles.cardDetailRow}>
        <MaterialIcons name="location-on" size={16} color="#718096" />
        <Text style={styles.cardDetailText}>{stand.address}</Text>
      </View>
      
      <View style={styles.cardActions}>
        <CustomButton
          title="Hemen Çağır"
          icon="phone-in-talk"
          type="secondary"
          onPress={() => callNumber(stand.phone)}
          style={styles.actionBtn}
        />
        <CustomButton
          title="Durağı Göster"
          icon="location-pin"
          type="outline"
          onPress={() => openMaps(stand.latitude, stand.longitude, stand.name)}
          style={styles.actionBtn}
        />
      </View>
    </TouchableOpacity>
  );

  // 4. Otobüs Saatleri Kartı
  const renderBusItem = (bus: BusSchedule) => (
    <TouchableOpacity
      activeOpacity={0.8}
      style={styles.card}
      onPress={() => navigation.navigate('ItemDetail', { item: bus, categoryId })}
    >
      <View style={styles.cardHeader}>
        <View style={styles.busTitleContainer}>
          <View style={styles.busIconBadge}>
            <MaterialIcons name="directions-bus" size={20} color="#FFFFFF" />
          </View>
          <View style={{ marginLeft: 12, flex: 1 }}>
            <Text style={styles.busTitle}>{bus.name}</Text>
            <View style={[styles.badgeContainer, { alignSelf: 'flex-start', marginTop: 2 }]}>
              <Text style={styles.badgeText}>Süleymanpaşa</Text>
            </View>
          </View>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <TouchableOpacity
            style={styles.cardFavoriteBtn}
            onPress={() => handleToggleFavorite(bus)}
            activeOpacity={0.6}
          >
            <MaterialIcons
              name={favoriteIds.has(bus.id) ? "favorite" : "favorite-border"}
              size={22}
              color={favoriteIds.has(bus.id) ? "#EF4444" : "#A0AEC0"}
            />
          </TouchableOpacity>
          <View style={[styles.ratingRow, { marginTop: 6 }]}>
            <MaterialIcons name="star" size={16} color="#F59E0B" />
            <Text style={styles.ratingText}>4.5</Text>
          </View>
        </View>
      </View>

      <Text style={styles.cardDesc} numberOfLines={2}>
        Güzergah: {bus.route}. Sefer saatleri ve kalkış detayları için tıklayın.
      </Text>

      <View style={styles.cardDetailRow}>
        <MaterialIcons name="phone" size={16} color="#718096" />
        <Text style={styles.cardDetailText}>153 (Belediye Ulaşım)</Text>
      </View>

      <View style={styles.cardDetailRow}>
        <MaterialIcons name="location-on" size={16} color="#718096" />
        <Text style={styles.cardDetailText}>Tekirdağ Şehir İçi Ulaşım Hattı</Text>
      </View>

      <View style={styles.cardActions}>
        <CustomButton
          title="Sefer Saatlerini Gör"
          icon="schedule"
          type="outline"
          onPress={() => navigation.navigate('ItemDetail', { item: bus, categoryId })}
          style={{ flex: 1 }}
        />
      </View>
    </TouchableOpacity>
  );

  // 5. Gezilecek Yerler Kartı
  const renderPlaceItem = (place: Place) => (
    <TouchableOpacity
      activeOpacity={0.8}
      style={styles.card}
      onPress={() => navigation.navigate('ItemDetail', { item: place, categoryId })}
    >
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleContainer}>
          <Text style={styles.cardTitle}>{place.name}</Text>
          <View style={[styles.badgeContainer, { backgroundColor: '#F3E8FF' }]}>
            <Text style={[styles.badgeText, { color: '#8B5CF6' }]}>
              {place.district}
              {sortByDistance && (place as any).distance !== undefined && ` • ${formatDistance((place as any).distance)}`}
            </Text>
          </View>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <TouchableOpacity
            style={styles.cardFavoriteBtn}
            onPress={() => handleToggleFavorite(place)}
            activeOpacity={0.6}
          >
            <MaterialIcons
              name={favoriteIds.has(place.id) ? "favorite" : "favorite-border"}
              size={22}
              color={favoriteIds.has(place.id) ? "#EF4444" : "#A0AEC0"}
            />
          </TouchableOpacity>
          <View style={[styles.ratingRow, { marginTop: 6 }]}>
            <MaterialIcons name="star" size={16} color="#F59E0B" />
            <Text style={styles.ratingText}>{place.rating}</Text>
          </View>
        </View>
      </View>
      <Text style={styles.cardDesc} numberOfLines={2}>{place.description}</Text>
      
      <View style={styles.cardDetailRow}>
        <MaterialIcons name="phone" size={16} color="#718096" />
        <Text style={styles.cardDetailText}>İrtibat Numarası Yok</Text>
      </View>

      <View style={styles.cardDetailRow}>
        <MaterialIcons name="location-on" size={16} color="#718096" />
        <Text style={styles.cardDetailText} numberOfLines={1}>{place.address}</Text>
      </View>

      <View style={styles.cardActions}>
        <CustomButton
          title="Keşfet & İpuçları"
          icon="wb-incandescent"
          type="outline"
          onPress={() => navigation.navigate('ItemDetail', { item: place, categoryId })}
          style={{ flex: 1 }}
        />
      </View>
    </TouchableOpacity>
  );

  // 6. Etkinlikler Kartı
  const renderEventItem = (event: Event, index: number) => {
    const isPast = event.isoDate < '2026-05-29';
    const isFirstPast = isPast && (index === 0 || (filteredItems[index - 1] as Event).isoDate >= '2026-05-29');
    const isFirstUpcoming = !isPast && index === 0;

    return (
      <View>
        {isFirstUpcoming && (
          <View style={styles.sectionDividerContainer}>
            <View style={styles.sectionDividerLine} />
            <Text style={styles.sectionDividerText}>Yaklaşan Etkinlikler</Text>
            <View style={styles.sectionDividerLine} />
          </View>
        )}
        {isFirstPast && (
          <View style={styles.sectionDividerContainer}>
            <View style={styles.sectionDividerLine} />
            <Text style={styles.sectionDividerText}>Geçmiş Etkinlikler</Text>
            <View style={styles.sectionDividerLine} />
          </View>
        )}
        <TouchableOpacity
          activeOpacity={0.8}
          style={[styles.card, isPast && { opacity: 0.65 }]}
          onPress={() => navigation.navigate('ItemDetail', { item: event, categoryId })}
        >
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleContainer}>
              <Text style={styles.cardTitle}>{event.name}</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>
                <View style={[styles.badgeContainer, { backgroundColor: isPast ? '#EDF2F7' : '#FCE7F3', marginRight: 6 }]}>
                  <Text style={[styles.badgeText, { color: isPast ? '#4A5568' : '#EC4899' }]}>
                    {event.district} • {event.type}
                  </Text>
                </View>
                <View style={[styles.badgeContainer, { backgroundColor: isPast ? '#E2E8F0' : '#F3E8FF' }]}>
                  <Text style={[styles.badgeText, { color: isPast ? '#718096' : '#8B5CF6' }]}>
                    {event.admission}
                  </Text>
                </View>
              </View>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <TouchableOpacity
                style={styles.cardFavoriteBtn}
                onPress={() => handleToggleFavorite(event)}
                activeOpacity={0.6}
              >
                <MaterialIcons
                  name={favoriteIds.has(event.id) ? "favorite" : "favorite-border"}
                  size={22}
                  color={favoriteIds.has(event.id) ? "#EF4444" : "#A0AEC0"}
                />
              </TouchableOpacity>
              {isPast && (
                <View style={[styles.ratingRow, { marginTop: 6, backgroundColor: '#E2E8F0', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }]}>
                  <Text style={{ fontSize: 9, fontWeight: '800', color: '#718096' }}>TAMAMLANDI</Text>
                </View>
              )}
            </View>
          </View>
          
          <Text style={styles.cardDesc} numberOfLines={2}>{event.description}</Text>
          
          <View style={styles.eventTimeRow}>
            <View style={styles.eventTimeCol}>
              <MaterialIcons name="event" size={16} color={isPast ? "#718096" : "#EC4899"} style={{ marginRight: 4 }} />
              <Text style={[styles.eventTimeText, isPast && { color: '#718096' }]}>{event.date}</Text>
            </View>
            <View style={[styles.eventTimeCol, { marginLeft: 16 }]}>
              <MaterialIcons name="access-time" size={16} color={isPast ? "#718096" : "#EC4899"} style={{ marginRight: 4 }} />
              <Text style={[styles.eventTimeText, isPast && { color: '#718096' }]}>{event.time}</Text>
            </View>
          </View>

          <View style={styles.cardDetailRow}>
            <MaterialIcons name="location-on" size={16} color="#718096" />
            <Text style={styles.cardDetailText} numberOfLines={1}>{event.location}</Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  // 7. Haberler Kartı
  const renderNewsItem = (newsItem: News) => {
    const themeColor = newsItem.isAnnouncement ? '#DC2626' : '#2B6CB0';
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        style={[styles.card, newsItem.isAnnouncement && { borderColor: '#FCA5A5', borderWidth: 1.5 }]}
        onPress={() => navigation.navigate('ItemDetail', { item: newsItem, categoryId })}
      >
        {newsItem.image && (
          <ImageBackground
            source={{ uri: newsItem.image }}
            style={styles.newsDetailCardImage}
            imageStyle={{ borderRadius: 12 }}
          />
        )}
        <View style={styles.cardHeader}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', flex: 0.85 }}>
            <View style={[styles.badgeContainer, { backgroundColor: newsItem.isAnnouncement ? '#FEE2E2' : '#EBF8FF', marginRight: 8, marginTop: 0 }]}>
              <Text style={[styles.badgeText, { color: newsItem.isAnnouncement ? '#DC2626' : '#2B6CB0' }]}>
                {newsItem.isAnnouncement ? 'DUYURU' : newsItem.type}
              </Text>
            </View>
            <View style={styles.newsDateRow}>
              <MaterialIcons name="schedule" size={14} color="#718096" style={{ marginRight: 4 }} />
              <Text style={styles.newsDateText}>{newsItem.date}</Text>
            </View>
          </View>
          
          <TouchableOpacity
            style={styles.cardFavoriteBtn}
            onPress={() => handleToggleFavorite(newsItem)}
            activeOpacity={0.6}
          >
            <MaterialIcons
              name={favoriteIds.has(newsItem.id) ? "favorite" : "favorite-border"}
              size={20}
              color={favoriteIds.has(newsItem.id) ? "#EF4444" : "#A0AEC0"}
            />
          </TouchableOpacity>
        </View>
        
        <Text style={[styles.cardTitle, { marginBottom: 6, fontSize: 16, marginTop: 6 }]} numberOfLines={2}>
          {newsItem.title}
        </Text>
        <Text style={styles.cardDesc} numberOfLines={2}>{newsItem.summary}</Text>

        <View style={styles.cardDetailRow}>
          <MaterialIcons name="business" size={16} color="#718096" />
          <Text style={styles.cardDetailText} numberOfLines={1}>Kaynak: {newsItem.source}</Text>
        </View>

        <Text style={[styles.readMoreText, { color: themeColor }]}>Devamını Oku ve Paylaş →</Text>
      </TouchableOpacity>
    );
  };

  // 8. Acil Numaralar Kartı
  const renderEmergencyItem = (emerg: EmergencyNumber) => (
    <TouchableOpacity
      activeOpacity={0.8}
      style={styles.card}
      onPress={() => navigation.navigate('ItemDetail', { item: emerg, categoryId })}
    >
      <View style={styles.emergencyRow}>
        <View style={styles.emergencyLeft}>
          <View style={styles.emergencyIconBadge}>
            <MaterialIcons name={emerg.icon as any} size={22} color="#FFFFFF" />
          </View>
          <View style={{ marginLeft: 12, flex: 0.75 }}>
            <Text style={styles.emergencyName}>{emerg.name}</Text>
            <View style={[styles.badgeContainer, { alignSelf: 'flex-start', backgroundColor: '#FEF2F2', marginTop: 4 }]}>
              <Text style={[styles.badgeText, { color: '#DC2626' }]}>Tekirdağ Genel</Text>
            </View>
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity
            style={[styles.cardFavoriteBtn, { marginRight: 12 }]}
            onPress={() => handleToggleFavorite(emerg)}
            activeOpacity={0.6}
          >
            <MaterialIcons
              name={favoriteIds.has(emerg.id) ? "favorite" : "favorite-border"}
              size={22}
              color={favoriteIds.has(emerg.id) ? "#EF4444" : "#A0AEC0"}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.emergencyCallBtn}
            onPress={() => callNumber(emerg.number)}
            activeOpacity={0.7}
          >
            <MaterialIcons name="phone" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
            <Text style={styles.emergencyCallBtnText}>{emerg.number}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  // Ana eleman render seçicisi
  const renderItem = ({ item, index }: { item: GuideItem; index: number }) => {
    switch (categoryId) {
      case 'işletmeler':
        return renderBusinessItem(item as Business);
      case 'nöbetçi eczaneler':
        return renderPharmacyItem(item as Pharmacy);
      case 'taksi durakları':
        return renderTaxiItem(item as TaxiStand);
      case 'otobüs saatleri':
        return renderBusItem(item as BusSchedule);
      case 'gezilecek yerler':
        return renderPlaceItem(item as Place);
      case 'etkinlikler':
        return renderEventItem(item as Event, index);
      case 'haberler':
        return renderNewsItem(item as News);
      case 'acil numaralar':
        return renderEmergencyItem(item as EmergencyNumber);
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      {/* Kategori Bazlı Filtrelerin Eklenmesi */}
      {categoryId === 'nöbetçi eczaneler' && renderDistrictFilter()}
      {categoryId === 'işletmeler' && renderBusinessFilter()}
      {categoryId === 'etkinlikler' && renderEventFilter()}
      {categoryId === 'haberler' && renderNewsFilter()}

      {/* Konum Bazlı Sıralama Butonu */}
      {['işletmeler', 'nöbetçi eczaneler', 'taksi durakları', 'gezilecek yerler'].includes(categoryId) && !loading && !error && (
        <View style={styles.sortBarContainer}>
          <TouchableOpacity
            style={[styles.sortButton, sortByDistance && styles.activeSortButton]}
            onPress={handleToggleDistanceSort}
            activeOpacity={0.7}
            disabled={locationLoading}
          >
            <MaterialIcons
              name={sortByDistance ? "location-on" : "location-searching"}
              size={16}
              color={sortByDistance ? "#FFFFFF" : "#2B6CB0"}
            />
            <Text style={[styles.sortButtonText, sortByDistance && styles.activeSortButtonText]}>
              {locationLoading ? 'Konum Alınıyor...' : sortByDistance ? 'Yakınlığa Göre Sıralı' : 'Yakınıma Göre Sırala'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2B6CB0" />
          <Text style={styles.loadingText}>İçerikler yükleniyor...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <MaterialIcons name="error-outline" size={48} color="#EF4444" style={{ marginBottom: 12 }} />
          <Text style={styles.errorTitle}>Hata Oluştu</Text>
          <Text style={styles.errorText}>{error}</Text>
          <CustomButton
            title="Tekrar Dene"
            icon="refresh"
            type="primary"
            onPress={loadCategoryData}
            style={styles.retryBtn}
          />
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <MaterialIcons name="info-outline" size={48} color="#A0AEC0" />
              <Text style={styles.emptyText}>Kayıt bulunamadı.</Text>
              <Text style={styles.emptySubText}>Seçtiğiniz filtrelere ait uygun içerik bulunmuyor.</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7FAFC',
  },
  listContent: {
    padding: 16,
  },
  sortBarContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF2F7',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF8FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#BEE3F8',
  },
  activeSortButton: {
    backgroundColor: '#2B6CB0',
    borderColor: '#2B6CB0',
  },
  sortButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2B6CB0',
    marginLeft: 6,
  },
  activeSortButtonText: {
    color: '#FFFFFF',
  },
  
  // Filtre Stilleri
  filterOuterContainer: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EDF2F7',
    paddingVertical: 8,
  },
  filterContainer: {
    paddingHorizontal: 16,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#EDF2F7',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  activeFilterTab: {
    backgroundColor: '#2B6CB0',
    borderColor: '#2B6CB0',
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4A5568',
  },
  activeFilterTabText: {
    color: '#FFFFFF',
  },

  // Kart Genel Stilleri
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    ...Platform.select({
      ios: {
        shadowColor: '#2D3748',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  pharmacyCard: {
    borderColor: '#FCA5A5', // Light red border for pharmacies
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  cardTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    flex: 0.85,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2D3748',
    marginRight: 8,
  },
  badgeContainer: {
    backgroundColor: '#EBF8FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#2B6CB0',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2D3748',
    marginLeft: 4,
  },
  cardDesc: {
    fontSize: 13,
    color: '#4A5568',
    lineHeight: 18,
    marginBottom: 12,
  },
  cardDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  cardDetailText: {
    fontSize: 12,
    color: '#718096',
    marginLeft: 6,
    fontWeight: '500',
    flex: 1,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#EDF2F7',
    paddingTop: 12,
  },
  actionBtn: {
    flex: 0.48,
    height: 40,
    paddingVertical: 0,
  },

  // Nöbetçi Eczane Özel Stilleri
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DEF7EC',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  pulseIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#0E9F6E',
    marginRight: 6,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0E9F6E',
  },

  // Otobüs Saatleri Özel Stilleri
  busHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  busTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 0.85,
  },
  busIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
  },
  busTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#2D3748',
  },
  busRoute: {
    fontSize: 12,
    color: '#718096',
    marginTop: 2,
    fontWeight: '500',
  },
  busDetailContainer: {
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#EDF2F7',
    paddingTop: 14,
  },
  busScheduleTable: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  busScheduleColumn: {
    flex: 0.48,
  },
  busScheduleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  busScheduleHeaderText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2B6CB0',
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  timeBadge: {
    backgroundColor: '#EBF8FF',
    color: '#2B6CB0',
    fontSize: 11,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 6,
    marginBottom: 6,
    textAlign: 'center',
  },
  weekendBadge: {
    backgroundColor: '#FFFAF0',
    color: '#DD6B20',
  },

  // Etkinlikler Özel Stilleri
  eventTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  eventTimeCol: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eventTimeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2D3748',
  },

  // Haberler Özel Stilleri
  newsDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  newsDateText: {
    fontSize: 11,
    color: '#718096',
    fontWeight: '600',
  },
  readMoreText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2B6CB0',
    marginTop: 8,
  },

  // Acil Numaralar Özel Stilleri
  emergencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  emergencyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  emergencyIconBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#14B8A6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emergencyName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2D3748',
  },
  emergencyCallBtn: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  emergencyCallBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },

  // Boş Liste Tasarımı
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 80,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#718096',
    marginTop: 12,
  },
  emptySubText: {
    fontSize: 13,
    color: '#A0AEC0',
    marginTop: 4,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  cardFavoriteBtn: {
    padding: 6,
    borderRadius: 16,
    backgroundColor: '#F7FAFC',
    borderWidth: 1,
    borderColor: '#EDF2F7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Loading & Error Stilleri
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F7FAFC',
    minHeight: 300,
  },
  loadingText: {
    fontSize: 14,
    color: '#718096',
    marginTop: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#F7FAFC',
    minHeight: 300,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2D3748',
    marginTop: 12,
    marginBottom: 6,
  },
  errorText: {
    fontSize: 13,
    color: '#718096',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
    paddingHorizontal: 16,
  },
  retryBtn: {
    paddingHorizontal: 24,
    height: 40,
    minHeight: 40,
  },
  sectionDividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
    paddingHorizontal: 8,
  },
  sectionDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  sectionDividerText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#718096',
    marginHorizontal: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  newsDetailCardImage: {
    width: '100%',
    height: 150,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
  },
  sponsoredCard: {
    borderColor: '#D4AF37', // Gold border
    borderWidth: 1.5,
    backgroundColor: '#FFFDF0', // Elegant premium soft gold bg
  },
  sponsoredBadge: {
    backgroundColor: '#D4AF37',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 6,
    marginBottom: 4,
  },
  sponsoredBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
});
export default CategoryDetailScreen;
