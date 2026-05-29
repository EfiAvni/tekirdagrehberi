import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
  Modal,
  Share,
  Dimensions
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';

import { ApiService } from '../services/api';
import { EmergencyNumber, Hospital, Pharmacy } from '../types';
import { callNumber, openMaps, calculateDistance, formatDistance } from '../utils/helpers';
import { CustomButton } from '../components/CustomButton';

const { width } = Dimensions.get('window');

interface Guide {
  title: string;
  icon: string;
  steps: string[];
}

const EMERGENCY_GUIDES: Guide[] = [
  {
    title: 'Kalp Krizi',
    icon: 'favorite',
    steps: [
      'Hemen 112 Acil Servis\'i arayın.',
      'Hastayı kesinlikle hareket ettirmeyin, dik veya yarı oturur pozisyona getirerek solunumunu kolaylaştırın.',
      'Üzerindeki kravat, gömlek gibi sıkı giysileri gevşetin.',
      'Bilinci açıksa ve doktor onaylı kalp ilacı varsa almasına yardımcı olun. Aspirin çiğnetilmesi önerilir.',
      'Bilinci kapalıysa ve solunum yoksa temel yaşam desteği (kalp masajı) uygulayın.'
    ]
  },
  {
    title: 'Yangın',
    icon: 'local-fire-department',
    steps: [
      'Panik yapmayın. Hemen 112\'yi arayarak adresi ve yangın türünü bildirin.',
      'Varsa binadaki yangın alarmını çalıştırın ve diğerlerini uyarın.',
      'Duman altındaysanız emekleyerek (yerden nefes alarak) ilerleyin. Ağzınızı ıslak bezle kapatın.',
      'Kapı kollarını kontrol edin; sıcaksa kapıyı açmayın, alternatif bir çıkış arayın.',
      'Asansörleri kesinlikle kullanmayın; acil çıkış merdivenlerine yönelin.'
    ]
  },
  {
    title: 'Trafik Kazası',
    icon: 'directions-car',
    steps: [
      'Önce kendi güvenliğinizi sağlayın. Aracınızı güvenli yere çekip flaşörleri açın.',
      'Kaza yerine en az 150 metre mesafeden görülecek şekilde reflektör yerleştirin.',
      'Hemen 112\'yi arayıp yaralı sayısı, durumu ve konumu net bildirin.',
      'Olası bir patlama riskine karşı kazaya karışan araçların kontağını kapatın.',
      'Boyun ve omurga yaralanması riskine karşı yaralıları araçtan çıkarmayın (yangın tehlikesi yoksa).'
    ]
  },
  {
    title: 'Deprem',
    icon: 'landscape',
    steps: [
      'Sarsıntı anında panikle koşmayın. Güvenli bir yerde ÇÖK-KAPAN-TUTUN tekniğini uygulayın.',
      'Sağlam bir masa, sıra veya dayanıklı bir eşyanın (koltuk vb.) yanına çöküp başınızı koruyun.',
      'Sarsıntı durana kadar içeride kalın. Kesinlikle balkona çıkmayın, pencerelerden uzak durun.',
      'Sarsıntı durunca elektrik, gaz ve su vanalarını kapatıp merdivenlerden binayı tahliye edin.',
      'Toplanma alanına gidin ve telefon hatlarını gereksiz meşgul etmeyin.'
    ]
  },
  {
    title: 'Sel',
    icon: 'opacity',
    steps: [
      'Sel uyarısı yapıldığında yüksek yerlere çıkın ve evdeki elektrik şalterini kapatın.',
      'Sel suları içinde kesinlikle yürümeyin veya aracınızla geçmeye çalışmayın (akıntı tehlikelidir).',
      'Evden çıkmadan önce temiz su, el feneri ve acil durum malzemelerini yanınıza alın.',
      'Gevşek toprak, heyelan ve kopmuş elektrik tellerinden uzak durun.',
      'Sel sonrası sular çekilse dahi yetkililer izin vermeden şebeke suyunu kullanmayın.'
    ]
  }
];

