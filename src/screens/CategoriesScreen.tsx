import React, { useState } from 'react';
import { View, StyleSheet, FlatList, Text } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

import { RootStackParamList, BottomTabParamList, Category } from '../types';
import { categories } from '../data/mockData';
import { CategoryCard } from '../components/CategoryCard';
import { SearchBar } from '../components/SearchBar';

type CategoriesScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<BottomTabParamList, 'CategoriesTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

interface CategoriesScreenProps {
  navigation: CategoriesScreenNavigationProp;
}

export const CategoriesScreen: React.FC<CategoriesScreenProps> = ({ navigation }) => {
  const [filterQuery, setFilterQuery] = useState('');

  const filteredCategories = categories.filter((cat) =>
    cat.title.toLowerCase().includes(filterQuery.toLowerCase()) ||
    cat.description.toLowerCase().includes(filterQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <SearchBar
          value={filterQuery}
          onChangeText={setFilterQuery}
          placeholder="Kategori ara..."
        />
      </View>

      <FlatList
        data={filteredCategories}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Tekirdağ Şehir Dizini</Text>
            <Text style={styles.subtitle}>
              İhtiyacınız olan tüm şehir içi servis, yerel hizmet ve turistik noktalara kategorilerden ulaşabilirsiniz.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <CategoryCard
            category={item}
            variant="list"
            onPress={() =>
              navigation.navigate('CategoryDetail', {
                categoryId: item.id,
                title: item.title,
              })
            }
          />
        )}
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
  listContent: {
    padding: 16,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#2D3748',
  },
  subtitle: {
    fontSize: 13,
    color: '#718096',
    marginTop: 6,
    lineHeight: 18,
    fontWeight: '500',
  },
});
export default CategoriesScreen;
