import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  Dimensions,
  ActivityIndicator,
  Platform
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CompositeNavigationProp, useIsFocused } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import * as Location from 'expo-location';

import { ApiService } from '../services/api';
import { RootStackParamList, BottomTabParamList, Collection, GuideItem } from '../types';
import { calculateDistance, formatDistance } from '../utils/helpers';

const { width } = Dimensions.get('window');

type DiscoverScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<BottomTabParamList, 'DiscoverTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

interface DiscoverScreenProps {
  navigation: DiscoverScreenNavigationProp;
}

interface CollectionWithItems extends Collection {
  items: GuideItem[];
}

export const DiscoverScreen: React.FC<DiscoverScreenProps> = ({ navigation }) => {
  const [collections, setCollections] = useState<CollectionWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Konum Durumu
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const isFocused = useIsFocused();

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Konum bilgisini al (izin varsa)
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced
        });
        setUserCoords({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude
        });
      }

      // Koleksiyonları ve her birine ait elemanları yükle
      const cols = await ApiService.discover.getCollections();
      const populatedCols = await Promise.all(
        cols.map(async (col) => {
          const items = await ApiService.discover.getItemsByCollection(col.id);
          return { ...col, items };
        })
      );
      setCollections(populatedCols);
    } catch (err) {
      console.error('Keşfet verileri yüklenirken hata:', err);
      setError('Öneriler yüklenirken bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      loadData();
    }
  }, [isFocused]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2B6CB0" />
        <Text style={styles.loadingText}>Tekirdağ keşif rotaları hazırlanıyor...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <MaterialIcons name="error-outline" size={48} color="#EF4444" style={{ marginBottom: 12 }} />
        <Text style={styles.errorTitle}>Hata Oluştu</Text>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={loadData}>
          <Text style={styles.retryBtnText}>Tekrar Dene</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Üst Karşılama Başlığı */}
        <View style={styles.welcomeHeader}>
          <Text style={styles.welcomeTitle}>Şehri Keşfedin 🧭</Text>
          <Text style={styles.welcomeSub}>
            Tekirdağ'ın en gözde yerleri, lezzet durakları ve doğa harikaları sizin için seçildi.
          </Text>
        </View>

        {/* Koleksiyonlar Listesi */}
        {collections.map((col) => {
          if (col.items.length === 0) return null;
          return (
            <View key={col.id} style={styles.collectionSection}>
              {/* Koleksiyon Başlığı */}
              <TouchableOpacity
                style={styles.collectionHeader}
                activeOpacity={0.7}
                onPress={() =>
                  navigation.navigate('CollectionDetail', {
                    collectionId: col.id,
                    title: col.title
                  })
                }
              >
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={[styles.iconContainer, { backgroundColor: `${col.color}12` }]}>
                      <MaterialIcons name={col.icon as any} size={18} color={col.color} />
                    </View>
                    <Text style={styles.collectionTitle}>{col.title}</Text>
                  </View>
                  <Text style={styles.collectionDesc} numberOfLines={1}>{col.description}</Text>
                </View>
                <View style={styles.seeAllContainer}>
                  <Text style={[styles.seeAllText, { color: col.color }]}>Tümü</Text>
                  <MaterialIcons name="chevron-right" size={16} color={col.color} />
                </View>
              </TouchableOpacity>

              {/* Yatay Kart Slider */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalScrollContent}
              >
                {col.items.map((item) => {
                  const name = 'name' in item ? item.name : 'title' in item ? item.title : '';
                  const district = 'district' in item ? item.district : 'Tekirdağ';
                  const rating = 'rating' in item ? item.rating : 4.8;
                  const image = 'image' in item ? item.image : '';
                  const hasGeo = 'latitude' in item && 'longitude' in item;

                  // Mesafe Hesaplama
                  let distanceStr = '';
                  if (hasGeo && userCoords) {
                    const dist = calculateDistance(
                      userCoords.latitude,
                      userCoords.longitude,
                      (item as any).latitude,
                      (item as any).longitude
                    );
                    distanceStr = formatDistance(dist);
                  }

                  const categoryTag = item.category === 'işletmeler' ? (item as any).type : 'Keşif';

                  return (
                    <TouchableOpacity
                      key={`${col.id}_item_${item.id}`}
                      activeOpacity={0.8}
                      style={styles.card}
                      onPress={() =>
                        navigation.navigate('ItemDetail', {
                          item,
                          categoryId: item.category
                        })
                      }
                    >
                      <ImageBackground
                        source={{ uri: image }}
                        style={styles.cardImage}
                        imageStyle={{ borderRadius: 14 }}
                      >
                        <View style={styles.cardOverlay}>
                          <View style={styles.badgeContainer}>
                            <Text style={styles.badgeText}>{categoryTag}</Text>
                          </View>

                          <View>
                            <Text style={styles.cardTitle} numberOfLines={2}>
                              {name}
                            </Text>
                            <View style={styles.cardMetaRow}>
                              <View style={styles.metaCol}>
                                <MaterialIcons name="location-on" size={12} color="#E2E8F0" />
                                <Text style={styles.metaText} numberOfLines={1}>
                                  {district}
                                </Text>
                              </View>
                              {distanceStr !== '' && (
                                <View style={[styles.metaCol, { marginLeft: 8 }]}>
                                  <MaterialIcons name="near-me" size={12} color="#E2E8F0" />
                                  <Text style={styles.metaText}>{distanceStr}</Text>
                                </View>
                              )}
                              <View style={[styles.ratingRow, { marginLeft: 'auto' }]}>
                                <MaterialIcons name="star" size={12} color="#F59E0B" />
                                <Text style={styles.ratingText}>{rating}</Text>
                              </View>
                            </View>
                          </View>
                        </View>
                      </ImageBackground>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7FAFC',
  },
  scrollContent: {
    paddingBottom: 24,
  },
  welcomeHeader: {
    paddingHorizontal: 16,
    paddingTop: 16,
    marginBottom: 8,
  },
  welcomeTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#2D3748',
  },
  welcomeSub: {
    fontSize: 13,
    color: '#718096',
    lineHeight: 18,
    marginTop: 4,
    fontWeight: '500',
  },
  collectionSection: {
    marginTop: 20,
  },
  collectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  iconContainer: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  collectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1A202C',
  },
  collectionDesc: {
    fontSize: 11,
    color: '#A0AEC0',
    fontWeight: '600',
    marginTop: 2,
  },
  seeAllContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: '700',
    marginRight: 2,
  },
  horizontalScrollContent: {
    paddingLeft: 16,
    paddingRight: 4,
    paddingVertical: 4,
  },
  card: {
    width: width * 0.65,
    height: 180,
    marginRight: 12,
    borderRadius: 14,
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
  cardImage: {
    width: '100%',
    height: '100%',
  },
  cardOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.42)', // Dark premium overlay
    borderRadius: 14,
    padding: 12,
    justifyContent: 'space-between',
  },
  badgeContainer: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    color: '#2D3748',
    fontSize: 9,
    fontWeight: '800',
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
    marginBottom: 6,
  },
  cardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaCol: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    color: '#E2E8F0',
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 3,
    maxWidth: 65,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  ratingText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '700',
    marginLeft: 2,
  },
  
  // Yükleme & Hata Stilleri
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F7FAFC',
  },
  loadingText: {
    fontSize: 13.5,
    color: '#718096',
    marginTop: 14,
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F7FAFC',
    padding: 32,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2D3748',
    marginBottom: 6,
  },
  errorText: {
    fontSize: 13,
    color: '#718096',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryBtn: {
    backgroundColor: '#2B6CB0',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 10,
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
export default DiscoverScreen;