export const EmergencyScreen: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Konum ve Adres Bilgisi
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [currentAddress, setCurrentAddress] = useState<string>('Konum alınıyor...');
  const [locationPermission, setLocationPermission] = useState<boolean | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);

  // Yakındaki Sağlık Merkezleri
  const [nearbyHospitals, setNearbyHospitals] = useState<(Hospital & { distance: number })[]>([]);
  const [nearbyPharmacies, setNearbyPharmacies] = useState<(Pharmacy & { distance: number })[]>([]);

  // SOS Çağrı Modalı
  const [sosModalVisible, setSosModalVisible] = useState(false);

  // Akordeon Rehber Durumu
  const [expandedGuideIndex, setExpandedGuideIndex] = useState<number | null>(null);

  const DEFAULT_COORDS = { latitude: 40.9780, longitude: 27.5110 }; // Tekirdağ merkez

  // Kullanıcı Konumunu Al
  const loadLocation = async () => {
    try {
      setLocationLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        setLocationPermission(true);
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced
        });
        const coords = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude
        };
        setUserCoords(coords);
        
        // Reverse Geocode adres çözümleme
        const geocode = await Location.reverseGeocodeAsync(coords);
        if (geocode && geocode.length > 0) {
          const address = geocode[0];
          const street = address.street || '';
          const name = address.name || '';
          const district = address.district || address.subregion || '';
          const city = address.city || '';
          setCurrentAddress(`${street} ${name}, ${district}, ${city} / Tekirdağ`);
        } else {
          setCurrentAddress(`Süleymanpaşa, Tekirdağ (Enlem: ${coords.latitude.toFixed(4)}, Boylam: ${coords.longitude.toFixed(4)})`);
        }
        
        await fetchNearbyData(coords);
      } else {
        setLocationPermission(false);
        setCurrentAddress('Konum izni reddedildi. Tekirdağ Merkez koordinatları esas alındı.');
        setUserCoords(DEFAULT_COORDS);
        await fetchNearbyData(DEFAULT_COORDS);
      }
    } catch (err) {
      console.warn('Konum alınırken hata oluştu:', err);
      setLocationPermission(false);
      setCurrentAddress('Konum alınamadı. Tekirdağ Merkez koordinatları esas alındı.');
      setUserCoords(DEFAULT_COORDS);
      await fetchNearbyData(DEFAULT_COORDS);
    } finally {
      setLocationLoading(false);
      setLoading(false);
    }
  };

  // Yakındaki Sağlık Merkezlerini Hesapla
  const fetchNearbyData = async (coords: { latitude: number; longitude: number }) => {
    try {
      const hList = await ApiService.hospitals.getAll();
      const pList = await ApiService.pharmacies.getAll();

      // En yakın 3 hastane
      const sortedH = hList.map(h => {
        const dist = calculateDistance(coords.latitude, coords.longitude, h.latitude, h.longitude);
        return { ...h, distance: dist };
      }).sort((a, b) => a.distance - b.distance).slice(0, 3);

      // En yakın 3 eczane
      const sortedP = pList.map(p => {
        const dist = calculateDistance(coords.latitude, coords.longitude, p.latitude, p.longitude);
        return { ...p, distance: dist };
      }).sort((a, b) => a.distance - b.distance).slice(0, 3);

      setNearbyHospitals(sortedH);
      setNearbyPharmacies(sortedP);
    } catch (err) {
      console.error('Yakındaki sağlık merkezleri yüklenirken hata:', err);
    }
  };

  useEffect(() => {
    loadLocation();
  }, []);

  // Konum/Adres Bilgisini Paylaş
  const handleShareLocation = async () => {
    try {
      const coordsString = userCoords 
        ? `📍 Enlem: ${userCoords.latitude.toFixed(6)}, Boylam: ${userCoords.longitude.toFixed(6)}` 
        : '';
      const shareText = `Acil Durum Bilgisi!\n📍 Adresim: ${currentAddress}\n${coordsString}\n\nTekirdağ Rehberi uygulamasından gönderilmiştir.`;
      
      await Share.share({
        message: shareText
      });
    } catch (err) {
      console.error('Paylaşım yapılırken hata:', err);
    }
  };

  const toggleGuide = (index: number) => {
    setExpandedGuideIndex(prev => prev === index ? null : index);
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Üst SOS Paneli & Konum Kartı */}
        <View style={styles.headerPanel}>
          <View style={styles.locationCard}>
            <View style={styles.locationCardHeader}>
              <MaterialIcons name="my-location" size={20} color="#DC2626" />
              <Text style={styles.locationTitle}>Mevcut Acil Durum Konumunuz</Text>
              {locationLoading && <ActivityIndicator size="small" color="#DC2626" style={{ marginLeft: 8 }} />}
            </View>
            <Text style={styles.locationText}>{currentAddress}</Text>
            {userCoords && (
              <Text style={styles.coordsText}>
                Enlem: {userCoords.latitude.toFixed(5)} • Boylam: {userCoords.longitude.toFixed(5)}
              </Text>
            )}
            <View style={styles.locationActions}>
              <TouchableOpacity
                style={styles.locationActionBtn}
                onPress={loadLocation}
                activeOpacity={0.7}
              >
                <MaterialIcons name="refresh" size={16} color="#718096" />
                <Text style={styles.locationActionText}>Konumu Yenile</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.locationActionBtn, { backgroundColor: '#FEE2E2', borderColor: '#FCA5A5' }]}
                onPress={handleShareLocation}
                activeOpacity={0.7}
              >
                <MaterialIcons name="share" size={16} color="#DC2626" />
                <Text style={[styles.locationActionText, { color: '#DC2626' }]}>Adresimi Paylaş</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Büyük Kırmızı SOS Tetikleyici Buton */}
          <View style={styles.sosButtonWrapper}>
            <TouchableOpacity
              style={styles.sosCircleButton}
              activeOpacity={0.85}
              onPress={() => setSosModalVisible(true)}
            >
              <View style={styles.sosInnerCircle}>
                <Text style={styles.sosButtonText}>SOS</Text>
                <Text style={styles.sosSubText}>ACİL ÇAĞRI</Text>
              </View>
            </TouchableOpacity>
            <Text style={styles.sosAlertNote}>Hızlı yardım ekiplerine ulaşmak için dokunun</Text>
          </View>
        </View>

        {/* Acil Numaralar Segmentleri */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Kritik Acil Çağrılar (112 Ortak Hat)</Text>
          <View style={styles.gridContainer}>
            {[
              { name: 'Hızır Acil Ambulans', number: '112', icon: 'local-hospital', color: '#EF4444' },
              { name: 'Polis İmdat', number: '112', icon: 'security', color: '#1D4ED8' },
              { name: 'İtfaiye Yangın', number: '112', icon: 'local-fire-department', color: '#EA580C' },
              { name: 'AFAD Afet Durum', number: '112', icon: 'gavel', color: '#D97706' },
              { name: 'Sahil Güvenlik', number: '112', icon: 'directions-boat', color: '#0369A1' },
              { name: 'Orman Yangın İhbar', number: '177', icon: 'forest', color: '#16A34A' }
            ].map((item, idx) => (
              <TouchableOpacity
                key={`crit_${idx}`}
                activeOpacity={0.8}
                style={styles.gridCard}
                onPress={() => callNumber(item.number)}
              >
                <View style={[styles.gridIconContainer, { backgroundColor: `${item.color}12` }]}>
                  <MaterialIcons name={item.icon as any} size={24} color={item.color} />
                </View>
                <Text style={styles.gridCardName}>{item.name}</Text>
                <View style={[styles.gridDialBtn, { backgroundColor: item.color }]}>
                  <Text style={styles.gridDialText}>{item.number}</Text>
                  <MaterialIcons name="call" size={14} color="#FFFFFF" style={{ marginLeft: 4 }} />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Kurumsal & Altyapı Arıza Çağrıları</Text>
          <View style={styles.gridContainer}>
            {[
              { name: 'Elektrik Arıza (TREDAŞ)', number: '186', icon: 'flash-on', color: '#D97706' },
              { name: 'Su Arıza (TESKİ)', number: '185', icon: 'water-drop', color: '#2563EB' },
              { name: 'Doğalgaz Kaçak (GAZDAŞ)', number: '187', icon: 'mode-heat', color: '#DC2626' },
              { name: 'Belediye Çözüm Merkezi', number: '153', icon: 'domain', color: '#0D9488' }
            ].map((item, idx) => (
              <TouchableOpacity
                key={`inst_${idx}`}
                activeOpacity={0.8}
                style={styles.gridCard}
                onPress={() => callNumber(item.number)}
              >
                <View style={[styles.gridIconContainer, { backgroundColor: `${item.color}12` }]}>
                  <MaterialIcons name={item.icon as any} size={24} color={item.color} />
                </View>
                <Text style={styles.gridCardName}>{item.name}</Text>
                <View style={[styles.gridDialBtn, { backgroundColor: item.color }]}>
                  <Text style={styles.gridDialText}>{item.number}</Text>
                  <MaterialIcons name="call" size={14} color="#FFFFFF" style={{ marginLeft: 4 }} />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Yakındaki Hastaneler */}
        {nearbyHospitals.length > 0 && (
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>En Yakın Hastaneler</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScrollContent}>
              {nearbyHospitals.map((h) => (
                <View key={h.id} style={styles.hospitalCard}>
                  <View style={styles.hospHeader}>
                    <MaterialIcons name="local-hospital" size={20} color="#DC2626" />
                    <View style={styles.distBadge}>
                      <Text style={styles.distText}>{formatDistance(h.distance)}</Text>
                    </View>
                  </View>
                  <Text style={styles.hospName} numberOfLines={2}>{h.name}</Text>
                  <Text style={styles.hospAddress} numberOfLines={1}>
                    <MaterialIcons name="location-on" size={11} color="#A0AEC0" /> {h.address}
                  </Text>
                  
                  <View style={styles.hospActions}>
                    <TouchableOpacity
                      style={[styles.hospBtn, styles.hospCallBtn]}
                      onPress={() => callNumber(h.phone)}
                      activeOpacity={0.7}
                    >
                      <MaterialIcons name="call" size={14} color="#DC2626" style={{ marginRight: 4 }} />
                      <Text style={[styles.hospBtnText, { color: '#DC2626' }]}>Ara</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                      style={[styles.hospBtn, styles.hospNavBtn]}
                      onPress={() => openMaps(h.latitude, h.longitude, h.name)}
                      activeOpacity={0.7}
                    >
                      <MaterialIcons name="directions" size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
                      <Text style={[styles.hospBtnText, { color: '#FFFFFF' }]}>Yol Tarifi</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Yakındaki Eczaneler */}
        {nearbyPharmacies.length > 0 && (
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>En Yakın Nöbetçi Eczaneler</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScrollContent}>
              {nearbyPharmacies.map((p) => (
                <View key={p.id} style={styles.hospitalCard}>
                  <View style={styles.hospHeader}>
                    <MaterialIcons name="healing" size={20} color="#10B981" />
                    <View style={[styles.distBadge, { backgroundColor: '#DEF7EC' }]}>
                      <Text style={[styles.distText, { color: '#0E9F6E' }]}>{formatDistance(p.distance)}</Text>
                    </View>
                  </View>
                  <Text style={styles.hospName} numberOfLines={2}>{p.name} Eczanesi</Text>
                  <Text style={styles.hospAddress} numberOfLines={1}>
                    <MaterialIcons name="location-on" size={11} color="#A0AEC0" /> {p.address}
                  </Text>
                  
                  <View style={styles.hospActions}>
                    <TouchableOpacity
                      style={[styles.hospBtn, styles.hospCallBtn, { borderColor: '#10B981' }]}
                      onPress={() => callNumber(p.phone)}
                      activeOpacity={0.7}
                    >
                      <MaterialIcons name="call" size={14} color="#10B981" style={{ marginRight: 4 }} />
                      <Text style={[styles.hospBtnText, { color: '#10B981' }]}>Ara</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                      style={[styles.hospBtn, styles.hospNavBtn, { backgroundColor: '#10B981' }]}
                      onPress={() => openMaps(p.latitude, p.longitude, p.name + ' Eczanesi')}
                      activeOpacity={0.7}
                    >
                      <MaterialIcons name="directions" size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
                      <Text style={[styles.hospBtnText, { color: '#FFFFFF' }]}>Yol Tarifi</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* İlk Yardım Rehberi */}
        <View style={[styles.sectionContainer, { marginBottom: 32 }]}>
          <Text style={styles.sectionTitle}>Acil Durumda Yapılacaklar Rehberi</Text>
          <View style={styles.guidesContainer}>
            {EMERGENCY_GUIDES.map((guide, idx) => {
              const isExpanded = expandedGuideIndex === idx;
              return (
                <View key={`guide_${idx}`} style={styles.guideCard}>
                  <TouchableOpacity
                    style={styles.guideHeader}
                    activeOpacity={0.7}
                    onPress={() => toggleGuide(idx)}
                  >
                    <View style={styles.guideHeaderLeft}>
                      <View style={styles.guideIconBadge}>
                        <MaterialIcons name={guide.icon as any} size={18} color="#DC2626" />
                      </View>
                      <Text style={styles.guideTitle}>{guide.title}</Text>
                    </View>
                    <MaterialIcons
                      name={isExpanded ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
                      size={24}
                      color="#718096"
                    />
                  </TouchableOpacity>
                  
                  {isExpanded && (
                    <View style={styles.guideContent}>
                      {guide.steps.map((step, sIdx) => (
                        <View key={`step_${sIdx}`} style={styles.stepRow}>
                          <View style={styles.stepNumberBadge}>
                            <Text style={styles.stepNumberText}>{sIdx + 1}</Text>
                          </View>
                          <Text style={styles.stepText}>{step}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </View>

      </ScrollView>

      {/* SOS TAM EKRAN ÇAĞRI MODALI */}
      <Modal
        visible={sosModalVisible}
        transparent={false}
        animationType="slide"
        onRequestClose={() => setSosModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setSosModalVisible(false)}
              activeOpacity={0.6}
            >
              <MaterialIcons name="close" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.modalHeaderTitle}>SOS ACİL DURUM PANELİ</Text>
          </View>

          <ScrollView contentContainerStyle={styles.modalBody}>
            <View style={styles.modalWarningBox}>
              <MaterialIcons name="warning" size={32} color="#FFFFFF" />
              <Text style={styles.modalWarningText}>
                Yalnızca gerçek acil durumlarda arama yapınız! Gereksiz arama yapmak suçtur.
              </Text>
            </View>

            {/* Büyük Adres Ekranı */}
            <View style={styles.modalLocationBox}>
              <Text style={styles.modalLocLabel}>BULUNDUĞUNUZ ACİL DURUM ADRESİ</Text>
              <Text style={styles.modalLocAddress}>{currentAddress}</Text>
              {userCoords && (
                <Text style={styles.modalCoordsText}>
                  Enlem: {userCoords.latitude.toFixed(6)} • Boylam: {userCoords.longitude.toFixed(6)}
                </Text>
              )}
              <TouchableOpacity
                style={styles.modalShareLocationBtn}
                onPress={handleShareLocation}
                activeOpacity={0.7}
              >
                <MaterialIcons name="share" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                <Text style={styles.modalShareLocationText}>Adresimi SMS/Mesajla Paylaş</Text>
              </TouchableOpacity>
            </View>

            {/* Dev Dial Butonları */}
            <Text style={styles.modalDialHeading}>ÇAĞRI YAPMAK İÇİN DOKUNUN</Text>
            
            <TouchableOpacity
              style={[styles.giantDialBtn, { backgroundColor: '#DC2626' }]}
              activeOpacity={0.85}
              onPress={() => callNumber('112')}
            >
              <MaterialIcons name="local-hospital" size={32} color="#FFFFFF" />
              <View style={styles.giantTextContainer}>
                <Text style={styles.giantTitle}>AMBULANS ÇAĞIR</Text>
                <Text style={styles.giantSub}>Hızır Acil Hattı - 112</Text>
              </View>
              <MaterialIcons name="phone" size={32} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.giantDialBtn, { backgroundColor: '#1D4ED8' }]}
              activeOpacity={0.85}
              onPress={() => callNumber('112')}
            >
              <MaterialIcons name="security" size={32} color="#FFFFFF" />
              <View style={styles.giantTextContainer}>
                <Text style={styles.giantTitle}>POLİS İMDAT</Text>
                <Text style={styles.giantSub}>Emniyet Güçleri - 112</Text>
              </View>
              <MaterialIcons name="phone" size={32} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.giantDialBtn, { backgroundColor: '#EA580C' }]}
              activeOpacity={0.85}
              onPress={() => callNumber('112')}
            >
              <MaterialIcons name="local-fire-department" size={32} color="#FFFFFF" />
              <View style={styles.giantTextContainer}>
                <Text style={styles.giantTitle}>İTFAİYE YANGIN</Text>
                <Text style={styles.giantSub}>Yangın İhbar Hattı - 112</Text>
              </View>
              <MaterialIcons name="phone" size={32} color="#FFFFFF" />
            </TouchableOpacity>

            <View style={{ height: 40 }} />
          </ScrollView>
        </View>
      </Modal>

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
  headerPanel: {
    backgroundColor: '#1E293B', // Dark premium slate blue background for header
    padding: 16,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    alignItems: 'center',
    paddingBottom: 28,
  },
  locationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    width: '100%',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  locationCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1E293B',
    marginLeft: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  locationText: {
    fontSize: 13.5,
    color: '#4A5568',
    fontWeight: '600',
    lineHeight: 18,
  },
  coordsText: {
    fontSize: 11,
    color: '#A0AEC0',
    marginTop: 4,
    fontWeight: '600',
  },
  locationActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#EDF2F7',
    paddingTop: 12,
  },
  locationActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F7FAFC',
  },
  locationActionText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#4A5568',
    marginLeft: 6,
  },
  sosButtonWrapper: {
    alignItems: 'center',
    marginTop: 8,
  },
  sosCircleButton: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#DC2626',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.35,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  sosInnerCircle: {
    width: 114,
    height: 114,
    borderRadius: 57,
    backgroundColor: '#FFFFFF',
    borderWidth: 4,
    borderColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosButtonText: {
    fontSize: 32,
    fontWeight: '900',
    color: '#DC2626',
    letterSpacing: 1,
  },
  sosSubText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#718096',
    marginTop: -2,
    letterSpacing: 0.5,
  },
  sosAlertNote: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '600',
    marginTop: 12,
  },
  sectionContainer: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 12,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 12,
    width: (width - 44) / 2, // Perfect 2-column distribution
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 120,
    ...Platform.select({
      ios: {
        shadowColor: '#2D3748',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.02,
        shadowRadius: 4,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  gridIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  gridCardName: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#2D3748',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 15,
  },
  gridDialBtn: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridDialText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  horizontalScrollContent: {
    paddingRight: 16,
    paddingVertical: 4,
  },
  hospitalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginRight: 12,
    width: 250,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    ...Platform.select({
      ios: {
        shadowColor: '#2D3748',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.03,
        shadowRadius: 5,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  hospHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  distBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  distText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#DC2626',
  },
  hospName: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#2D3748',
    marginBottom: 4,
    lineHeight: 18,
    height: 36, // Max 2 lines
  },
  hospAddress: {
    fontSize: 10.5,
    color: '#718096',
    fontWeight: '500',
    marginBottom: 12,
  },
  hospActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#EDF2F7',
    paddingTop: 10,
  },
  hospBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: 8,
    flex: 0.47,
  },
  hospCallBtn: {
    borderWidth: 1.5,
    borderColor: '#FCA5A5',
    backgroundColor: '#FFFFFF',
  },
  hospNavBtn: {
    backgroundColor: '#DC2626',
  },
  hospBtnText: {
    fontSize: 11,
    fontWeight: '800',
  },
  guidesContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    overflow: 'hidden',
  },
  guideCard: {
    borderBottomWidth: 1,
    borderBottomColor: '#EDF2F7',
  },
  guideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
  },
  guideHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  guideIconBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  guideTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#2D3748',
  },
  guideContent: {
    paddingHorizontal: 14,
    paddingBottom: 14,
    backgroundColor: '#F8FAFC',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: 4,
  },
  stepNumberBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    marginTop: 2,
  },
  stepNumberText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  stepText: {
    fontSize: 12,
    color: '#4A5568',
    fontWeight: '600',
    flex: 1,
    lineHeight: 17,
  },

  // MODAL SOS STİLLERİ
  modalContainer: {
    flex: 1,
    backgroundColor: '#0F172A', // Pure dark background for emergency high contrast
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    backgroundColor: '#1E293B',
  },
  modalCloseBtn: {
    padding: 6,
    borderRadius: 10,
    backgroundColor: '#334155',
  },
  modalHeaderTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
    marginLeft: 14,
    letterSpacing: 0.5,
  },
  modalBody: {
    padding: 16,
  },
  modalWarningBox: {
    backgroundColor: '#EF4444',
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalWarningText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#FFFFFF',
    flex: 1,
    marginLeft: 10,
    lineHeight: 16,
  },
  modalLocationBox: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#EF4444',
    marginBottom: 24,
  },
  modalLocLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#EF4444',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  modalLocAddress: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 22,
  },
  modalCoordsText: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 6,
    fontWeight: '600',
  },
  modalShareLocationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DC2626',
    borderRadius: 12,
    paddingVertical: 10,
    marginTop: 16,
  },
  modalShareLocationText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  modalDialHeading: {
    fontSize: 12,
    fontWeight: '800',
    color: '#94A3B8',
    marginBottom: 12,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  giantDialBtn: {
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 6,
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  giantTextContainer: {
    flex: 1,
    marginLeft: 16,
  },
  giantTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  giantSub: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E2E8F0',
    marginTop: 2,
  },
});
export default EmergencyScreen;
