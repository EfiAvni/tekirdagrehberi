import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MaterialIcons } from '@expo/vector-icons';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { RootStackParamList, BottomTabParamList } from '../types';
import { SplashScreen } from '../screens/SplashScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { CategoriesScreen } from '../screens/CategoriesScreen';
import { CategoryDetailScreen } from '../screens/CategoryDetailScreen';
import { ItemDetailScreen } from '../screens/ItemDetailScreen';
import { EmergencyScreen } from '../screens/EmergencyScreen';
import { FavoritesScreen } from '../screens/FavoritesScreen';
import { DiscoverScreen } from '../screens/DiscoverScreen';
import { CollectionDetailScreen } from '../screens/CollectionDetailScreen';
import { ChatScreen } from '../screens/ChatScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { NotificationsScreen } from '../screens/NotificationsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<BottomTabParamList>();

const tabLabels: Record<keyof BottomTabParamList, string> = {
  HomeTab: 'Ana',
  CategoriesTab: 'Kategoriler',
  DiscoverTab: 'Keşfet',
  EmergencyTab: 'Acil',
  AiAssistantTab: 'Asistan',
};

const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, focused }) => {
          let iconName: keyof typeof MaterialIcons.glyphMap = 'help-outline';

          if (route.name === 'HomeTab') {
            iconName = 'home';
          } else if (route.name === 'CategoriesTab') {
            iconName = 'grid-view';
          } else if (route.name === 'DiscoverTab') {
            iconName = 'explore';
          } else if (route.name === 'EmergencyTab') {
            iconName = 'phone-in-talk';
          } else if (route.name === 'AiAssistantTab') {
            iconName = 'smart-toy';
          }

          return (
            <View style={[styles.tabIconWrap, focused && styles.activeTabIconWrap]}>
              <MaterialIcons name={iconName} size={focused ? 21 : 20} color={color} />
            </View>
          );
        },
        tabBarLabel: ({ focused, color }) => {
          if (!focused) return null;

          return (
            <Text style={[styles.activeTabLabel, { color }]}>
              {tabLabels[route.name]}
            </Text>
          );
        },
        tabBarActiveTintColor: '#2B6CB0', // Premium Marin Blue
        tabBarInactiveTintColor: '#CBD5E0',
        tabBarItemStyle: styles.tabBarItem,
        tabBarIconStyle: styles.tabBarIcon,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#EDF2F7',
          height: Platform.OS === 'ios' ? 84 : 60,
          paddingTop: 6,
          paddingHorizontal: 8,
          paddingBottom: Platform.OS === 'ios' ? 22 : 6,
        },
        headerStyle: {
          backgroundColor: '#FFFFFF',
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: '#EDF2F7',
        },
        headerTitleStyle: {
          fontWeight: '800',
          fontSize: 18,
          color: '#2D3748',
        },
        headerTintColor: '#2B6CB0',
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          title: 'Ana Sayfa',
          headerTitle: 'Tekirdağ Rehberi',
        }}
      />
      <Tab.Screen
        name="CategoriesTab"
        component={CategoriesScreen}
        options={{
          title: 'Kategoriler',
          headerTitle: 'Kategoriler',
        }}
      />
      <Tab.Screen
        name="DiscoverTab"
        component={DiscoverScreen}
        options={{
          title: 'Keşfet',
          headerTitle: 'Tekirdağ\'ı Keşfet',
        }}
      />
      <Tab.Screen
        name="EmergencyTab"
        component={EmergencyScreen}
        options={{
          title: 'Acil Arama',
          headerTitle: 'Acil Numaralar',
        }}
      />
      <Tab.Screen
        name="AiAssistantTab"
        component={ChatScreen}
        options={{
          title: 'Asistan',
          headerTitle: 'Tekirdağ AI Asistan',
        }}
      />
    </Tab.Navigator>
  );
};

export const AppNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerStyle: {
          backgroundColor: '#FFFFFF',
        },
        headerTitleStyle: {
          fontWeight: '800',
          fontSize: 18,
          color: '#2D3748',
        },
        headerTintColor: '#2B6CB0',
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen
        name="Splash"
        component={SplashScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MainTabs"
        component={TabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{ title: 'Favorilerim' }}
      />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Profilim' }}
      />
      <Stack.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{ title: 'Bildirimler' }}
      />
      <Stack.Screen
        name="CategoryDetail"
        component={CategoryDetailScreen}
        options={({ route }) => ({
          title: route.params.title,
        })}
      />
      <Stack.Screen
        name="CollectionDetail"
        component={CollectionDetailScreen}
        options={({ route }) => ({
          title: route.params.title,
        })}
      />
      <Stack.Screen
        name="ItemDetail"
        component={ItemDetailScreen}
        options={{
          title: 'Detay',
        }}
      />
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBarItem: {
    minWidth: 44,
    paddingVertical: 2,
  },
  tabBarIcon: {
    marginTop: 2,
  },
  tabIconWrap: {
    width: 34,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTabIconWrap: {
    backgroundColor: '#EBF8FF',
  },
  activeTabLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    marginTop: 1,
  },
});

export default AppNavigator;
