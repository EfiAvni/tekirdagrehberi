import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
  Dimensions,
  Platform
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Category } from '../types';

interface CategoryCardProps {
  category: Category;
  onPress: () => void;
  variant?: 'grid' | 'list';
}

const { width } = Dimensions.get('window');
const GRID_ITEM_WIDTH = (width - 48) / 2; // 2-column layout with standard padding

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  onPress,
  variant = 'grid'
}) => {
  const { title, icon, color, description } = category;

  if (variant === 'list') {
    return (
      <TouchableOpacity
        activeOpacity={0.7}
        style={styles.listContainer}
        onPress={onPress}
      >
        <View style={[styles.iconCircle, { backgroundColor: `${color}15` }]}>
          <MaterialIcons name={icon as any} size={28} color={color} />
        </View>
        <View style={styles.listTextContainer}>
          <Text style={styles.listTitle}>{title}</Text>
          <Text style={styles.listDescription} numberOfLines={1}>
            {description}
          </Text>
        </View>
        <MaterialIcons name="chevron-right" size={24} color="#A0AEC0" />
      </TouchableOpacity>
    );
  }

  // Grid style for Home Screen
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      style={styles.gridContainer}
      onPress={onPress}
    >
      <View style={[styles.gridIconCircle, { backgroundColor: `${color}15` }]}>
        <MaterialIcons name={icon as any} size={32} color={color} />
      </View>
      <Text style={styles.gridTitle} numberOfLines={1}>
        {title}
      </Text>
      <View style={[styles.indicatorLine, { backgroundColor: color }]} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  // Grid Styles
  gridContainer: {
    width: GRID_ITEM_WIDTH,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    ...Platform.select({
      ios: {
        shadowColor: '#2D3748',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  gridIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  gridTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2D3748',
    textAlign: 'center',
    marginBottom: 8,
  },
  indicatorLine: {
    width: 24,
    height: 3,
    borderRadius: 1.5,
  },

  // List Styles
  listContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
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
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  listTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 2,
  },
  listDescription: {
    fontSize: 13,
    color: '#718096',
  },
});
