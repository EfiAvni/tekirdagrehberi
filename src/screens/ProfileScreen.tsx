import React, { useCallback, useState } from 'react';
import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { CommunityBadge, GuideItem, RootStackParamList, UserProfile } from '../types';
import { categories } from '../data/mockData';
import { getFavorites, getLastVisited } from '../services/storageService';
import {
  communityBadges,
  defaultUserProfile,
  getEarnedBadgeIds,
  getUserProfile,
  getUserReviews,
} from '../services/communityService';

type ProfileScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Profile'>;

interface ProfileScreenProps {
  navigation: ProfileScreenNavigationProp;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
  const [profile, setProfile] = useState<UserProfile>(defaultUserProfile);
  const [favorites, setFavorites] = useState<GuideItem[]>([]);
  const [lastVisited, setLastVisited] = useState<GuideItem[]>([]);
  const [reviewCount, setReviewCount] = useState(0);
  const [earnedBadges, setEarnedBadges] = useState<Set<string>>(new Set());

  useFocusEffect(
    useCallback(() => {
      const loadProfileData = async () => {
        const [nextProfile, nextFavorites, nextVisited, userReviews] = await Promise.all([
          getUserProfile(),
          getFavorites(),
          getLastVisited(),
          getUserReviews(),
        ]);

        const badges = await getEarnedBadgeIds(nextFavorites.length, nextVisited.length, userReviews.length);
        setProfile(nextProfile);
        setFavorites(nextFavorites);
        setLastVisited(nextVisited);
        setReviewCount(userReviews.length);
        setEarnedBadges(badges);
      };

      loadProfileData();
    }, [])
  );

