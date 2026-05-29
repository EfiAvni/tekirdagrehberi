import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { callNumber } from '../utils/helpers';

interface QuickEmergencyProps {
  onViewAllPress: () => void;
}

export const QuickEmergency: React.FC<QuickEmergencyProps> = ({
  onViewAllPress
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <MaterialIcons name="error-outline" size={20} color="#EF4444" style={styles.titleIcon} />
          <Text style={styles.title}>Hızlı Acil Arama</Text>
        </View>
        <TouchableOpacity onPress={onViewAllPress} activeOpacity={0.6}>
          <Text style={styles.viewAllText}>Tümünü Gör</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.buttonsContainer}>
        <TouchableOpacity
          style={[styles.emergencyButton, { backgroundColor: '#FEE2E2', borderColor: '#FCA5A5' }]}
          onPress={() => callNumber('112')}
          activeOpacity={0.7}
        >
          <MaterialIcons name="phone-in-talk" size={22} color="#DC2626" />
          <Text style={[styles.buttonNumber, { color: '#DC2626' }]}>112</Text>
          <Text style={styles.buttonLabel}>Ortak Acil Çağrı</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.emergencyButton, { backgroundColor: '#E0F2FE', borderColor: '#7DD3FC' }]}
          onPress={() => callNumber('153')}
          activeOpacity={0.7}
        >
          <MaterialIcons name="location-city" size={22} color="#0369A1" />
          <Text style={[styles.buttonNumber, { color: '#0369A1' }]}>153</Text>
          <Text style={styles.buttonLabel}>Belediye / Zabıta</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: '#FEE2E2', // Light red border for emergency context
    ...Platform.select({
      ios: {
        shadowColor: '#EF4444',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleIcon: {
    marginRight: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2D3748',
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2B6CB0',
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  emergencyButton: {
    flex: 0.48,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  buttonNumber: {
    fontSize: 22,
    fontWeight: '800',
    marginVertical: 4,
  },
  buttonLabel: {
    fontSize: 11,
    color: '#4A5568',
    fontWeight: '600',
  },
});
