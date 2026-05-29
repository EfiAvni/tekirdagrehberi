import React, { useState, useEffect, useMemo } from 'react';
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Platform,
  Dimensions,
  TouchableOpacity,
  FlatList,
  ActivityIndicator
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CompositeNavigationProp, useIsFocused } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

import * as Location from 'expo-location';

import { RootStackParamList, BottomTabParamList, GuideItem, CategoryType, Event, News, Business } from '../types';
import { businesses, categories, places } from '../data/mockData';
import { ApiService } from '../services/api';
import { SearchBar } from '../components/SearchBar';
import { CategoryCard } from '../components/CategoryCard';
import { QuickEmergency } from '../components/QuickEmergency';
import { CustomButton } from '../components/CustomButton';
import { getLastVisited } from '../services/storageService';
import { getCommunityRating } from '../services/communityService';
import { checkInternetConnection, formatSyncTime, getLatestSyncTime } from '../services/offlineCacheService';
import { calculateDistance, formatDistance, openMaps } from '../utils/helpers';

type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<BottomTabParamList, 'HomeTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

interface HomeScreenProps {
  navigation: HomeScreenNavigationProp;
}

const { width } = Dimensions.get('window');

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [lastVisited, setLastVisited] = useState<GuideItem[]>([]);
  const isFocused = useIsFocused();

  // API Veri Durumları
  const [allItems, setAllItems] = useState<{ item: GuideItem; categoryId: CategoryType }[]>([]);
  const [weekendEvents, setWeekendEvents] = useState<Event[]>([]);
  const [latestNews, setLatestNews] = useState<News[]>([]);
  const [randomRecommendations, setRandomRecommendations] = useState<GuideItem[]>([]);
  const [communityFavorites, setCommunityFavorites] = useState<
    { item: Business; score: number; reviewCount: number }[]
  >([]);
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [lastSyncLabel, setLastSyncLabel] = useState('Henüz senkronize edilmedi');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Konum Durumları
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationPermission, setLocationPermission] = useState<boolean | null>(null);

  const DEFAULT_COORDS = { latitude: 40.9780, longitude: 27.5110 }; // Tekirdağ merkez

  // Verileri API Servisinden asenkron çek
  const loadAllData = async () => {
    try {
      setLoading(true);
      setError(null);
      const isOnline = await checkInternetConnection();
      setIsOfflineMode(!isOnline);

      // Tüm kategorilerin verilerini paralel olarak yükle (Performanslı!)
      const promises = categories.map(async (cat) => {
        const items = await ApiService.getItemsByCategory(cat.id);
        return items.map((item) => ({ item, categoryId: cat.id }));
      });

      const results = await Promise.all(promises);
      setAllItems(results.flat());

      // Hafta sonu etkinliklerini yükle
      const wEvents = await ApiService.events.getWeekend();
      setWeekendEvents(wEvents);

      // En son haberleri yükle
      const lNews = await ApiService.news.getLatest(3);
      setLatestNews(lNews);

      // Rastgele önerileri yükle
      const recommendations = await ApiService.discover.getRandomRecommendations(3);
      setRandomRecommendations(recommendations);

      const topRatedBusinesses = await Promise.all(
        businesses.map(async (business) => {
          const community = await getCommunityRating(business.id);
          return {
            item: business,
            score: community.count > 0 ? community.average : business.rating,
            reviewCount: community.count,
          };
        })
      );
      setCommunityFavorites(
        topRatedBusinesses
          .sort((a, b) => b.score - a.score || b.item.rating - a.item.rating)
          .slice(0, 4)
      );

      const latestSync = await getLatestSyncTime([
        'businesses',
        'events',
        'news',
        'places',
        'discover_collections',
        'discover_recommendations',
      ]);
      setLastSyncLabel(formatSyncTime(latestSync));
    } catch (err) {
      console.error('Veri yüklenirken hata oluştu:', err);
      setError('Veriler yüklenirken bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleRefreshRecommendations = async () => {
    try {
      const recommendations = await ApiService.discover.getRandomRecommendations(3);
      setRandomRecommendations(recommendations);
    } catch (err) {
      console.warn('Öneriler yenilenirken hata:', err);
    }
  };

  // Son gezilenleri yükle
  useEffect(() => {
    if (isFocused) {
      const loadVisited = async () => {
        const visitedList = await getLastVisited();
        setLastVisited(visitedList);
      };
      loadVisited();
    }
  }, [isFocused]);

  // Konum bilgisini al
  useEffect(() => {
    const getPermissionAndLocation = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          setLocationPermission(true);
          const location = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          setUserCoords({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          });
        } else {
          setLocationPermission(false);
          setUserCoords(DEFAULT_COORDS);
        }
      } catch (err) {
        console.warn('Konum alınırken hata oluştu:', err);
        setLocationPermission(false);
        setUserCoords(DEFAULT_COORDS);
      }
    };

    getPermissionAndLocation();
  }, []);

  // Koordinatları olan tüm öğeleri birleştir (Yüklenen tüm verilerden filtrele)
  const allGeoItems = useMemo(() => {
    return allItems
      .filter(({ item, categoryId }) =>
        ['işletmeler', 'nöbetçi eczaneler', 'taksi durakları', 'gezilecek yerler'].includes(categoryId) &&
        'latitude' in item &&
        'longitude' in item &&
        item.latitude &&
        item.longitude
      )
      .map(({ item }) => item as GuideItem & { latitude: number; longitude: number });
  }, [allItems]);

  // Yakındaki 5 yeri bul ve sırala
  const nearbyItems = useMemo(() => {
    if (!userCoords || allGeoItems.length === 0) return [];
    
    return allGeoItems
      .map((item) => {
        const dist = calculateDistance(
          userCoords.latitude,
          userCoords.longitude,
          item.latitude,
          item.longitude
        );
        return { ...item, distance: dist };
      })
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 5);
  }, [userCoords, allGeoItems]);

  // Arama filtreleme
  const getFilteredResults = () => {
    if (!searchQuery.trim()) return [];
    
    const query = searchQuery.toLowerCase();
    return allItems.filter(({ item }) => {
      const name = 'name' in item ? item.name : 'title' in item ? item.title : '';
      const desc = 'description' in item ? item.description : 'summary' in item ? item.summary : '';
      const address = 'address' in item ? item.address : '';
      
      return (
        name.toLowerCase().includes(query) ||
        desc.toLowerCase().includes(query) ||
        address.toLowerCase().includes(query)
      );
    });
  };

  const filteredResults = getFilteredResults();
  const featuredPlace = places[0]; // Uçmakdere'yi öne çıkan yapıyoruz

  return (
    <View style={styles.container}>
      {/* Search Bar - Fixed at top */}
      <View style={styles.searchContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="İşletme, mekan veya hizmet arayın..."
          editable={!loading}
        />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2B6CB0" />
          <Text style={styles.loadingText}>Tekirdağ Rehberi verileri yükleniyor...</Text>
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
            onPress={loadAllData}
            style={styles.retryBtn}
          />
        </View>
      ) : searchQuery.trim().length > 0 ? (
        // Arama Sonuçları Ekranı
        <FlatList
          data={filteredResults}
          keyExtractor={(item, index) => `${item.categoryId}_${index}`}
          contentContainerStyle={styles.searchResultsContainer}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <MaterialIcons name="search-off" size={48} color="#A0AEC0" />
              <Text style={styles.emptyText}>Sonuç bulunamadı.</Text>
              <Text style={styles.emptySubText}>Farklı anahtar kelimelerle aramayı deneyin.</Text>
            </View>
          }
          renderItem={({ item }) => {
            const name = 'name' in item.item ? item.item.name : 'title' in item.item ? item.item.title : '';
            return (
              <TouchableOpacity
                style={styles.searchResultCard}
                onPress={() => {
                  setSearchQuery('');
                  navigation.navigate('ItemDetail', {
                    item: item.item,
                    categoryId: item.categoryId
                  });
                }}
              >
                <View style={styles.searchResultRow}>
                  <View style={styles.searchResultLeft}>
                    <MaterialIcons
                      name={
                        item.categoryId === 'nöbetçi eczaneler'
                          ? 'local-pharmacy'
                          : item.categoryId === 'gezilecek yerler'
                          ? 'explore'
                          : item.categoryId === 'işletmeler'
                          ? 'storefront'
                          : 'star-outline'
                      }
                      size={24}
                      color="#2B6CB0"
                    />
                    <View style={styles.searchResultTextContainer}>
                      <Text style={styles.searchResultTitle} numberOfLines={1}>{name}</Text>
                      <Text style={styles.searchResultCategory}>
                        {categories.find((c) => c.id === item.categoryId)?.title || item.categoryId}
                      </Text>
                    </View>
                  </View>
                  <MaterialIcons name="chevron-right" size={20} color="#718096" />
                </View>
              </TouchableOpacity>
            );
          }}
        />
      ) : (
        // Ana Sayfa Akışı
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Karşılama ve Hava Durumu Widget'ı */}
          <View style={styles.welcomeCard}>
            <View>
              <Text style={styles.welcomeText}>Tekirdağ'a Hoş Geldiniz</Text>
              <Text style={styles.subWelcomeText}>Mavi ve yeşilin buluştuğu şehir</Text>
            </View>
            <View style={styles.welcomeActions}>
              <TouchableOpacity
                activeOpacity={0.75}
                style={styles.notificationShortcut}
                onPress={() => navigation.navigate('Notifications')}
              >
                <MaterialIcons name="notifications" size={21} color="#2B6CB0" />
                <View style={styles.notificationDot} />
              </TouchableOpacity>
              <View style={styles.weatherWidget}>
                <MaterialIcons name="wb-sunny" size={24} color="#F59E0B" />
                <Text style={styles.weatherTemp}>24°C</Text>
                <Text style={styles.weatherInfo}>Süleymanpaşa</Text>
              </View>
            </View>
          </View>

          <View style={styles.accountShortcutRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.accountShortcut}
              onPress={() => navigation.navigate('Favorites')}
            >
              <View style={[styles.accountShortcutIcon, { backgroundColor: '#FEF2F2' }]}>
                <MaterialIcons name="favorite" size={18} color="#EF4444" />
              </View>
              <View style={styles.accountShortcutTextWrap}>
                <Text style={styles.accountShortcutTitle}>Favorilerim</Text>
                <Text style={styles.accountShortcutMeta}>Kaydedilenler</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.accountShortcut}
              onPress={() => navigation.navigate('Profile')}
            >
              <View style={[styles.accountShortcutIcon, { backgroundColor: '#EBF8FF' }]}>
                <MaterialIcons name="person" size={18} color="#2B6CB0" />
              </View>
              <View style={styles.accountShortcutTextWrap}>
                <Text style={styles.accountShortcutTitle}>Hesabım</Text>
                <Text style={styles.accountShortcutMeta}>Profil ve rozetler</Text>
              </View>
            </TouchableOpacity>
          </View>

          {isOfflineMode && (
            <View style={[styles.offlineBanner, styles.offlineBannerActive]}>
              <View style={styles.offlineBannerLeft}>
                <View style={[styles.offlineIcon, styles.offlineIconActive]}>
                  <MaterialIcons name="cloud-off" size={16} color="#DD6B20" />
                </View>
                <View style={styles.offlineTextWrap}>
                  <Text style={styles.offlineTitle}>Çevrimdışı Mod</Text>
                  <Text style={styles.offlineSubtitle}>Son senkronizasyon: {lastSyncLabel}</Text>
                </View>
              </View>
              <TouchableOpacity activeOpacity={0.7} onPress={loadAllData} style={styles.offlineRefresh}>
                <MaterialIcons name="sync" size={16} color="#2B6CB0" />
              </TouchableOpacity>
            </View>
          )}

          {/* Hızlı Acil Butonları */}
          <QuickEmergency onViewAllPress={() => navigation.navigate('EmergencyTab')} />

          {/* Günün Öne Çıkanı - Uçmakdere */}
          <Text style={styles.sectionTitle}>Günün Keşfi</Text>
          <TouchableOpacity
            activeOpacity={0.9}
            style={styles.featuredCard}
            onPress={() =>
              navigation.navigate('ItemDetail', {
                item: featuredPlace,
                categoryId: 'gezilecek yerler',
              })
            }
          >
            <ImageBackground
              source={{ uri: featuredPlace.image }}
              style={styles.featuredImage}
              imageStyle={{ borderRadius: 20 }}
            >
              <View style={styles.featuredOverlay}>
                <View style={styles.featuredTag}>
                  <Text style={styles.featuredTagText}>Doğa & Macera</Text>
                </View>
                <View>
                  <Text style={styles.featuredTitle}>{featuredPlace.name}</Text>
                  <Text style={styles.featuredLocation} numberOfLines={1}>
                    <MaterialIcons name="location-on" size={14} color="#E2E8F0" />{' '}
                    {featuredPlace.address}
                  </Text>
                </View>
              </View>
            </ImageBackground>
          </TouchableOpacity>

          {/* Yakınımdakiler Bölümü */}
          {nearbyItems.length > 0 && (
            <View style={styles.nearbySection}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { marginTop: 0, marginBottom: 0 }]}>Yakınımdakiler</Text>
                {locationPermission === false && (
                  <View style={styles.locationBadge}>
                    <MaterialIcons name="location-off" size={12} color="#718096" />
                    <Text style={styles.locationBadgeText}>Merkez Esas Alındı</Text>
                  </View>
                )}
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.nearbyScrollContent}
              >
                {nearbyItems.map((item) => {
                  const cat = categories.find((c) => c.id === item.category);
                  const themeColor = cat?.color || '#2B6CB0';
                  const name = 'name' in item ? item.name : 'title' in item ? item.title : '';
                  const district = 'district' in item ? item.district : 'Tekirdağ';
                  return (
                    <TouchableOpacity
                      key={`nearby_${item.id}`}
                      activeOpacity={0.8}
                      style={[styles.nearbyCard, { borderColor: `${themeColor}20` }]}
                      onPress={() =>
                        navigation.navigate('ItemDetail', {
                          item,
                          categoryId: item.category,
                        })
                      }
                    >
                      <View style={styles.nearbyCardHeader}>
                        <View style={[styles.nearbyIconCircle, { backgroundColor: `${themeColor}12` }]}>
                          <MaterialIcons name={cat?.icon as any || 'explore'} size={16} color={themeColor} />
                        </View>
                        <View style={styles.nearbyDistanceBadge}>
                          <MaterialIcons name="location-on" size={12} color="#4A5568" />
                          <Text style={styles.nearbyDistanceText}>{formatDistance(item.distance)}</Text>
                        </View>
                      </View>
                      
                      <Text style={styles.nearbyCardTitle} numberOfLines={1}>{name}</Text>
                      
                      <View style={[styles.nearbyBadge, { backgroundColor: `${themeColor}08` }]}>
                        <Text style={[styles.nearbyBadgeText, { color: themeColor }]}>
                          {district} • {cat?.title || item.category}
                        </Text>
                      </View>
                      
                      <View style={styles.nearbyCardAction}>
                        <CustomButton
                          title="Yol Tarifi"
                          icon="directions"
                          type="primary"
                          style={{ height: 32, minHeight: 32, flex: 1, marginVertical: 0, paddingVertical: 0 }}
                          textStyle={{ fontSize: 11, fontWeight: '700' }}
                          onPress={() => openMaps(item.latitude, item.longitude, name)}
                        />
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Bu Hafta Sonu Bölümü */}
          {weekendEvents.length > 0 && (
            <View style={styles.weekendSection}>
              <Text style={styles.sectionTitle}>Bu Hafta Sonu</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.weekendScrollContent}
              >
                {weekendEvents.map((item) => {
                  const themeColor = '#EC4899'; // Pink for events
                  const district = item.district || 'Tekirdağ';
                  const name = item.name;
                  return (
                    <TouchableOpacity
                      key={`weekend_${item.id}`}
                      activeOpacity={0.8}
                      style={[styles.weekendCard, { borderColor: `${themeColor}20` }]}
                      onPress={() =>
                        navigation.navigate('ItemDetail', {
                          item,
                          categoryId: 'etkinlikler',
                        })
                      }
                    >
                      <ImageBackground
                        source={{ uri: item.image }}
                        style={styles.weekendCardImage}
                        imageStyle={{ borderRadius: 16 }}
                      >
                        <View style={styles.weekendCardOverlay}>
                          <View style={styles.weekendBadgeContainer}>
                            <View style={styles.weekendTag}>
                              <Text style={styles.weekendTagText}>{item.type}</Text>
                            </View>
                            <View style={styles.weekendAdmissionTag}>
                              <Text style={styles.weekendAdmissionText}>{item.admission}</Text>
                            </View>
                          </View>
                          
                          <View>
                            <Text style={styles.weekendCardTitle} numberOfLines={2}>{name}</Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                              <MaterialIcons name="event" size={12} color="#E2E8F0" />
                              <Text style={styles.weekendCardInfo} numberOfLines={1}> {item.date} • {item.time}</Text>
                            </View>
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
                              <MaterialIcons name="location-on" size={12} color="#E2E8F0" />
                              <Text style={styles.weekendCardInfo} numberOfLines={1}> {district} • {item.location}</Text>
                            </View>
                          </View>
                        </View>
                      </ImageBackground>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Son Gezilenler Bölümü */}
          {lastVisited.length > 0 && (
            <View style={styles.historySection}>
              <Text style={styles.sectionTitle}>Son Gezilenler</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.historyScrollContent}
              >
                {lastVisited.map((item) => {
                  const cat = categories.find((c) => c.id === item.category);
                  const themeColor = cat?.color || '#2B6CB0';
                  const name = 'name' in item ? item.name : 'title' in item ? item.title : '';
                  const district = 'district' in item ? item.district : 'Tekirdağ';
                  return (
                    <TouchableOpacity
                      key={`visited_${item.id}`}
                      activeOpacity={0.8}
                      style={[styles.historyCard, { borderColor: `${themeColor}20` }]}
                      onPress={() =>
                        navigation.navigate('ItemDetail', {
                          item,
                          categoryId: item.category,
                        })
                      }
                    >
                      <View style={[styles.historyIconCircle, { backgroundColor: `${themeColor}12` }]}>
                        <MaterialIcons name={cat?.icon as any || 'explore'} size={18} color={themeColor} />
                      </View>
                      <View style={styles.historyTextContainer}>
                        <Text style={styles.historyCardTitle} numberOfLines={1}>{name}</Text>
                        <Text style={styles.historyCardCategory}>{district} • {cat?.title || item.category}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Bugün Ne Yapsam? (Günün Önerileri) */}
          {randomRecommendations.length > 0 && (
            <View style={styles.recommendationsSection}>
              <View style={styles.recomHeader}>
                <Text style={[styles.sectionTitle, { marginTop: 0, marginBottom: 0 }]}>Bugün Ne Yapsam?</Text>
                <TouchableOpacity
                  activeOpacity={0.6}
                  style={styles.recomRefreshBtn}
                  onPress={handleRefreshRecommendations}
                >
                  <MaterialIcons name="refresh" size={16} color="#2B6CB0" />
                  <Text style={styles.recomRefreshText}>Değiştir</Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.recomScrollContent}
              >
                {randomRecommendations.map((item) => {
                  const name = 'name' in item ? item.name : 'title' in item ? item.title : '';
                  const district = 'district' in item ? item.district : 'Tekirdağ';
                  const rating = 'rating' in item ? item.rating : 4.8;
                  const image = 'image' in item ? item.image : '';
                  const tag = item.category === 'işletmeler' ? (item as any).type : 'Gezilecek Yer';

                  return (
                    <TouchableOpacity
                      key={`recom_${item.id}`}
                      activeOpacity={0.8}
                      style={styles.recomCard}
                      onPress={() =>
                        navigation.navigate('ItemDetail', {
                          item,
                          categoryId: item.category
                        })
                      }
                    >
                      <ImageBackground
                        source={{ uri: image }}
                        style={styles.recomCardImage}
                        imageStyle={{ borderRadius: 16 }}
                      >
                        <View style={styles.recomCardOverlay}>
                          <View style={styles.recomBadgeContainer}>
                            <View style={styles.recomTag}>
                              <Text style={styles.recomTagText}>{tag}</Text>
                            </View>
                            <View style={styles.recomRatingTag}>
                              <MaterialIcons name="star" size={10} color="#F59E0B" />
                              <Text style={styles.recomRatingText}> {rating}</Text>
                            </View>
                          </View>

                          <View>
                            <Text style={styles.recomCardTitle} numberOfLines={1}>{name}</Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                              <MaterialIcons name="location-on" size={12} color="#E2E8F0" />
                              <Text style={styles.recomCardInfo} numberOfLines={1}> {district}</Text>
                            </View>
                          </View>
                        </View>
                      </ImageBackground>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Topluluğun Favorileri */}
          {communityFavorites.length > 0 && (
            <View style={styles.communitySection}>
              <View style={styles.communityHeader}>
                <View>
                  <Text style={[styles.sectionTitle, { marginTop: 0, marginBottom: 2 }]}>Topluluğun Favorileri</Text>
                  <Text style={styles.communitySubtitle}>En yüksek puanlı işletmeler</Text>
                </View>
                <MaterialIcons name="groups" size={22} color="#2B6CB0" />
              </View>

              {communityFavorites.map(({ item, score, reviewCount }, index) => (
                <TouchableOpacity
                  key={`community_${item.id}`}
                  activeOpacity={0.8}
                  style={styles.communityCard}
                  onPress={() =>
                    navigation.navigate('ItemDetail', {
                      item,
                      categoryId: 'işletmeler',
                    })
                  }
                >
                  <View style={styles.communityRank}>
                    <Text style={styles.communityRankText}>{index + 1}</Text>
                  </View>
                  <View style={styles.communityContent}>
                    <Text style={styles.communityTitle} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.communityMeta} numberOfLines={1}>
                      {item.district} • {item.type}
                    </Text>
                  </View>
                  <View style={styles.communityScore}>
                    <MaterialIcons name="star" size={14} color="#F59E0B" />
                    <Text style={styles.communityScoreText}>{score.toFixed(1)}</Text>
                    <Text style={styles.communityReviewText}>{reviewCount || 1} yorum</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Tekirdağ'dan Haberler Bölümü */}
          {latestNews.length > 0 && (
            <View style={styles.newsSection}>
              <View style={styles.newsSectionHeader}>
                <Text style={[styles.sectionTitle, { marginTop: 0, marginBottom: 0 }]}>Tekirdağ'dan Haberler</Text>
                <TouchableOpacity
                  activeOpacity={0.6}
                  onPress={() =>
                    navigation.navigate('CategoryDetail', {
                      categoryId: 'haberler',
                      title: 'Haberler',
                    })
                  }
                >
                  <Text style={styles.allNewsLink}>Tümünü Gör</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.newsListContainer}>
                {latestNews.map((newsItem, index) => {
                  return (
                    <TouchableOpacity
                      key={`home_news_${newsItem.id}`}
                      activeOpacity={0.8}
                      style={[styles.newsRowCard, index === latestNews.length - 1 && { borderBottomWidth: 0 }]}
                      onPress={() =>
                        navigation.navigate('ItemDetail', {
                          item: newsItem,
                          categoryId: 'haberler',
                        })
                      }
                    >
                      <View style={styles.newsRowImageContainer}>
                        <ImageBackground
                          source={{ uri: newsItem.image }}
                          style={styles.newsRowImage}
                          imageStyle={{ borderRadius: 12 }}
                        />
                      </View>
                      <View style={styles.newsRowContent}>
                        <View style={styles.newsRowMeta}>
                          <View
                            style={[
                              styles.newsRowBadge,
                              { backgroundColor: newsItem.isAnnouncement ? '#FEE2E2' : '#EBF8FF' },
                            ]}
                          >
                            <Text
                              style={[
                                styles.newsRowBadgeText,
                                { color: newsItem.isAnnouncement ? '#DC2626' : '#2B6CB0' },
                              ]}
                            >
                              {newsItem.isAnnouncement ? 'DUYURU' : newsItem.type}
                            </Text>
                          </View>
                          <Text style={styles.newsRowDate}>{newsItem.date}</Text>
                        </View>
                        <Text style={styles.newsRowTitle} numberOfLines={2}>
                          {newsItem.title}
                        </Text>
                        <Text style={styles.newsRowSource} numberOfLines={1}>
                          <MaterialIcons name="business" size={12} color="#718096" /> {newsItem.source}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Kategoriler Izgarası */}
          <Text style={styles.sectionTitle}>Şehri Keşfet</Text>
          <View style={styles.grid}>
            {categories.map((item) => (
              <CategoryCard
                key={item.id}
                category={item}
                variant="grid"
                onPress={() =>
                  navigation.navigate('CategoryDetail', {
                    categoryId: item.id,
                    title: item.title,
                  })
                }
              />
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7FAFC',
  },
  searchContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF2F7',
  },
  scrollContent: {
    padding: 16,
  },
  welcomeCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    ...Platform.select({
      ios: {
        shadowColor: '#2D3748',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 4,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  welcomeText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2D3748',
  },
  subWelcomeText: {
    fontSize: 13,
    color: '#718096',
    marginTop: 2,
    fontWeight: '500',
  },
  welcomeActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  notificationShortcut: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EBF8FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#BEE3F8',
  },
  notificationDot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  weatherWidget: {
    alignItems: 'center',
    borderLeftWidth: 1,
    borderLeftColor: '#E2E8F0',
    paddingLeft: 16,
  },
  weatherTemp: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2D3748',
    marginTop: 2,
  },
  weatherInfo: {
    fontSize: 10,
    color: '#A0AEC0',
    fontWeight: '600',
  },
  accountShortcutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  accountShortcut: {
    width: '48.5%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#2D3748',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 4,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  accountShortcutIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 9,
  },
  accountShortcutTextWrap: {
    flex: 1,
  },
  accountShortcutTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: '#2D3748',
  },
  accountShortcutMeta: {
    fontSize: 10,
    fontWeight: '700',
    color: '#A0AEC0',
    marginTop: 2,
  },
  offlineBanner: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  offlineBannerActive: {
    backgroundColor: '#FFFAF0',
    borderColor: '#FEEBC8',
  },
  offlineBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  offlineIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  offlineIconActive: {
    backgroundColor: '#FFEDD5',
  },
  offlineTextWrap: {
    flex: 1,
  },
  offlineTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: '#2D3748',
  },
  offlineSubtitle: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#718096',
    marginTop: 2,
  },
  offlineRefresh: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginLeft: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2D3748',
    marginTop: 16,
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  featuredCard: {
    height: 180,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#2D3748',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  featuredImage: {
    width: '100%',
    height: '100%',
  },
  featuredOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    padding: 16,
    justifyContent: 'space-between',
  },
  featuredTag: {
    alignSelf: 'flex-start',
    backgroundColor: '#DD6B20',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  featuredTagText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  featuredTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  featuredLocation: {
    color: '#E2E8F0',
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },

  // Arama Sonuçları Stilleri
  searchResultsContainer: {
    padding: 16,
  },
  searchResultCard: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#EDF2F7',
  },
  searchResultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  searchResultLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  searchResultTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  searchResultTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2D3748',
  },
  searchResultCategory: {
    fontSize: 11,
    color: '#A0AEC0',
    marginTop: 2,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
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
  },
  // Son Gezilenler Özel Stilleri
  historySection: {
    marginBottom: 8,
  },
  historyScrollContent: {
    paddingRight: 16,
    paddingVertical: 4,
  },
  historyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 10,
    marginRight: 12,
    width: 220,
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#2D3748',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 4,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  historyIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  historyTextContainer: {
    flex: 1,
  },
  historyCardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2D3748',
  },
  historyCardCategory: {
    fontSize: 10,
    color: '#A0AEC0',
    marginTop: 2,
    fontWeight: '600',
  },
  // Yakınımdakiler Stilleri
  nearbySection: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 12,
  },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDF2F7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  locationBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#718096',
    marginLeft: 4,
  },
  nearbyScrollContent: {
    paddingRight: 16,
    paddingVertical: 4,
  },
  nearbyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 12,
    marginRight: 12,
    width: 200,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    ...Platform.select({
      ios: {
        shadowColor: '#2D3748',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.04,
        shadowRadius: 5,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  nearbyCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  nearbyIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nearbyDistanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDF2F7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  nearbyDistanceText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#4A5568',
    marginLeft: 2,
  },
  nearbyCardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#2D3748',
    marginBottom: 6,
  },
  nearbyBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 10,
  },
  nearbyBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  nearbyCardAction: {
    borderTopWidth: 1,
    borderTopColor: '#F7FAFC',
    paddingTop: 8,
    marginTop: 2,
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
  // Bu Hafta Sonu Stilleri
  weekendSection: {
    marginBottom: 16,
  },
  weekendScrollContent: {
    paddingRight: 16,
    paddingVertical: 4,
  },
  weekendCard: {
    width: 260,
    height: 170,
    marginRight: 14,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#2D3748',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  weekendCardImage: {
    width: '100%',
    height: '100%',
  },
  weekendCardOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)', // Sleek semi-dark gradient overlay
    padding: 12,
    justifyContent: 'space-between',
  },
  weekendBadgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  weekendTag: {
    backgroundColor: '#EC4899', // Pink event color
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  weekendTagText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  weekendAdmissionTag: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  weekendAdmissionText: {
    color: '#2D3748',
    fontSize: 9,
    fontWeight: '800',
  },
  weekendCardTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    textShadowColor: 'rgba(0, 0, 0, 0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  weekendCardInfo: {
    color: '#E2E8F0',
    fontSize: 10.5,
    fontWeight: '600',
    marginLeft: 4,
    flex: 1,
  },
  // Haberler Stilleri
  newsSection: {
    marginBottom: 20,
    paddingHorizontal: 0,
  },
  newsSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  allNewsLink: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2B6CB0',
  },
  newsListContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    ...Platform.select({
      ios: {
        shadowColor: '#2D3748',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  newsRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF2F7',
  },
  newsRowImageContainer: {
    width: 80,
    height: 80,
    marginRight: 14,
  },
  newsRowImage: {
    width: '100%',
    height: '100%',
  },
  newsRowContent: {
    flex: 1,
    justifyContent: 'center',
  },
  newsRowMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  newsRowBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 8,
  },
  newsRowBadgeText: {
    fontSize: 9,
    fontWeight: '800',
  },
  newsRowDate: {
    fontSize: 11,
    color: '#A0AEC0',
    fontWeight: '600',
  },
  newsRowTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#2D3748',
    lineHeight: 18,
    marginBottom: 6,
  },
  newsRowSource: {
    fontSize: 10.5,
    color: '#718096',
    fontWeight: '600',
  },
  // Bugün Ne Yapsam Stilleri
  recommendationsSection: {
    marginBottom: 20,
  },
  recomHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  recomRefreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF8FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  recomRefreshText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2B6CB0',
    marginLeft: 4,
  },
  recomScrollContent: {
    paddingLeft: 0,
    paddingRight: 4,
  },
  recomCard: {
    width: width * 0.52,
    height: 140,
    marginRight: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(43, 108, 176, 0.1)',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#2D3748',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  recomCardImage: {
    width: '100%',
    height: '100%',
  },
  recomCardOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    padding: 10,
    justifyContent: 'space-between',
  },
  recomBadgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  recomTag: {
    backgroundColor: '#2B6CB0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  recomTagText: {
    color: '#FFFFFF',
    fontSize: 8.5,
    fontWeight: '800',
  },
  recomRatingTag: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  recomRatingText: {
    color: '#2D3748',
    fontSize: 8.5,
    fontWeight: '800',
  },
  recomCardTitle: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  recomCardInfo: {
    color: '#E2E8F0',
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 2,
    flex: 1,
  },
  communitySection: {
    marginBottom: 20,
  },
  communityHeader: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  communitySubtitle: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '700',
  },
  communityCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#2D3748',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 5,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  communityRank: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EBF8FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  communityRankText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#2B6CB0',
  },
  communityContent: {
    flex: 1,
  },
  communityTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#2D3748',
  },
  communityMeta: {
    fontSize: 10.5,
    color: '#A0AEC0',
    fontWeight: '700',
    marginTop: 2,
  },
  communityScore: {
    alignItems: 'flex-end',
    marginLeft: 8,
  },
  communityScoreText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#2D3748',
    marginTop: 1,
  },
  communityReviewText: {
    fontSize: 9.5,
    color: '#A0AEC0',
    fontWeight: '700',
    marginTop: 1,
  },
});
export default HomeScreen;