  const renderMiniItem = (item: GuideItem) => {
    const category = categories.find((cat) => cat.id === item.category);
    const themeColor = category?.color || '#2B6CB0';
    const title = 'name' in item ? item.name : 'title' in item ? item.title : '';
    const subtitle = 'district' in item ? item.district : category?.title || 'Tekirdağ';

    return (
      <TouchableOpacity
        key={`${item.category}-${item.id}`}
        activeOpacity={0.8}
        style={styles.miniCard}
        onPress={() => navigation.navigate('ItemDetail', { item, categoryId: item.category })}
      >
        <View style={[styles.miniIcon, { backgroundColor: `${themeColor}12` }]}>
          <MaterialIcons name={(category?.icon as keyof typeof MaterialIcons.glyphMap) || 'place'} size={18} color={themeColor} />
        </View>
        <View style={styles.miniTextWrap}>
          <Text style={styles.miniTitle} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.miniSubtitle} numberOfLines={1}>
            {subtitle} • {category?.title || item.category}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderBadge = (badge: CommunityBadge) => {
    const isEarned = earnedBadges.has(badge.id);

    return (
      <View
        key={badge.id}
        style={[
          styles.badgeCard,
          isEarned ? { borderColor: `${badge.color}30`, backgroundColor: '#FFFFFF' } : styles.lockedBadgeCard,
        ]}
      >
        <View style={[styles.badgeIcon, { backgroundColor: isEarned ? `${badge.color}12` : '#EDF2F7' }]}>
          <MaterialIcons
            name={badge.icon as keyof typeof MaterialIcons.glyphMap}
            size={20}
            color={isEarned ? badge.color : '#A0AEC0'}
          />
        </View>
        <View style={styles.badgeTextWrap}>
          <Text style={[styles.badgeTitle, !isEarned && styles.lockedText]} numberOfLines={1}>
            {badge.title}
          </Text>
          <Text style={styles.badgeDescription} numberOfLines={2}>
            {isEarned ? badge.description : 'Henüz kazanılmadı'}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.profileCard}>
        <View style={styles.coverStrip} />
        <View style={styles.profileHeader}>
          <View style={styles.avatarWrap}>
            <Image source={{ uri: profile.avatar }} style={styles.avatar} />
            <View style={styles.avatarBadge}>
              <MaterialIcons name="verified" size={16} color="#FFFFFF" />
            </View>
          </View>
          <View style={styles.profileText}>
            <Text style={styles.username}>@{profile.username}</Text>
            <Text style={styles.joinedText}>Topluluk üyesi • {profile.joinedAt}</Text>
          </View>
        </View>

        <Text style={styles.bio}>{profile.bio}</Text>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{favorites.length}</Text>
            <Text style={styles.statLabel}>Favori</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{lastVisited.length}</Text>
            <Text style={styles.statLabel}>Gezilen</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{reviewCount}</Text>
            <Text style={styles.statLabel}>Yorum</Text>
          </View>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Rozetler</Text>
        <Text style={styles.sectionMeta}>{earnedBadges.size}/{communityBadges.length}</Text>
      </View>
      <View style={styles.badgeGrid}>{communityBadges.map(renderBadge)}</View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Favoriler</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Favorites')} activeOpacity={0.7}>
          <Text style={styles.linkText}>Tümünü Gör</Text>
        </TouchableOpacity>
      </View>
      {favorites.length > 0 ? (
        <View style={styles.listCard}>{favorites.slice(0, 4).map(renderMiniItem)}</View>
      ) : (
        <View style={styles.emptyCard}>
          <MaterialIcons name="favorite-border" size={28} color="#EF4444" />
          <Text style={styles.emptyText}>Henüz favori eklenmedi.</Text>
        </View>
      )}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Son Gezilenler</Text>
      </View>
      {lastVisited.length > 0 ? (
        <View style={styles.listCard}>{lastVisited.slice(0, 5).map(renderMiniItem)}</View>
      ) : (
        <View style={styles.emptyCard}>
          <MaterialIcons name="history" size={28} color="#2B6CB0" />
          <Text style={styles.emptyText}>Detay sayfalarını gezdikçe burada görünecek.</Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7FAFC',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    overflow: 'hidden',
    marginBottom: 18,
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
  coverStrip: {
    height: 72,
    backgroundColor: '#2B6CB0',
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    marginTop: -34,
  },
  avatarWrap: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    backgroundColor: '#EDF2F7',
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 41,
  },
  avatarBadge: {
    position: 'absolute',
    right: -2,
    bottom: 2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  profileText: {
    flex: 1,
    marginLeft: 12,
    paddingBottom: 6,
  },
  username: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1A202C',
  },
  joinedText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#718096',
    marginTop: 2,
  },
  bio: {
    fontSize: 13,
    color: '#4A5568',
    lineHeight: 19,
    fontWeight: '500',
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#EDF2F7',
    marginTop: 16,
    paddingVertical: 14,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '900',
    color: '#2D3748',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#A0AEC0',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: '#EDF2F7',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#2D3748',
  },
  sectionMeta: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '800',
  },
  linkText: {
    fontSize: 12,
    color: '#2B6CB0',
    fontWeight: '800',
  },
  badgeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  badgeCard: {
    width: '48.5%',
    minHeight: 86,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    padding: 12,
    marginBottom: 10,
  },
  lockedBadgeCard: {
    backgroundColor: '#F8FAFC',
    opacity: 0.78,
  },
  badgeIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  badgeTextWrap: {
    flex: 1,
  },
  badgeTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: '#2D3748',
  },
  lockedText: {
    color: '#718096',
  },
  badgeDescription: {
    fontSize: 10.5,
    color: '#718096',
    fontWeight: '600',
    lineHeight: 14,
    marginTop: 2,
  },
  listCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    overflow: 'hidden',
    marginBottom: 16,
  },
  miniCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F7FAFC',
  },
  miniIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  miniTextWrap: {
    flex: 1,
  },
  miniTitle: {
    fontSize: 13,
    color: '#2D3748',
    fontWeight: '800',
  },
  miniSubtitle: {
    fontSize: 10.5,
    color: '#A0AEC0',
    fontWeight: '700',
    marginTop: 2,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 13,
    color: '#718096',
    fontWeight: '700',
    marginTop: 8,
    textAlign: 'center',
  },
});

export default ProfileScreen;
