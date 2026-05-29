import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  Image,
  Dimensions,
  Platform,
  Share,
  TouchableOpacity,
  Alert,
  Linking,
  TextInput
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { RootStackParamList, Business, Pharmacy, TaxiStand, BusSchedule, Place, Event, News, EmergencyNumber, UserReview } from '../types';
import { callNumber, openMaps, shareItem } from '../utils/helpers';
import { CustomButton } from '../components/CustomButton';
import { isFavorite, toggleFavorite, addToLastVisited } from '../services/storageService';
import { addReview, getCommunityRating, getReviewsByItemId } from '../services/communityService';

type ItemDetailScreenRouteProp = RouteProp<RootStackParamList, 'ItemDetail'>;
type ItemDetailScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'ItemDetail'>;

interface ItemDetailScreenProps {
  route: ItemDetailScreenRouteProp;
  navigation: ItemDetailScreenNavigationProp;
}

const { width } = Dimensions.get('window');

export const ItemDetailScreen: React.FC<ItemDetailScreenProps> = ({
  route,
  navigation
}) => {
  const { item, categoryId } = route.params;

  const [isFav, setIsFav] = useState(false);
  const [reviews, setReviews] = useState<UserReview[]>([]);
  const [communityRating, setCommunityRating] = useState<{ average: number; count: number }>({ average: 0, count: 0 });
  const [selectedRating, setSelectedRating] = useState<UserReview['rating']>(5);
  const [commentText, setCommentText] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const supportsReviews = categoryId === 'işletmeler' || categoryId === 'gezilecek yerler';

  useEffect(() => {
    const initPersistence = async () => {
      // 1. Favori kontrolü
      const favStatus = await isFavorite(item.id);
      setIsFav(favStatus);
      
      // 2. Son Gezilenler listesine ekle
      await addToLastVisited(item);

      if (supportsReviews) {
        const [itemReviews, ratingSummary] = await Promise.all([
          getReviewsByItemId(item.id),
          getCommunityRating(item.id),
        ]);
        setReviews(itemReviews);
        setCommunityRating(ratingSummary);
      }
    };
    initPersistence();
  }, [item, supportsReviews]);

  const handleToggleFavorite = async () => {
    const nextStatus = await toggleFavorite(item);
    setIsFav(nextStatus);
  };

  const handleAddReview = async () => {
    const normalizedComment = commentText.trim();
    if (!normalizedComment) {
      Alert.alert('Yorum Eksik', 'Topluluk yorumunu paylaşmak için kısa bir yorum yazın.');
      return;
    }

    try {
      setIsSubmittingReview(true);
      await addReview(item.id, selectedRating, normalizedComment);
      const [itemReviews, ratingSummary] = await Promise.all([
        getReviewsByItemId(item.id),
        getCommunityRating(item.id),
      ]);
      setReviews(itemReviews);
      setCommunityRating(ratingSummary);
      setCommentText('');
      setSelectedRating(5);
    } catch (error) {
      console.error('Yorum eklenirken hata oluştu:', error);
      Alert.alert('Hata', 'Yorum kaydedilemedi. Lütfen tekrar deneyin.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  // Resim URL'i veya varsayılan gradyan kartı için kontrol
  const hasImage = 'image' in item && item.image;
  const name = 'name' in item ? item.name : 'title' in item ? item.title : '';

  // Paylaşım Butonu Handler'ı
  const handleShare = () => {
    let message = '';
    if (categoryId === 'haberler') {
      const news = item as News;
      message = `${news.summary}\n\n${news.content}`;
    } else if (categoryId === 'gezilecek yerler') {
      const place = item as Place;
      message = `${place.description}\n\n📍 Adres: ${place.address}`;
    } else if (categoryId === 'işletmeler') {
      const biz = item as Business;
      message = `${biz.description}\n\n📞 Tel: ${biz.phone}\n📍 Adres: ${biz.address}`;
    } else if (categoryId === 'etkinlikler') {
      const ev = item as Event;
      message = `${ev.description}\n\n📅 Tarih: ${ev.date} - Saat: ${ev.time}\n📍 Yer: ${ev.location}`;
    }
    
    shareItem(name, message);
  };

  // --- KATEGORİ DETAY YAPI KARTLARI ---

  const renderCommunityReviews = () => {
    if (!supportsReviews) return null;

    const displayRating = communityRating.count > 0
      ? communityRating.average
      : 'rating' in item
      ? item.rating
      : 5;

    return (
      <View style={styles.reviewsCard}>
        <View style={styles.reviewsHeader}>
          <View>
            <Text style={styles.reviewsTitle}>Topluluk Yorumları</Text>
            <Text style={styles.reviewsSubtitle}>{communityRating.count} yorum listeleniyor</Text>
          </View>
          <View style={styles.reviewsScore}>
            <MaterialIcons name="star" size={16} color="#F59E0B" />
            <Text style={styles.reviewsScoreText}>{Number(displayRating).toFixed(1)}</Text>
          </View>
        </View>

        <View style={styles.ratingPicker}>
          {[1, 2, 3, 4, 5].map((rating) => (
            <TouchableOpacity
              key={rating}
              activeOpacity={0.7}
              onPress={() => setSelectedRating(rating as UserReview['rating'])}
              style={styles.ratingStarButton}
            >
              <MaterialIcons
                name={rating <= selectedRating ? 'star' : 'star-border'}
                size={28}
                color="#F59E0B"
              />
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          value={commentText}
          onChangeText={setCommentText}
          placeholder="Bu yer hakkında topluluğa kısa bir not bırakın..."
          placeholderTextColor="#A0AEC0"
          style={styles.commentInput}
          multiline
          textAlignVertical="top"
        />
        <CustomButton
          title="Yorumu Paylaş"
          icon="rate-review"
          type="primary"
          loading={isSubmittingReview}
          onPress={handleAddReview}
          style={styles.reviewSubmitButton}
        />

        <View style={styles.reviewList}>
          {reviews.length > 0 ? (
            reviews.map((review) => (
              <View key={review.id} style={styles.reviewItem}>
                <Image source={{ uri: review.avatar }} style={styles.reviewAvatar} />
                <View style={styles.reviewBody}>
                  <View style={styles.reviewTopLine}>
                    <Text style={styles.reviewUsername}>{review.username}</Text>
                    <Text style={styles.reviewDate}>{review.createdAt}</Text>
                  </View>
                  <View style={styles.reviewStars}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <MaterialIcons
                        key={star}
                        name={star <= review.rating ? 'star' : 'star-border'}
                        size={13}
                        color="#F59E0B"
                      />
                    ))}
                  </View>
                  <Text style={styles.reviewComment}>{review.comment}</Text>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.noReviewBox}>
              <MaterialIcons name="forum" size={24} color="#A0AEC0" />
              <Text style={styles.noReviewText}>Bu yer için ilk yorumu siz yazın.</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  // 1. İşletme Bilgileri Şeridi
  const renderBusinessDetails = (biz: Business) => (
    <View style={styles.detailCard}>
      <View style={styles.detailRow}>
        <View style={styles.detailHeader}>
          <Text style={styles.detailTitle}>İşletme Bilgileri</Text>
          <View style={styles.ratingContainer}>
            <MaterialIcons name="star" size={18} color="#F59E0B" />
            <Text style={styles.ratingText}>{biz.rating} / 5.0</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.infoLine}>
        <MaterialIcons name="category" size={18} color="#2B6CB0" />
        <Text style={styles.infoText}>Tür: {biz.type}</Text>
      </View>
      <View style={styles.infoLine}>
        <MaterialIcons name="access-time" size={18} color="#2B6CB0" />
        <Text style={styles.infoText}>Çalışma Saatleri: {biz.workingHours}</Text>
      </View>
      <View style={styles.infoLine}>
        <MaterialIcons name="phone" size={18} color="#2B6CB0" />
        <Text style={styles.infoText}>Telefon: {biz.phone}</Text>
      </View>
      <View style={styles.infoLine}>
        <MaterialIcons name="location-on" size={18} color="#2B6CB0" />
        <Text style={styles.infoText}>Adres: {biz.address}</Text>
      </View>

      <View style={styles.actionRow}>
        <CustomButton
          title="Telefon Et"
          icon="call"
          type="outline"
          onPress={() => callNumber(biz.phone)}
          style={styles.actionBtn}
        />
        <CustomButton
          title="Haritada Aç"
          icon="map"
          type="primary"
          onPress={() => openMaps(biz.latitude, biz.longitude, biz.name)}
          style={styles.actionBtn}
        />
      </View>
    </View>
  );

  // 2. Gezilecek Yer Bilgileri Şeridi
  const renderPlaceDetails = (place: Place) => (
    <View style={styles.detailCard}>
      <View style={styles.detailRow}>
        <View style={styles.detailHeader}>
          <Text style={styles.detailTitle}>Mekan Bilgileri</Text>
          <View style={styles.ratingContainer}>
            <MaterialIcons name="star" size={18} color="#F59E0B" />
            <Text style={styles.ratingText}>{place.rating} / 5.0</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.infoLine}>
        <MaterialIcons name="info" size={18} color="#2B6CB0" />
        <Text style={styles.infoText}>Kategori: Gezilecek Yerler</Text>
      </View>
      <View style={styles.infoLine}>
        <MaterialIcons name="location-city" size={18} color="#2B6CB0" />
        <Text style={styles.infoText}>İlçe: {place.district}</Text>
      </View>
      <View style={styles.infoLine}>
        <MaterialIcons name="access-time" size={18} color="#2B6CB0" />
        <Text style={styles.infoText}>Ziyaret Saatleri: Gün Boyu Ziyarete Açık</Text>
      </View>
      <View style={styles.infoLine}>
        <MaterialIcons name="location-on" size={18} color="#2B6CB0" />
        <Text style={styles.infoText}>Adres: {place.address}</Text>
      </View>

      {/* İpuçları Bandı */}
      {place.tips && (
        <View style={styles.tipsBox}>
          <View style={styles.tipsHeader}>
            <MaterialIcons name="wb-incandescent" size={20} color="#D69E2E" style={{ marginRight: 6 }} />
            <Text style={styles.tipsTitle}>Ziyaretçi İpuçları</Text>
          </View>
          <Text style={styles.tipsText}>{place.tips}</Text>
        </View>
      )}

      <View style={styles.actionRow}>
        <CustomButton
          title="Yol Tarifi Al"
          icon="directions"
          type="primary"
          onPress={() => openMaps(place.latitude, place.longitude, place.name)}
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );

  // 3. Etkinlik Detayları Şeridi
  const renderEventDetails = (ev: Event) => {
    const isPast = ev.isoDate < '2026-05-29';
    return (
      <View style={[styles.detailCard, isPast && { opacity: 0.8 }]}>
        <View style={styles.detailRow}>
          <View style={styles.detailHeader}>
            <Text style={styles.detailTitle}>Etkinlik Programı</Text>
            <View style={styles.ratingContainer}>
              <MaterialIcons name="star" size={18} color="#F59E0B" />
              <Text style={styles.ratingText}>4.8</Text>
            </View>
          </View>
        </View>
        
        <View style={styles.infoLine}>
          <MaterialIcons name="info" size={18} color="#EC4899" />
          <Text style={styles.infoText}>Tür: {ev.type}</Text>
        </View>
        <View style={styles.infoLine}>
          <MaterialIcons name="confirmation-number" size={18} color="#EC4899" />
          <Text style={styles.infoText}>Katılım: {ev.admission}</Text>
        </View>
        <View style={styles.infoLine}>
          <MaterialIcons name="location-city" size={18} color="#EC4899" />
          <Text style={styles.infoText}>İlçe: {ev.district}</Text>
        </View>
        <View style={styles.infoLine}>
          <MaterialIcons name="event" size={18} color="#EC4899" />
          <Text style={styles.infoText}>Tarih: {ev.date}</Text>
        </View>
        <View style={styles.infoLine}>
          <MaterialIcons name="access-time" size={18} color="#EC4899" />
          <Text style={styles.infoText}>Saat: {ev.time}</Text>
        </View>
        <View style={styles.infoLine}>
          <MaterialIcons name="location-on" size={18} color="#EC4899" />
          <Text style={styles.infoText}>Mekan: {ev.location}</Text>
        </View>
        
        <View style={styles.infoBox}>
          <Text style={styles.infoBoxText}>
            * Bu etkinlik belediye veya yerel kültür komisyonu tarafından organize edilmektedir. Giriş koşulları ve katılım detayları için etkinlik mekanından bilgi alabilirsiniz.
          </Text>
        </View>

        <View style={styles.actionRow}>
          <CustomButton
            title="Yol Tarifi Al"
            icon="directions"
            type="primary"
            onPress={() => openMaps(ev.latitude, ev.longitude, ev.name)}
            style={{ flex: 1 }}
          />
        </View>
      </View>
    );
  };

  // 4. Haber Detayları Şeridi
  const renderNewsDetails = (news: News) => (
    <View style={styles.detailCard}>
      {news.isAnnouncement && (
        <View style={styles.announcementAlertCard}>
          <MaterialIcons name="warning" size={20} color="#DC2626" style={{ marginRight: 8 }} />
          <Text style={styles.announcementAlertText}>ÖNEMLİ DUYURU</Text>
        </View>
      )}

      <View style={styles.newsMetaRow}>
        <View style={styles.newsMetaCol}>
          <MaterialIcons name="calendar-today" size={16} color="#718096" style={{ marginRight: 6 }} />
          <Text style={styles.newsMetaText}>{news.date}</Text>
        </View>
        <View style={[styles.newsMetaCol, { marginLeft: 16 }]}>
          <MaterialIcons name="business" size={16} color="#718096" style={{ marginRight: 6 }} />
          <Text style={styles.newsMetaText}>Kaynak: {news.source}</Text>
        </View>
      </View>

      <View style={[styles.infoLine, { marginBottom: 16, borderBottomWidth: 1, borderBottomColor: '#EDF2F7', paddingBottom: 12 }]}>
        <MaterialIcons name="label" size={18} color="#2B6CB0" />
        <Text style={styles.infoText}>Kategori: {news.type}</Text>
      </View>
      
      <Text style={styles.newsContentText}>{news.content}</Text>

      <View style={styles.actionRow}>
        <CustomButton
          title="Haberi Paylaş"
          icon="share"
          type="primary"
          onPress={handleShare}
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );

  // 5. Nöbetçi Eczaneler Şeridi
  const renderPharmacyDetails = (pharmacy: Pharmacy) => (
    <View style={styles.detailCard}>
      <View style={styles.detailRow}>
        <View style={styles.detailHeader}>
          <Text style={styles.detailTitle}>Eczane Bilgileri</Text>
          <View style={styles.ratingContainer}>
            <MaterialIcons name="star" size={18} color="#F59E0B" />
            <Text style={styles.ratingText}>5.0 (Nöbetçi Hizmet)</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.infoLine}>
        <MaterialIcons name="info" size={18} color="#E53E3E" />
        <Text style={styles.infoText}>Kategori: Nöbetçi Eczaneler</Text>
      </View>
      <View style={styles.infoLine}>
        <MaterialIcons name="location-city" size={18} color="#E53E3E" />
        <Text style={styles.infoText}>İlçe: {pharmacy.district}</Text>
      </View>
      <View style={styles.infoLine}>
        <MaterialIcons name="access-time" size={18} color="#E53E3E" />
        <Text style={styles.infoText}>Nöbetçi Saatleri: {pharmacy.workingHours}</Text>
      </View>
      <View style={styles.infoLine}>
        <MaterialIcons name="phone" size={18} color="#E53E3E" />
        <Text style={styles.infoText}>Telefon: {pharmacy.phone}</Text>
      </View>
      <View style={styles.infoLine}>
        <MaterialIcons name="location-on" size={18} color="#E53E3E" />
        <Text style={styles.infoText}>Adres: {pharmacy.address}</Text>
      </View>

      <View style={styles.actionRow}>
        <CustomButton
          title="Telefon Et"
          icon="call"
          type="outline"
          onPress={() => callNumber(pharmacy.phone)}
          style={styles.actionBtn}
        />
        <CustomButton
          title="Yol Tarifi Al"
          icon="directions"
          type="danger"
          onPress={() => openMaps(pharmacy.latitude, pharmacy.longitude, pharmacy.name + ' Eczanesi')}
          style={styles.actionBtn}
        />
      </View>
    </View>
  );

  // 6. Taksi Durağı Detayları Şeridi
  const renderTaxiDetails = (taxi: TaxiStand) => (
    <View style={styles.detailCard}>
      <View style={styles.detailRow}>
        <View style={styles.detailHeader}>
          <Text style={styles.detailTitle}>Durağın Bilgileri</Text>
          <View style={styles.ratingContainer}>
            <MaterialIcons name="star" size={18} color="#F59E0B" />
            <Text style={styles.ratingText}>4.7</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.infoLine}>
        <MaterialIcons name="info" size={18} color="#F59E0B" />
        <Text style={styles.infoText}>Kategori: Taksi Durakları</Text>
      </View>
      <View style={styles.infoLine}>
        <MaterialIcons name="location-city" size={18} color="#F59E0B" />
        <Text style={styles.infoText}>İlçe: {taxi.district}</Text>
      </View>
      <View style={styles.infoLine}>
        <MaterialIcons name="access-time" size={18} color="#F59E0B" />
        <Text style={styles.infoText}>Çalışma Saatleri: 7/24 Aktif Hizmet</Text>
      </View>
      <View style={styles.infoLine}>
        <MaterialIcons name="phone" size={18} color="#F59E0B" />
        <Text style={styles.infoText}>Telefon: {taxi.phone}</Text>
      </View>
      <View style={styles.infoLine}>
        <MaterialIcons name="location-on" size={18} color="#F59E0B" />
        <Text style={styles.infoText}>Adres: {taxi.address}</Text>
      </View>

      <View style={styles.actionRow}>
        <CustomButton
          title="Taksi Çağır"
          icon="phone-in-talk"
          type="secondary"
          onPress={() => callNumber(taxi.phone)}
          style={styles.actionBtn}
        />
        <CustomButton
          title="Durağı Göster"
          icon="directions"
          type="outline"
          onPress={() => openMaps(taxi.latitude, taxi.longitude, taxi.name)}
          style={styles.actionBtn}
        />
      </View>
    </View>
  );

  // 7. Otobüs Saatleri Detay Şeridi
  const renderBusDetails = (bus: BusSchedule) => (
    <View style={styles.detailCard}>
      <View style={styles.detailRow}>
        <View style={styles.detailHeader}>
          <Text style={styles.detailTitle}>Hat Bilgileri</Text>
          <View style={styles.ratingContainer}>
            <MaterialIcons name="star" size={18} color="#F59E0B" />
            <Text style={styles.ratingText}>4.5</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.infoLine}>
        <MaterialIcons name="info" size={18} color="#10B981" />
        <Text style={styles.infoText}>Kategori: Otobüs Saatleri</Text>
      </View>
      <View style={styles.infoLine}>
        <MaterialIcons name="route" size={18} color="#10B981" />
        <Text style={styles.infoText}>Güzergah: {bus.route}</Text>
      </View>
      <View style={styles.infoLine}>
        <MaterialIcons name="phone" size={18} color="#10B981" />
        <Text style={styles.infoText}>Ulaşım Çağrı Merkezi: 153</Text>
      </View>
      <View style={styles.infoLine}>
        <MaterialIcons name="location-on" size={18} color="#10B981" />
        <Text style={styles.infoText}>İşletmeci: Tekirdağ Büyükşehir Belediyesi</Text>
      </View>

      <Text style={[styles.sectionTitle, { marginTop: 16, marginBottom: 8 }]}>Sefer Saatleri Tarifesi</Text>
      <View style={styles.busDetailContainer}>
        <View style={styles.busScheduleTable}>
          <View style={styles.busScheduleColumn}>
            <View style={styles.busScheduleHeader}>
              <MaterialIcons name="today" size={14} color="#2B6CB0" style={{ marginRight: 4 }} />
              <Text style={styles.busScheduleHeaderText}>Hafta İçi</Text>
            </View>
            <View style={styles.timeGrid}>
              {bus.weekdays.map((time, idx) => (
                <Text key={idx} style={styles.timeBadge}>{time}</Text>
              ))}
            </View>
          </View>

          <View style={[styles.busScheduleColumn, { borderLeftWidth: 1, borderLeftColor: '#EDF2F7', paddingLeft: 12 }]}>
            <View style={styles.busScheduleHeader}>
              <MaterialIcons name="weekend" size={14} color="#DD6B20" style={{ marginRight: 4 }} />
              <Text style={[styles.busScheduleHeaderText, { color: '#DD6B20' }]}>Hafta Sonu</Text>
            </View>
            <View style={styles.timeGrid}>
              {bus.weekends.map((time, idx) => (
                <Text key={idx} style={[styles.timeBadge, styles.weekendBadge]}>{time}</Text>
              ))}
            </View>
          </View>
        </View>
      </View>

      <View style={styles.actionRow}>
        <CustomButton
          title="Ulaşımı Ara"
          icon="call"
          type="outline"
          onPress={() => callNumber('153')}
          style={styles.actionBtn}
        />
        <CustomButton
          title="Haritada Otogarı Göster"
          icon="map"
          type="primary"
          onPress={() => openMaps(40.9855, 27.5312, 'Tekirdağ Yeni Otogar')}
          style={styles.actionBtn}
        />
      </View>
    </View>
  );

  // 8. Acil Numaralar Detay Şeridi
  const renderEmergencyDetails = (emerg: EmergencyNumber) => (
    <View style={styles.detailCard}>
      <View style={styles.detailRow}>
        <Text style={styles.detailTitle}>Acil Çağrı Bilgileri</Text>
      </View>
      
      <View style={styles.infoLine}>
        <MaterialIcons name="info" size={18} color="#DC2626" />
        <Text style={styles.infoText}>Kategori: Acil Numaralar</Text>
      </View>
      <View style={styles.infoLine}>
        <MaterialIcons name="phone-in-talk" size={18} color="#DC2626" />
        <Text style={styles.infoText}>Çağrı Numarası: {emerg.number}</Text>
      </View>
      <View style={styles.infoLine}>
        <MaterialIcons name="access-time" size={18} color="#DC2626" />
        <Text style={styles.infoText}>Servis Durumu: 7/24 Kesintisiz Hizmet</Text>
      </View>
      <View style={styles.infoLine}>
        <MaterialIcons name="location-on" size={18} color="#DC2626" />
        <Text style={styles.infoText}>Hizmet Bölgesi: Tekirdağ İl Sınırları Genel</Text>
      </View>

      <View style={styles.actionRow}>
        <CustomButton
          title={`Hemen Ara (${emerg.number})`}
          icon="call"
          type="danger"
          onPress={() => callNumber(emerg.number)}
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );

  // --- SPONSORLU / GELİŞMİŞ İŞLETME PROFİL GÖRÜNÜMÜ ---
  if (categoryId === 'işletmeler') {
    const biz = item as Business;
    const isSponsored = biz.isSponsored;

    // Sosyal medya ve web yönlendirmeleri
    const handleWhatsApp = () => {
      if (biz.whatsapp) {
        const cleanedNumber = biz.whatsapp.replace(/\D/g, '');
        const url = `https://wa.me/${cleanedNumber}`;
        Linking.openURL(url).catch(() => Alert.alert('Hata', 'WhatsApp uygulaması açılamadı.'));
      } else {
        Alert.alert('Bilgi', 'Bu işletmenin kayıtlı bir WhatsApp hattı bulunamadı.');
      }
    };

    const handleInstagram = () => {
      if (biz.instagram) {
        const url = `https://instagram.com/${biz.instagram}`;
        Linking.openURL(url).catch(() => Alert.alert('Hata', 'Instagram uygulaması açılamadı.'));
      } else {
        Alert.alert('Bilgi', 'Bu işletmenin kayıtlı bir Instagram hesabı bulunamadı.');
      }
    };

    const handleWebsite = () => {
      if (biz.website) {
        Linking.openURL(biz.website).catch(() => Alert.alert('Hata', 'Web sitesi açılamadı.'));
      } else {
        Alert.alert('Bilgi', 'Bu işletmenin kayıtlı bir web sitesi bulunamadı.');
      }
    };

    return (
      <View style={styles.container}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Görsel Kapak Bölümü */}
          <View style={styles.bizCoverContainer}>
            <Image source={{ uri: biz.image }} style={styles.bizCoverImage} />
            <View style={styles.bizCoverOverlay} />
            
            {/* Kapak Üzeri Navigasyon ve Butonlar */}
            <View style={styles.bizHeaderTopRow}>
              <TouchableOpacity
                style={styles.bizRoundHeaderBtn}
                onPress={() => navigation.goBack()}
                activeOpacity={0.7}
              >
                <MaterialIcons name="arrow-back" size={22} color="#2D3748" />
              </TouchableOpacity>

              <View style={{ flexDirection: 'row' }}>
                <TouchableOpacity
                  style={[styles.bizRoundHeaderBtn, { marginRight: 10 }]}
                  onPress={handleToggleFavorite}
                  activeOpacity={0.7}
                >
                  <MaterialIcons
                    name={isFav ? "favorite" : "favorite-border"}
                    size={22}
                    color={isFav ? "#EF4444" : "#2D3748"}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.bizRoundHeaderBtn}
                  onPress={handleShare}
                  activeOpacity={0.7}
                >
                  <MaterialIcons name="share" size={22} color="#2B6CB0" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Sponsorlu Premium Vurgusu */}
            {isSponsored && (
              <View style={styles.bizSponsoredRibbon}>
                <MaterialIcons name="verified" size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
                <Text style={styles.bizSponsoredRibbonText}>SPONSORLU PREMİUM İŞLETME</Text>
              </View>
            )}
          </View>

          {/* Profil Gövdesi */}
          <View style={styles.bizProfileBody}>
            {/* Başlık Bloğu */}
            <View style={styles.bizTitleSection}>
              <Text style={styles.bizName}>{biz.name}</Text>
              
              <View style={styles.bizBadgeRow}>
                <View style={styles.bizTypeBadge}>
                  <Text style={styles.bizTypeBadgeText}>{biz.type}</Text>
                </View>
                <View style={[styles.bizTypeBadge, { backgroundColor: '#EDF2F7', marginLeft: 8 }]}>
                  <Text style={[styles.bizTypeBadgeText, { color: '#4A5568' }]}>{biz.district}</Text>
                </View>
                
                <View style={styles.bizRatingBadge}>
                  <MaterialIcons name="star" size={14} color="#F59E0B" style={{ marginRight: 2 }} />
                  <Text style={styles.bizRatingText}>{biz.rating}</Text>
                </View>
              </View>
            </View>

            {/* Hızlı İletişim / Sosyal Grid */}
            <View style={styles.bizQuickActionsContainer}>
              <TouchableOpacity style={styles.bizQuickActionBtn} onPress={() => callNumber(biz.phone)} activeOpacity={0.7}>
                <View style={[styles.bizActionIconBg, { backgroundColor: '#EBF8FF' }]}>
                  <MaterialIcons name="call" size={20} color="#2B6CB0" />
                </View>
                <Text style={styles.bizActionBtnText}>Telefon</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.bizQuickActionBtn} onPress={handleWhatsApp} activeOpacity={0.7}>
                <View style={[styles.bizActionIconBg, { backgroundColor: '#E6FFFA' }]}>
                  <MaterialIcons name="chat" size={20} color="#319795" />
                </View>
                <Text style={styles.bizActionBtnText}>WhatsApp</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.bizQuickActionBtn} onPress={handleInstagram} activeOpacity={0.7}>
                <View style={[styles.bizActionIconBg, { backgroundColor: '#FDF2F8' }]}>
                  <MaterialIcons name="camera-alt" size={20} color="#D53F8C" />
                </View>
                <Text style={styles.bizActionBtnText}>Instagram</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.bizQuickActionBtn} onPress={handleWebsite} activeOpacity={0.7}>
                <View style={[styles.bizActionIconBg, { backgroundColor: '#F0F4F8' }]}>
                  <MaterialIcons name="language" size={20} color="#486581" />
                </View>
                <Text style={styles.bizActionBtnText}>Web Sitesi</Text>
              </TouchableOpacity>
            </View>

            {/* Açıklama Kartı */}
            <View style={styles.bizSectionCard}>
              <Text style={styles.bizSectionTitle}>İşletme Hakkında</Text>
              <Text style={styles.bizDescriptionText}>{biz.description}</Text>
            </View>

            {/* Detaylı İletişim / Ulaşım Kartı */}
            <View style={styles.bizSectionCard}>
              <Text style={styles.bizSectionTitle}>İletişim & Ulaşım</Text>
              
              <View style={styles.bizDetailItem}>
                <View style={styles.bizDetailIconWrapper}>
                  <MaterialIcons name="access-time" size={18} color="#4A5568" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.bizDetailLabel}>Çalışma Saatleri</Text>
                  <Text style={styles.bizDetailValue}>{biz.workingHours}</Text>
                </View>
              </View>

              <View style={styles.bizDetailItem}>
                <View style={styles.bizDetailIconWrapper}>
                  <MaterialIcons name="phone" size={18} color="#4A5568" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.bizDetailLabel}>Telefon Numarası</Text>
                  <Text style={styles.bizDetailValue}>{biz.phone}</Text>
                </View>
              </View>

              <View style={styles.bizDetailItem}>
                <View style={styles.bizDetailIconWrapper}>
                  <MaterialIcons name="location-on" size={18} color="#4A5568" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.bizDetailLabel}>Açık Adres</Text>
                  <Text style={styles.bizDetailValue}>{biz.address}</Text>
                </View>
              </View>

              <View style={{ marginTop: 12 }}>
                <CustomButton
                  title="Yol Tarifi Al"
                  icon="directions"
                  type="primary"
                  onPress={() => openMaps(biz.latitude, biz.longitude, biz.name)}
                  style={{ width: '100%', height: 44 }}
                />
              </View>
            </View>

            {/* Hizmetler ve Özellikler Kartı */}
            {biz.services && biz.services.length > 0 && (
              <View style={styles.bizSectionCard}>
                <Text style={styles.bizSectionTitle}>Hizmetler & Özellikler</Text>
                <View style={styles.bizServicesGrid}>
                  {biz.services.map((service, index) => (
                    <View key={index} style={styles.bizServicePill}>
                      <MaterialIcons name="check-circle" size={13} color="#319795" style={{ marginRight: 4 }} />
                      <Text style={styles.bizServicePillText}>{service}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {renderCommunityReviews()}
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Görsel Kapak Bölümü */}
        {hasImage ? (
          <Image source={{ uri: 'image' in item ? item.image : undefined }} style={styles.coverImage} />
        ) : (
          <View style={styles.placeholderCover}>
            <MaterialIcons name="explore" size={60} color="#FFFFFF" />
            <Text style={styles.placeholderCoverText}>Tekirdağ Rehberi</Text>
          </View>
        )}

        <View style={styles.body}>
          {/* Tarihi Geçti Banner */}
          {categoryId === 'etkinlikler' && (item as Event).isoDate < '2026-05-29' && (
            <View style={styles.expiredBanner}>
              <MaterialIcons name="info-outline" size={18} color="#718096" style={{ marginRight: 8 }} />
              <Text style={styles.expiredBannerText}>Tarihi Geçti — Bu etkinlik geçmiş bir tarihe aittir.</Text>
            </View>
          )}

          {/* Başlık Bölümü */}
          <View style={styles.titleSection}>
            <Text style={styles.title}>{name}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TouchableOpacity
                style={[styles.shareBtn, { marginRight: 8 }]}
                onPress={handleToggleFavorite}
                activeOpacity={0.6}
              >
                <MaterialIcons
                  name={isFav ? "favorite" : "favorite-border"}
                  size={20}
                  color={isFav ? "#EF4444" : "#A0AEC0"}
                />
              </TouchableOpacity>
              <TouchableOpacity style={styles.shareBtn} onPress={handleShare} activeOpacity={0.6}>
                <MaterialIcons name="share" size={20} color="#2B6CB0" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Açıklama Alanı (Haber hariç her öğe için) */}
          {categoryId !== 'haberler' && 'description' in item && (
            <View style={styles.descriptionSection}>
              <Text style={styles.sectionTitle}>Açıklama</Text>
              <Text style={styles.descriptionText}>{item.description}</Text>
            </View>
          )}

          {/* Kategoriye Özel Detay Alanları */}
          {categoryId === 'nöbetçi eczaneler' && renderPharmacyDetails(item as Pharmacy)}
          {categoryId === 'taksi durakları' && renderTaxiDetails(item as TaxiStand)}
          {categoryId === 'otobüs saatleri' && renderBusDetails(item as BusSchedule)}
          {categoryId === 'gezilecek yerler' && renderPlaceDetails(item as Place)}
          {categoryId === 'etkinlikler' && renderEventDetails(item as Event)}
          {categoryId === 'haberler' && renderNewsDetails(item as News)}
          {categoryId === 'acil numaralar' && renderEmergencyDetails(item as EmergencyNumber)}
          {renderCommunityReviews()}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7FAFC',
  },
  scrollContent: {
    paddingBottom: 32,
  },
  coverImage: {
    width: '100%',
    height: 250,
  },
  placeholderCover: {
    width: '100%',
    height: 200,
    backgroundColor: '#2B6CB0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderCoverText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 20,
    marginTop: 8,
    letterSpacing: 2,
  },
  body: {
    padding: 20,
    marginTop: -20,
    backgroundColor: '#F7FAFC',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  titleSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: '#2D3748',
    flex: 0.85,
    lineHeight: 28,
  },
  shareBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EDF2F7',
    ...Platform.select({
      ios: {
        shadowColor: '#2D3748',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  descriptionSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2D3748',
    marginBottom: 10,
  },
  descriptionText: {
    fontSize: 14,
    color: '#4A5568',
    lineHeight: 22,
  },
  
  // Detay Kartı Stilleri
  detailCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    marginBottom: 20,
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 14,
  },
  detailRow: {
    borderBottomWidth: 1,
    borderBottomColor: '#EDF2F7',
    paddingBottom: 10,
    marginBottom: 10,
  },
  detailTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2D3748',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2D3748',
    marginLeft: 6,
  },
  infoLine: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: 6,
  },
  infoText: {
    fontSize: 13,
    color: '#4A5568',
    marginLeft: 10,
    fontWeight: '600',
    flex: 1,
    lineHeight: 18,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#EDF2F7',
    paddingTop: 16,
  },
  actionBtn: {
    flex: 0.48,
  },

  // Gezilecek Yerler - İpuçları Box Stili
  tipsBox: {
    backgroundColor: '#FFFAF0',
    borderWidth: 1,
    borderColor: '#FEEBC8',
    borderRadius: 14,
    padding: 14,
    marginVertical: 14,
  },
  tipsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  tipsTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#D69E2E',
  },
  tipsText: {
    fontSize: 13,
    color: '#744210',
    lineHeight: 18,
    fontWeight: '500',
  },

  // Etkinlikler Bilgi Kutusu
  infoBox: {
    backgroundColor: '#EDF2F7',
    borderRadius: 12,
    padding: 12,
    marginTop: 14,
  },
  infoBoxText: {
    fontSize: 11,
    color: '#718096',
    lineHeight: 16,
    fontWeight: '500',
  },

  // Haberler Özel Stilleri
  newsMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#EDF2F7',
    paddingBottom: 10,
    marginBottom: 14,
  },
  newsMetaCol: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  newsMetaText: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '600',
  },
  newsContentText: {
    fontSize: 15,
    color: '#2D3748',
    lineHeight: 24,
    fontWeight: '400',
  },
  // Otobüs Saatleri Detay Stilleri
  busDetailContainer: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#EDF2F7',
    paddingTop: 14,
  },
  busScheduleTable: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  busScheduleColumn: {
    flex: 0.48,
  },
  busScheduleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  busScheduleHeaderText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2B6CB0',
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  timeBadge: {
    backgroundColor: '#EBF8FF',
    color: '#2B6CB0',
    fontSize: 11,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 6,
    marginBottom: 6,
    textAlign: 'center',
  },
  weekendBadge: {
    backgroundColor: '#FFFAF0',
    color: '#DD6B20',
  },
  expiredBanner: {
    backgroundColor: '#EDF2F7',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  expiredBannerText: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '700',
    flex: 1,
  },
  announcementAlertCard: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  announcementAlertText: {
    fontSize: 13,
    color: '#DC2626',
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  // --- YENİ İŞLETME PROFİLİ STİLLERİ ---
  bizCoverContainer: {
    width: '100%',
    height: 280,
    position: 'relative',
  },
  bizCoverImage: {
    width: '100%',
    height: '100%',
  },
  bizCoverOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },
  bizHeaderTopRow: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 20,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
  },
  bizRoundHeaderBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  bizSponsoredRibbon: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#D4AF37',
    paddingVertical: 6,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bizSponsoredRibbonText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  bizProfileBody: {
    padding: 16,
    backgroundColor: '#F7FAFC',
  },
  bizTitleSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#2D3748',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 5,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  bizName: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1A202C',
    lineHeight: 26,
    marginBottom: 8,
  },
  bizBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  bizTypeBadge: {
    backgroundColor: '#EBF8FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  bizTypeBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2B6CB0',
  },
  bizRatingBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
  },
  bizRatingText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#D97706',
  },
  bizQuickActionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#2D3748',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 5,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  bizQuickActionBtn: {
    alignItems: 'center',
    flex: 1,
  },
  bizActionIconBg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  bizActionBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#4A5568',
  },
  bizSectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#2D3748',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 5,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  bizSectionTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#2D3748',
    marginBottom: 12,
    letterSpacing: 0.2,
  },
  bizDescriptionText: {
    fontSize: 13,
    color: '#4A5568',
    lineHeight: 19,
    fontWeight: '500',
  },
  bizDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  bizDetailIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F7FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  bizDetailLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#A0AEC0',
    textTransform: 'uppercase',
  },
  bizDetailValue: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#2D3748',
    marginTop: 1,
  },
  bizServicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  bizServicePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    marginHorizontal: 4,
    marginBottom: 8,
  },
  bizServicePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803D',
  },
  reviewsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#2D3748',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 5,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  reviewsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  reviewsTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#2D3748',
  },
  reviewsSubtitle: {
    fontSize: 11,
    color: '#A0AEC0',
    fontWeight: '700',
    marginTop: 2,
  },
  reviewsScore: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFAF0',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  reviewsScoreText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#D97706',
    marginLeft: 4,
  },
  ratingPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  ratingStarButton: {
    marginRight: 6,
  },
  commentInput: {
    minHeight: 86,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#2D3748',
    fontWeight: '600',
    backgroundColor: '#F8FAFC',
    lineHeight: 18,
  },
  reviewSubmitButton: {
    height: 42,
    minHeight: 42,
    marginTop: 10,
    marginBottom: 12,
  },
  reviewList: {
    borderTopWidth: 1,
    borderTopColor: '#EDF2F7',
    paddingTop: 12,
  },
  reviewItem: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F7FAFC',
  },
  reviewAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EDF2F7',
    marginRight: 10,
  },
  reviewBody: {
    flex: 1,
  },
  reviewTopLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reviewUsername: {
    fontSize: 12.5,
    fontWeight: '900',
    color: '#2D3748',
    flex: 1,
  },
  reviewDate: {
    fontSize: 10,
    color: '#A0AEC0',
    fontWeight: '700',
    marginLeft: 8,
  },
  reviewStars: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
    marginBottom: 5,
  },
  reviewComment: {
    fontSize: 12.5,
    color: '#4A5568',
    lineHeight: 18,
    fontWeight: '500',
  },
  noReviewBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  noReviewText: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '700',
    marginTop: 6,
  },
});
export default ItemDetailScreen;
