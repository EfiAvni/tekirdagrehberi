import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
  ScrollView
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { RootStackParamList, GuideItem, CategoryType } from '../types';
import { getFavorites } from '../services/storageService';
import { categories } from '../data/mockData';
import { SearchBar } from '../components/SearchBar';
import { callNumber, openMaps } from '../utils/helpers';
import { CustomButton } from '../components/CustomButton';

interface FavoritesScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList>;
}

type FilterType = 'Tümü' | CategoryType;

export const FavoritesScreen: React.FC<FavoritesScreenProps> = ({ navigation }) => {
  const isFocused = useIsFocused();
  const [favorites, setFavorites] = useState<GuideItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<FilterType>('Tümü');

  // Favorileri AsyncStorage'dan yükle
  const loadFavorites = async () => {
    const favList = await getFavorites();
    setFavorites(favList);
  };

  useEffect(() => {
    if (isFocused) {
      loadFavorites();
    }
  }, [isFocused]);

  // Filtreleme mantığı
  const filteredFavorites = favorites.filter((item) => {
    // Kategoriye göre filtrele
    if (selectedFilter !== 'Tümü' && item.category !== selectedFilter) {
      return false;
    }

    // Arama kelimesine göre filtrele
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    
    const name = 'name' in item ? item.name : 'title' in item ? item.title : '';
    const desc = 'description' in item ? item.description : 'summary' in item ? item.summary : '';
    const address = 'address' in item ? item.address : '';
    
    return (
      name.toLowerCase().includes(query) ||
      desc.toLowerCase().includes(query) ||
      address.toLowerCase().includes(query)
    );
  });

  // Favorilerde kayıtlı kategorileri belirleme (Sadece favorisi olan kategorileri filtrede gösterelim ya da hepsini)
  const getFilterTabs = (): { label: string; value: FilterType }[] => {
    const tabs: { label: string; value: FilterType }[] = [{ label: 'Tümü', value: 'Tümü' }];
    
    categories.forEach((cat) => {
      // Sadece favorilerde bu kategoriden eleman varsa filtre sekmesini ekle (Kullanıcı dostu!)
      const hasItem = favorites.some((item) => item.category === cat.id);
      if (hasItem) {
        tabs.push({ label: cat.title, value: cat.id });
      }
    });
    
    return tabs;
  };

  const renderFavoriteItem = ({ item }: { item: GuideItem }) => {
    const categoryId = item.category;
    const name = 'name' in item ? item.name : 'title' in item ? item.title : '';
    const desc = 'description' in item ? item.description : 'summary' in item ? item.summary : '';
    const address = 'address' in item ? item.address : 'location' in item ? item.location : '';
    const phone = 'phone' in item ? item.phone : 'number' in item ? item.number : '';
    const rating = 'rating' in item ? item.rating : 4.8;
    const district = 'district' in item ? item.district : 'Tekirdağ';

    // Renk ve ikon bulucu
    const catConfig = categories.find((c) => c.id === categoryId);
    const themeColor = catConfig?.color || '#2B6CB0';

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        style={[styles.card, { borderColor: `${themeColor}20` }]}
        onPress={() => navigation.navigate('ItemDetail', { item, categoryId })}
      >
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleContainer}>
            <Text style={styles.cardTitle}>{name}</Text>
            <View style={[styles.badgeContainer, { backgroundColor: `${themeColor}12` }]}>
              <Text style={[styles.badgeText, { color: themeColor }]}>
                {district} • {catConfig?.title || categoryId}
              </Text>
            </View>
          </View>
          <View style={styles.ratingRow}>
            <MaterialIcons name="star" size={16} color="#F59E0B" />
            <Text style={styles.ratingText}>{rating}</Text>
          </View>
        </View>

        <Text style={styles.cardDesc} numberOfLines={2}>{desc}</Text>
        
        {phone && (
          <View style={styles.cardDetailRow}>
            <MaterialIcons name="phone" size={15} color="#718096" />
            <Text style={styles.cardDetailText}>{phone}</Text>
          </View>
        )}

        {address && (
          <View style={styles.cardDetailRow}>
            <MaterialIcons name="location-on" size={15} color="#718096" />
            <Text style={styles.cardDetailText} numberOfLines={1}>{address}</Text>
          </View>
        )}

        <View style={styles.cardActions}>
          {phone ? (
            <CustomButton
              title="Ara"
              icon="call"
              type="outline"
              onPress={() => callNumber(phone)}
              style={styles.actionBtn}
            />
          ) : (
            <View style={{ flex: 0.48 }} />
          )}

          {'latitude' in item && item.latitude ? (
            <CustomButton
              title="Yol Tarifi"
              icon="directions"
              type="primary"
              onPress={() => openMaps(item.latitude!, item.longitude!, name)}
              style={[styles.actionBtn, { backgroundColor: themeColor }]}
            />
          ) : (
            <CustomButton
              title="Detayı Gör"
              icon="visibility"
              type="primary"
              onPress={() => navigation.navigate('ItemDetail', { item, categoryId })}
              style={[styles.actionBtn, { backgroundColor: themeColor }]}
            />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const filterTabs = getFilterTabs();

  return (
    <View style={styles.container}>
      {/* Üst Arama Barı */}
      <View style={styles.searchContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Favorilerinizde arayın..."
        />
      </View>

      {/* Dinamik Segment Filtresi (Sadece favorilenmiş kategori sekmelerini gösterir) */}
      {favorites.length > 0 && filterTabs.length > 2 && (
        <View style={styles.filterOuterContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterContainer}>
            {filterTabs.map((tab) => (
              <TouchableOpacity
                key={tab.value}
                style={[styles.filterTab, selectedFilter === tab.value && styles.activeFilterTab]}
                onPress={() => setSelectedFilter(tab.value)}
                activeOpacity={0.7}
              >
                <Text style={[styles.filterTabText, selectedFilter === tab.value && styles.activeFilterTabText]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      <FlatList
        data={filteredFavorites}
        keyExtractor={(item) => item.id}
        renderItem={renderFavoriteItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIconCircle}>
              <MaterialIcons
                name={favorites.length === 0 ? 'favorite-border' : 'search-off'}
                size={48}
                color="#EF4444"
              />
            </View>
            <Text style={styles.emptyText}>
              {favorites.length === 0 ? 'Henüz Favori Eklenmedi' : 'Sonuç Bulunamadı'}
            </Text>
            <Text style={styles.emptySubText}>
              {favorites.length === 0
                ? 'İşletme, mekan, eczane ve taksi duraklarının detaylarında yer alan kalp simgesine tıklayarak favorilerinize ekleyebilirsiniz.'
                : 'Seçtiğiniz filtreye uygun favori kaydı bulunamadı.'}
            </Text>
            {favorites.length === 0 && (
              <CustomButton
                title="Şehri Keşfetmeye Başla"
                icon="explore"
                onPress={() => navigation.navigate('MainTabs')}
                style={styles.exploreBtn}
              />
            )}
          </View>
        }
      />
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
  listContent: {
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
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
    flex: 0.82,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2D3748',
    marginRight: 8,
  },
  badgeContainer: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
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
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
    paddingHorizontal: 24,
  },
  emptyIconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: '#FEE2E2',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2D3748',
    marginTop: 4,
  },
  emptySubText: {
    fontSize: 13,
    color: '#718096',
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 20,
  },
  exploreBtn: {
    marginTop: 20,
    paddingHorizontal: 28,
  },
});
export default FavoritesScreen;
