import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
  Dimensions,
  Image
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { RouteProp, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Location from 'expo-location';

import { ApiService } from '../services/api';
import { RootStackParamList, GuideItem, Place, Business } from '../types';
import { calculateDistance, formatDistance, openMaps } from '../utils/helpers';
import { CustomButton } from '../components/CustomButton';

const { width } = Dimensions.get('window');

type CollectionDetailScreenRouteProp = RouteProp<RootStackParamList, 'CollectionDetail'>;
type CollectionDetailScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'CollectionDetail'>;

interface CollectionDetailScreenProps {
  route: CollectionDetailScreenRouteProp;
  navigation: CollectionDetailScreenNavigationProp;
}

export const CollectionDetailScreen: React.FC<CollectionDetailScreenProps> = ({
  route,
  navigation
}) => {
  const { collectionId, title } = route.params;

  const [items, setItems] = useState<GuideItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Konum Durumları
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const isFocused = useIsFocused();

  const loadCollectionItems = async () => {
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

      // Koleksiyon elemanlarını yükle
      const data = await ApiService.discover.getItemsByCollection(collectionId);
      setItems(data);
    } catch (err) {
      console.error('Koleksiyon detayları yüklenirken hata:', err);
      setError('Veriler yüklenirken bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      loadCollectionItems();
    }
  }, [isFocused, collectionId]);

  const renderCollectionCard = ({ item }: { item: GuideItem }) => {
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

    const typeLabel = item.category === 'işletmeler' ? (item as Business).type : 'Keşif Yolu';

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        style={styles.card}
        onPress={() =>
          navigation.navigate('ItemDetail', {
            item,
            categoryId: item.category
          })
        }
      >
        {image && (
          <Image source={{ uri: image }} style={styles.cardImage} />
        )}
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={styles.cardTitle} numberOfLines={1}>{name}</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>
                <View style={styles.badgeContainer}>
                  <Text style={styles.badgeText}>{district} • {typeLabel}</Text>
                </View>
                {distanceStr !== '' && (
                  <View style={[styles.badgeContainer, { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' }]}>
                    <Text style={[styles.badgeText, { color: '#16A34A' }]}>{distanceStr}</Text>
                  </View>
                )}
              </View>
            </View>
            <View style={styles.ratingContainer}>
              <MaterialIcons name="star" size={16} color="#F59E0B" />
              <Text style={styles.ratingText}>{rating}</Text>
            </View>
          </View>

          <Text style={styles.cardDesc} numberOfLines={2}>
            {'description' in item ? item.description : ''}
          </Text>

          {hasGeo && (
            <View style={styles.cardActions}>
              <CustomButton
                title="Keşfet ve İpuçları"
                icon="explore"
                type="outline"
                style={styles.actionBtn}
                onPress={() =>
                  navigation.navigate('ItemDetail', {
                    item,
                    categoryId: item.category
                  })
                }
              />
              <CustomButton
                title="Yol Tarifi"
                icon="directions"
                type="primary"
                style={styles.actionBtn}
                onPress={() => openMaps((item as any).latitude, (item as any).longitude, name)}
              />
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2B6CB0" />
          <Text style={styles.loadingText}>Koleksiyon elemanları yükleniyor...</Text>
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
            onPress={loadCollectionItems}
            style={styles.retryBtn}
          />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={renderCollectionCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <MaterialIcons name="explore" size={48} color="#A0AEC0" />
              <Text style={styles.emptyText}>Öneri Bulunmamaktadır</Text>
              <Text style={styles.emptySubText}>Bu koleksiyona ait keşif yeri bulunmuyor.</Text>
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
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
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
  cardImage: {
    width: '100%',
    height: 160,
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2D3748',
  },
  badgeContainer: {
    backgroundColor: '#EBF8FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginRight: 6,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#BEE3F8',
  },
  badgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#2B6CB0',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#D97706',
    marginLeft: 3,
  },
  cardDesc: {
    fontSize: 13,
    color: '#4A5568',
    lineHeight: 18,
    marginBottom: 14,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#EDF2F7',
    paddingTop: 14,
  },
  actionBtn: {
    flex: 0.48,
    height: 40,
    paddingVertical: 0,
  },
  
  // Yükleme & Hata
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F7FAFC',
  },
  loadingText: {
    fontSize: 14,
    color: '#718096',
    marginTop: 16,
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#F7FAFC',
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
    marginBottom: 20,
  },
  retryBtn: {
    paddingHorizontal: 24,
    height: 40,
  },
  
  // Boş Durum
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
});
export default CollectionDetailScreen;
