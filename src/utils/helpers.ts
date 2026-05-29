import { Linking, Alert, Share, Platform } from 'react-native';

/**
 * Telefon numarasını aramak için native telefon uygulamasını açar.
 * @param phone Telefon numarası stringi (örn: "02822612260")
 */
export const callNumber = (phone: string) => {
  if (!phone) {
    Alert.alert('Hata', 'Telefon numarası bulunamadı.');
    return;
  }
  
  // Rakam dışındaki tüm karakterleri temizle
  const cleanedPhone = phone.replace(/\D/g, '');
  const url = `tel:${cleanedPhone}`;
  
  Linking.canOpenURL(url)
    .then((supported) => {
      if (!supported) {
        Alert.alert('Hata', 'Telefon araması bu cihazda desteklenmiyor.');
      } else {
        return Linking.openURL(url);
      }
    })
    .catch((err) => Alert.alert('Hata', 'Arama başlatılamadı: ' + err.message));
};

/**
 * Koordinatları haritada göstermek için native harita uygulamasını (Apple Maps veya Google Maps) açar.
 * @param latitude Enlem
 * @param longitude Boylam
 * @param label Mekan adı
 */
export const openMaps = (latitude: number, longitude: number, label: string) => {
  if (!latitude || !longitude) {
    Alert.alert('Hata', 'Koordinat bilgisi bulunamadı.');
    return;
  }

  const encodedLabel = encodeURIComponent(label);
  
  // Platforma göre harita URL'i oluşturma
  const scheme = Platform.select({
    ios: 'maps:0,0?q=',
    android: 'geo:0,0?q=',
  });
  
  const latLng = `${latitude},${longitude}`;
  const url = Platform.select({
    ios: `${scheme}${encodedLabel}@${latLng}`,
    android: `${scheme}${latLng}(${encodedLabel})`,
    default: `https://www.google.com/maps/search/?api=1&query=${latLng}`
  });

  Linking.canOpenURL(url)
    .then((supported) => {
      if (supported) {
        return Linking.openURL(url);
      } else {
        // Tarayıcı üzerinden Google Maps'e yönlendir
        const webUrl = `https://www.google.com/maps/search/?api=1&query=${latLng}`;
        return Linking.openURL(webUrl);
      }
    })
    .catch((err) => Alert.alert('Hata', 'Harita açılamadı: ' + err.message));
};

/**
 * Rehber öğesini diğer uygulamalarla paylaşmak için Share API'sini tetikler.
 * @param title Başlık
 * @param message Paylaşılacak mesaj
 */
export const shareItem = async (title: string, message: string) => {
  try {
    const result = await Share.share({
      title: title,
      message: `${title}\n\n${message}\n\nTekirdağ Rehberi uygulamasından paylaşılmıştır.`,
    });
    
    if (result.action === Share.sharedAction) {
      if (result.activityType) {
        // iOS activity type
      } else {
        // shared
      }
    } else if (result.action === Share.dismissedAction) {
      // dismissed
    }
  } catch (error: any) {
    Alert.alert('Paylaşım Hatası', error.message);
  }
};

/**
 * İki koordinat arasındaki mesafeyi kilometre (km) cinsinden hesaplar (Haversine Formülü).
 * @param lat1 Nokta 1 Enlem
 * @param lon1 Nokta 1 Boylam
 * @param lat2 Nokta 2 Enlem
 * @param lon2 Nokta 2 Boylam
 */
export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371; // Dünya yarıçapı (km)
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Mesafe (km)
};

/**
 * Kilometre cinsinden mesafeyi kullanıcı dostu şekilde formatlar.
 * @param km Kilometre cinsinden mesafe
 */
export const formatDistance = (km: number): string => {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km.toFixed(1)} km`;
};

