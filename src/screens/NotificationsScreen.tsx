import React, { useCallback, useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import { AppNotification, NotificationPreferenceKey, NotificationPreferences } from '../types';
import {
  defaultNotificationPreferences,
  getNotificationPreferences,
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  notificationPreferenceLabels,
  toggleNotificationPreference,
} from '../services/notificationService';

const preferenceOrder: NotificationPreferenceKey[] = ['news', 'events', 'emergency', 'municipality'];

export const NotificationsScreen: React.FC = () => {
  const [preferences, setPreferences] = useState<NotificationPreferences>(defaultNotificationPreferences);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const loadNotifications = async () => {
    const [nextPreferences, nextNotifications] = await Promise.all([
      getNotificationPreferences(),
      getNotifications(),
    ]);
    setPreferences(nextPreferences);
    setNotifications(nextNotifications);
  };

  useFocusEffect(
    useCallback(() => {
      loadNotifications();
    }, [])
  );

  const unreadCount = notifications.filter((notification) => !notification.isRead).length;

  const handleTogglePreference = async (key: NotificationPreferenceKey) => {
    const nextPreferences = await toggleNotificationPreference(key);
    setPreferences(nextPreferences);
    setNotifications(await getNotifications());
  };

  const handleReadNotification = async (notificationId: string) => {
    await markNotificationRead(notificationId);
    setNotifications(await getNotifications());
  };

  const handleMarkAllRead = async () => {
    await markAllNotificationsRead();
    setNotifications(await getNotifications());
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.summaryCard}>
        <View>
          <Text style={styles.summaryTitle}>Bildirim Merkezi</Text>
          <Text style={styles.summarySubtitle}>
            {unreadCount > 0 ? `${unreadCount} okunmamış bildirim var` : 'Tüm bildirimler okunmuş'}
          </Text>
        </View>
        <View style={styles.summaryIcon}>
          <MaterialIcons name="notifications" size={24} color="#2B6CB0" />
          {unreadCount > 0 && <View style={styles.unreadDot} />}
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Bildirim Tercihleri</Text>
      </View>
      <View style={styles.preferencesCard}>
        {preferenceOrder.map((key) => {
          const preference = notificationPreferenceLabels[key];
          return (
            <View key={key} style={styles.preferenceRow}>
              <View style={[styles.preferenceIcon, { backgroundColor: `${preference.color}12` }]}>
                <MaterialIcons
                  name={preference.icon as keyof typeof MaterialIcons.glyphMap}
                  size={19}
                  color={preference.color}
                />
              </View>
              <View style={styles.preferenceTextWrap}>
                <Text style={styles.preferenceTitle}>{preference.title}</Text>
                <Text style={styles.preferenceDescription}>{preference.description}</Text>
              </View>
              <Switch
                value={preferences[key]}
                onValueChange={() => handleTogglePreference(key)}
                trackColor={{ false: '#CBD5E0', true: '#BEE3F8' }}
                thumbColor={preferences[key] ? '#2B6CB0' : '#F7FAFC'}
                ios_backgroundColor="#CBD5E0"
              />
            </View>
          );
        })}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Bildirimler</Text>
        {notifications.length > 0 && (
          <TouchableOpacity activeOpacity={0.7} onPress={handleMarkAllRead}>
            <Text style={styles.markAllText}>Tümünü Okundu Yap</Text>
          </TouchableOpacity>
        )}
      </View>

      {notifications.length > 0 ? (
        <View style={styles.notificationList}>
          {notifications.map((notification) => (
            <TouchableOpacity
              key={notification.id}
              activeOpacity={0.78}
              style={[styles.notificationCard, !notification.isRead && styles.unreadNotificationCard]}
              onPress={() => handleReadNotification(notification.id)}
            >
              <View style={[styles.notificationIcon, { backgroundColor: `${notification.color}12` }]}>
                <MaterialIcons
                  name={notification.icon as keyof typeof MaterialIcons.glyphMap}
                  size={20}
                  color={notification.color}
                />
              </View>
              <View style={styles.notificationBody}>
                <View style={styles.notificationTopLine}>
                  <Text style={styles.notificationTitle} numberOfLines={1}>
                    {notification.title}
                  </Text>
                  {!notification.isRead && <View style={styles.notificationUnreadMark} />}
                </View>
                <Text style={styles.notificationMessage} numberOfLines={2}>
                  {notification.message}
                </Text>
                <Text style={styles.notificationDate}>{notification.date}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      ) : (
        <View style={styles.emptyCard}>
          <MaterialIcons name="notifications-off" size={34} color="#A0AEC0" />
          <Text style={styles.emptyTitle}>Gösterilecek bildirim yok</Text>
          <Text style={styles.emptyText}>Açık olan tercihlerinize uygun yeni bildirimler burada listelenecek.</Text>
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
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#2D3748',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  summaryTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: '#2D3748',
  },
  summarySubtitle: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '700',
    marginTop: 3,
  },
  summaryIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#EBF8FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadDot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#EF4444',
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#2D3748',
  },
  markAllText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#2B6CB0',
  },
  preferencesCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    marginBottom: 16,
    overflow: 'hidden',
  },
  preferenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F7FAFC',
  },
  preferenceIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  preferenceTextWrap: {
    flex: 1,
    paddingRight: 8,
  },
  preferenceTitle: {
    fontSize: 13.5,
    fontWeight: '900',
    color: '#2D3748',
  },
  preferenceDescription: {
    fontSize: 10.5,
    color: '#718096',
    fontWeight: '700',
    marginTop: 2,
    lineHeight: 15,
  },
  notificationList: {
    marginBottom: 12,
  },
  notificationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    padding: 13,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  unreadNotificationCard: {
    borderColor: '#BEE3F8',
    backgroundColor: '#F8FBFF',
  },
  notificationIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  notificationBody: {
    flex: 1,
  },
  notificationTopLine: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  notificationTitle: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '900',
    color: '#2D3748',
  },
  notificationUnreadMark: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2B6CB0',
    marginLeft: 8,
  },
  notificationMessage: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4A5568',
    lineHeight: 17,
    marginTop: 4,
  },
  notificationDate: {
    fontSize: 10.5,
    color: '#A0AEC0',
    fontWeight: '800',
    marginTop: 6,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    padding: 24,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#4A5568',
    marginTop: 10,
  },
  emptyText: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 17,
    marginTop: 4,
  },
});

export default NotificationsScreen;
