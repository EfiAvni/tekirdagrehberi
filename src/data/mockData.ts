import {
  Category,
  Business,
  Pharmacy,
  TaxiStand,
  BusSchedule,
  Place,
  Event,
  News,
  EmergencyNumber,
  GuideItem,
  Hospital,
  Collection
} from '../types';

export const categories: Category[] = [
  {
    id: 'işletmeler',
    title: 'İşletmeler',
    icon: 'storefront',
    color: '#3B82F6', // Blue
    description: 'Şehrin en popüler restoranları, kafeleri ve otelleri'
  },
  {
    id: 'nöbetçi eczaneler',
    title: 'Nöbetçi Eczaneler',
    icon: 'medical-services',
    color: '#EF4444', // Red
    description: 'Bugün Tekirdağ genelinde nöbetçi olan eczaneler'
  },
  {
    id: 'taksi durakları',
    title: 'Taksi Durakları',
    icon: 'local-taxi',
    color: '#F59E0B', // Amber
    description: 'Hızlı ve güvenli ulaşım için en yakın taksi durakları'
  },
  {
    id: 'otobüs saatleri',
    title: 'Otobüs Saatleri',
    icon: 'directions-bus',
    color: '#10B981', // Emerald
    description: 'Süleymanpaşa ve ilçeler arası otobüs hareket saatleri'
  },
  {
    id: 'gezilecek yerler',
    title: 'Gezilecek Yerler',
    icon: 'explore',
    color: '#8B5CF6', // Purple
    description: 'Tekirdağ\'ın tarihi, kültürel ve doğal güzellikleri'
  },
  {
    id: 'etkinlikler',
    title: 'Etkinlikler',
    icon: 'event',
    color: '#EC4899', // Pink
    description: 'Konserler, festivaller, tiyatrolar ve yerel etkinlikler'
  },
  {
    id: 'haberler',
    title: 'Haberler',
    icon: 'newspaper',
    color: '#6B7280', // Gray
    description: 'Tekirdağ ve ilçelerinden en güncel yerel haberler'
  },
  {
    id: 'acil numaralar',
    title: 'Acil Numaralar',
    icon: 'phone-in-talk',
    color: '#14B8A6', // Teal
    description: 'İhtiyaç anında hızlıca arayabileceğiniz acil telefonlar'
  }
];

export const businesses: Business[] = [
  {
    id: 'b1',
    name: 'Meşhur Tekirdağ Köftecisi Abdi Özcan',
    category: 'işletmeler',
    type: 'Restoran',
    district: 'Süleymanpaşa',
    rating: 4.8,
    address: 'Ortacami Mh, Kolordu Cd. No:10, 59100 Süleymanpaşa/Tekirdağ',
    phone: '02822612260',
    workingHours: '09:00 - 22:00',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=500',
    description: '1953\'ten beri değişmeyen lezzet. Hakiki Tekirdağ köftesini meşhur piyazı ve ev yapımı acı sosu eşliğinde tadabileceğiniz en eski ve en popüler restoran.',
    latitude: 40.9781,
    longitude: 27.5118,
    isSponsored: true,
    whatsapp: '902822612260',
    instagram: 'abdiozcankofte',
    website: 'https://www.abdiozcan.com.tr',
    services: ['Geleneksel Menü', 'Açık Bahçe', 'Kredi Kartı', 'Çocuk Oyun Alanı', 'Otopark Var', 'Paket Servis']
  },
  {
    id: 'b2',
    name: 'Belsan Cafe & Restaurant',
    category: 'işletmeler',
    type: 'Kafe',
    district: 'Süleymanpaşa',
    rating: 4.5,
    address: 'Atatürk Parkı İçi, Sahil Yolu No:2, Süleymanpaşa/Tekirdağ',
    phone: '02822601550',
    workingHours: '08:00 - 00:00',
    image: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=500',
    description: 'Marmara Denizi kıyısında, muhteşem sahil manzarası eşliğinde kahvaltı yapabileceğiniz, akşamları ise dünya mutfağından seçkin lezzetler tadabileceğiniz ferah bir mekan.',
    latitude: 40.9715,
    longitude: 27.5091,
    isSponsored: false,
    whatsapp: '902822601550',
    instagram: 'belsancafe',
    website: 'https://www.suleymanpasa.bel.tr',
    services: ['Deniz Manzarası', 'Serpme Kahvaltı', 'Ücretsiz Wi-Fi', 'Kredi Kartı', 'Açık Alan', 'Otopark']
  },
  {
    id: 'b3',
    name: 'Des\'Otel Tekirdağ',
    category: 'işletmeler',
    type: 'Otel',
    district: 'Süleymanpaşa',
    rating: 4.6,
    address: 'Eski Cami Mh, Mimar Sinan Cd. No:19, Süleymanpaşa/Tekirdağ',
    phone: '02822630000',
    workingHours: '24 Saat Açık',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500',
    description: 'Şehir merkezinde yer alan, iş ve tatil seyahatleriniz için modern ve konforlu odaları, zengin açık büfe kahvaltısı ve yüksek hizmet kalitesi sunan 4 yıldızlı premium otel.',
    latitude: 40.9765,
    longitude: 27.5142,
    isSponsored: false,
    whatsapp: '902822630000',
    instagram: 'desoteltekirdag',
    website: 'http://www.desotel.com.tr',
    services: ['Ücretsiz Wi-Fi', 'Açık Büfe Kahvaltı', '7/24 Oda Servisi', 'Toplantı Salonu', 'Vale Hizmeti', 'Klima']
  },
  {
    id: 'b4',
    name: 'Tekira Alışveriş Merkezi',
    category: 'işletmeler',
    type: 'Alışveriş',
    district: 'Süleymanpaşa',
    rating: 4.2,
    address: 'Hükümet Cd. No:314, Süleymanpaşa/Tekirdağ',
    phone: '02822601000',
    workingHours: '10:00 - 22:00',
    image: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=500',
    description: 'Tekirdağ\'ın en büyük alışveriş merkezi. Seçkin markaların mağazaları, sinema salonları, eğlence alanları ve zengin yeme-içme katı ile şehrin buluşma noktası.',
    latitude: 40.9825,
    longitude: 27.5175,
    isSponsored: false,
    instagram: 'tekiraavm',
    website: 'http://www.tekira.com.tr',
    services: ['Kapalı Otopark', 'Sinema Salonu', 'Bebek Bakım Odası', 'Engelli Ulaşımı', 'Klima', 'Yemek Katı']
  },
  {
    id: 'b5',
    name: 'Yelken Kulübü Restaurant',
    category: 'işletmeler',
    type: 'Restoran',
    district: 'Süleymanpaşa',
    rating: 4.7,
    address: '100. Yıl Mh, Sahil Yolu No:8, Süleymanpaşa/Tekirdağ',
    phone: '02822625060',
    workingHours: '12:00 - 23:30',
    image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=500',
    description: 'Deniz ürünleri konusunda uzmanlaşmış, taze Ege ve Marmara balıklarını şık bir atmosferde sunan, Tekirdağ Yelken Kulübü bünyesinde yer alan prestijli restoran.',
    latitude: 40.9634,
    longitude: 27.4985,
    isSponsored: true,
    whatsapp: '902822625060',
    instagram: 'tekirdagyelkenkulubu',
    website: 'http://www.tekirdagyelken.org.tr',
    services: ['Deniz Sıfır Konum', 'Taze Balık Menüsü', 'Geniş Alkollü Menü', 'Kredi Kartı', 'Özel Otopark', 'Rezervasyon Şart']
  }
];

export const pharmacies: Pharmacy[] = [
  {
    id: 'p1',
    name: 'Derman Eczanesi',
    category: 'nöbetçi eczaneler',
    district: 'Süleymanpaşa',
    address: 'Hürriyet Mh, Şehit Şerife Bacı Cd. No:14 (Devlet Hastanesi Karşısı)',
    phone: '02822634455',
    workingHours: '08:30 - Yarın 08:30',
    latitude: 40.9688,
    longitude: 27.5255
  },
  {
    id: 'p2',
    name: 'Şifa Eczanesi',
    category: 'nöbetçi eczaneler',
    district: 'Çorlu',
    address: 'Alipaşa Mh, Çetin Emeç Blv. No:45/A (Özel Reyap Hastanesi Yanı)',
    phone: '02826543322',
    workingHours: '08:30 - Yarın 08:30',
    latitude: 41.1565,
    longitude: 27.8105
  },
  {
    id: 'p3',
    name: 'Hayat Eczanesi',
    category: 'nöbetçi eczaneler',
    district: 'Çerkezköy',
    address: 'Gazi Mustafa Kemal Paşa Mh, Atatürk Cd. No:88 (Belediye Binası Yakını)',
    phone: '02827261122',
    workingHours: '08:30 - Yarın 08:30',
    latitude: 41.2872,
    longitude: 28.0012
  },
  {
    id: 'p4',
    name: 'Akdeniz Eczanesi',
    category: 'nöbetçi eczaneler',
    district: 'Şarköy',
    address: 'İstiklal Mh, Sarıcapaşa Cd. No:12 (Ptt Yanı)',
    phone: '02825181020',
    workingHours: '08:30 - Yarın 08:30',
    latitude: 40.6152,
    longitude: 27.1145
  },
  {
    id: 'p5',
    name: 'Kumsal Eczanesi',
    category: 'nöbetçi eczaneler',
    district: 'Süleymanpaşa',
    address: '100. Yıl Mh, Sanayi Cd. No:8 (Namık Kemal Üniversitesi Araştırma Hastanesi Yolu)',
    phone: '02822649988',
    workingHours: '08:30 - Yarın 08:30',
    latitude: 40.9621,
    longitude: 27.5022
  }
];

export const taxiStands: TaxiStand[] = [
  {
    id: 't1',
    name: 'Sahil Taksi Durağı',
    category: 'taksi durakları',
    district: 'Süleymanpaşa',
    address: 'Yavuz Mh, Sahil Yolu (Atatürk Anıtı Karşısı), Süleymanpaşa/Tekirdağ',
    phone: '02822613535',
    latitude: 40.9722,
    longitude: 27.5098
  },
  {
    id: 't2',
    name: 'Otogar Taksi Durağı',
    category: 'taksi durakları',
    district: 'Süleymanpaşa',
    address: 'Tekirdağ Şehirlerarası Otobüs Terminali İçi, Süleymanpaşa/Tekirdağ',
    phone: '02822624455',
    latitude: 40.9855,
    longitude: 27.5312
  },
  {
    id: 't3',
    name: 'Tekira Avm Taksi Durağı',
    category: 'taksi durakları',
    district: 'Süleymanpaşa',
    address: 'Tekira AVM Ana Giriş Kapısı Yanı, Süleymanpaşa/Tekirdağ',
    phone: '02822602233',
    latitude: 40.9827,
    longitude: 27.5178
  },
  {
    id: 't4',
    name: 'Çorlu Meydan Taksi Durağı',
    category: 'taksi durakları',
    district: 'Çorlu',
    address: 'Omurtak Cd, Atatürk Meydanı, Çorlu/Tekirdağ',
    phone: '02826511010',
    latitude: 41.1592,
    longitude: 27.8015
  }
];

export const busSchedules: BusSchedule[] = [
  {
    id: 'u1',
    name: '1 No\'lu Hat',
    category: 'otobüs saatleri',
    route: 'Atatürk Ormanı - Tıp Fakültesi - Sahil - Otogar',
    weekdays: ['07:00', '07:20', '07:40', '08:00', '08:15', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:20', '15:40', '16:00', '16:20', '16:40', '17:00', '17:20', '17:40', '18:00', '18:30', '19:00', '20:00', '21:00', '22:00', '23:00'],
    weekends: ['07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '20:00', '21:00', '22:00', '23:00']
  },
  {
    id: 'u2',
    name: '13 No\'lu Hat',
    category: 'otobüs saatleri',
    route: 'Hürriyet Mahallesi - Altınova - Değirmenaltı - NKÜ Kampüs',
    weekdays: ['07:10', '07:30', '07:50', '08:10', '08:30', '08:50', '09:10', '09:40', '10:10', '10:40', '11:10', '11:40', '12:10', '12:40', '13:10', '13:40', '14:10', '14:40', '15:10', '15:30', '15:50', '16:10', '16:30', '16:50', '17:10', '17:30', '17:50', '18:15', '18:45', '19:15', '19:45', '20:30', '21:30', '22:30'],
    weekends: ['07:45', '08:15', '08:45', '09:15', '09:45', '10:15', '10:45', '11:15', '11:45', '12:15', '12:45', '13:15', '13:45', '14:15', '14:45', '15:15', '15:45', '16:15', '16:45', '17:15', '17:45', '18:15', '18:45', '19:15', '20:00', '21:00', '22:00']
  },
  {
    id: 'u3',
    name: 'Süleymanpaşa - Çorlu Hat 500',
    category: 'otobüs saatleri',
    route: 'Tekirdağ Otogar - Seymen - Çorlu Otogar',
    weekdays: ['06:30', '07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '21:00', '22:00'],
    weekends: ['07:00', '07:45', '08:30', '09:15', '10:00', '10:45', '11:30', '12:15', '13:00', '13:45', '14:30', '15:15', '16:00', '16:45', '17:30', '18:15', '19:00', '19:45', '20:30', '21:30']
  }
];

export const places: Place[] = [
  {
    id: 'g1',
    name: 'Uçmakdere Yamaç Paraşütü Alanı',
    category: 'gezilecek yerler',
    district: 'Şarköy',
    rating: 4.9,
    description: 'Ganos Dağları eteklerinde, yeşil ile mavinin birleştiği doğa harikası Uçmakdere. Türkiye\'nin en popüler yamaç paraşütü noktalarından biridir. Marmara Denizi\'nin muhteşem manzarasını gökyüzünden izleme şansı sunar.',
    address: 'Uçmakdere Köyü, Şarköy/Tekirdağ',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500',
    latitude: 40.7985,
    longitude: 27.3639,
    tips: 'Yamaç paraşütü yapmak istiyorsanız rüzgarlı havaları önceden kontrol edin ve uçuş için lisanslı acentelerden rezervasyon yaptırın. Uçuş sonrasında köy kahvesinde yerel ıhlamur ve gözleme yemeyi unutmayın!'
  },
  {
    id: 'g2',
    name: 'Namık Kemal Evi Müzesi',
    category: 'gezilecek yerler',
    district: 'Süleymanpaşa',
    rating: 4.7,
    description: 'Vatan şairimiz Namık Kemal\'in 1840 yılında Tekirdağ\'da doğduğu evin anısına, 19. yüzyıl Tekirdağ Osmanlı konak mimarisine uygun olarak inşa edilmiştir. Müzede şairin eserleri, belgeleri ve o döneme ait etnografik eşyalar sergilenmektedir.',
    address: 'Eski Cami Mh, Namık Kemal Cd. No:11, Süleymanpaşa/Tekirdağ',
    image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=500',
    latitude: 40.9772,
    longitude: 27.5158,
    tips: 'Müze pazar günleri hariç her gün 08:00 - 17:00 saatleri arasında ziyarete açıktır. Giriş ücretsizdir. Müze görevlisinden şairin hayatına dair kısa bir sunum isteyebilirsiniz.'
  },
  {
    id: 'g3',
    name: 'Rakoczi Müzesi',
    category: 'gezilecek yerler',
    district: 'Süleymanpaşa',
    rating: 4.8,
    description: 'Macar bağımsızlık hareketinin lideri II. Frenc Rakoczi\'nin Osmanlı\'ya sığınarak 1720-1735 yılları arasında ömrünün son yıllarını geçirdiği ve vefat ettiği konak. Macar hükümeti tarafından satın alınıp müzeye çevrilmiştir. Macar tarihi açısından çok büyük öneme sahiptir.',
    address: 'Eski Cami Mh, Barbaros Cd. No:24, Süleymanpaşa/Tekirdağ',
    image: 'https://images.unsplash.com/photo-1546482907-f1a62d5f91e4?w=500',
    latitude: 40.9741,
    longitude: 27.5135,
    tips: 'Macaristan\'dan çok sayıda turist çeken bu müzede, döneme ait sancaklar, silahlar, kişisel eşyalar ve el yazmaları sergilenmektedir. Müze pazartesi günleri kapalıdır.'
  },
  {
    id: 'g4',
    name: 'Şarköy Sahili ve Plajları',
    category: 'gezilecek yerler',
    district: 'Şarköy',
    rating: 4.6,
    description: 'Türkiye\'nin en uzun sahillerinden birine sahip olan Şarköy, Mavi Bayraklı temiz denizi ile bilinir. Yaz aylarında İstanbul\'a yakınlığı nedeniyle büyük ilgi gören turistik ilçe, şarap bağları, zeytinlikleri ve sakin yaşam tarzıyla ünlüdür.',
    address: 'Sahil Cd, Şarköy/Tekirdağ',
    image: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=500',
    latitude: 40.6128,
    longitude: 27.1122,
    tips: 'Yazın rüzgar sörfü yapmak için harika rüzgar alır. Akşamüstü kordonda yürüyüş yapıp dondurma yemek klasiktir. Bağ bozumu zamanı olan Eylül ayında giderseniz bağları gezebilirsiniz.'
  },
  {
    id: 'g5',
    name: 'Kumbağ Sahili & Doğa Parkı',
    category: 'gezilecek yerler',
    district: 'Süleymanpaşa',
    rating: 4.5,
    description: 'Süleymanpaşa ilçesine bağlı Kumbağ, ince kumlu uzun sahili ve arkasındaki çam ormanlarıyla doğayla iç içe kamp ve piknik alanları sunar. İstanbul\'a en yakın tatil beldelerindendir.',
    address: 'Kumbağ Mh, Süleymanpaşa/Tekirdağ',
    image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=500',
    latitude: 40.8654,
    longitude: 27.4521,
    tips: 'Çamlık alanlarda çadır kurabilir veya sahil boyunca dizilmiş balık lokantalarında taze deniz ürünleri yiyebilirsiniz. Hafta sonları erken saatlerde gitmek yer bulmak için önemlidir.'
  },
  {
    id: 'g6',
    name: 'Tarihi Hora Feneri',
    category: 'gezilecek yerler',
    district: 'Şarköy',
    rating: 4.8,
    description: '1861 yılında Fransızlar tarafından inşa edilen tarihi fener, Marmara Denizi\'nin en dar geçiş noktalarından birinde gemilere yol gösterir. Tamamen demir malzemeden yapılmış olup mimari açıdan eşsizdir.',
    address: 'Hoşköy Mh, Şarköy/Tekirdağ',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500',
    latitude: 40.7121,
    longitude: 27.3082,
    tips: 'Gün batımı saatlerinde Hora Feneri etrafındaki bağ yollarından denizi izlemek son derece romantiktir. Fotoğraf makinenizi yanınıza almayı unutmayın.'
  },
  {
    id: 'g7',
    name: 'Meşhur Tekirdağ Köfte Meydanı',
    category: 'gezilecek yerler',
    district: 'Süleymanpaşa',
    rating: 4.9,
    description: 'Tekirdağ sahil kesiminde yer alan ve meşhur köfte restoranlarının toplandığı tarihi lezzet meydanı. Çevre illerden sadece köfte yemek için gelen lezzet tutkunlarının uğrak noktasıdır.',
    address: 'Yalı Cd, Süleymanpaşa/Tekirdağ',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=500',
    latitude: 40.9785,
    longitude: 27.5122,
    tips: 'Köfte ile birlikte servis edilen özel Tekirdağ acı biber sosunu mutlaka deneyin. Üzerine meşhur Hayrabolu tatlısı (peynir tatlısi) yemeden dönmeyin!'
  },
  {
    id: 'g8',
    name: 'Süleymanpaşa Sahil Dolgu Alanı Yürüyüş Yolu',
    category: 'gezilecek yerler',
    district: 'Süleymanpaşa',
    rating: 4.7,
    description: 'Avrupa\'nın en büyük dolgu alanlarından biri olan Süleymanpaşa sahili; yürüyüş yolları, bisiklet parkurları, çocuk oyun alanları ve yeşil parkları ile ailece vakit geçirmek için mükemmeldir.',
    address: 'Sahil Dolgu Alanı, Süleymanpaşa/Tekirdağ',
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=500',
    latitude: 40.9712,
    longitude: 27.5085,
    tips: 'Akşamüstü belediye çay bahçelerinde denize karşı çay içmek yerel halkın en sevdiği aktivitelerdendir. Bisiklet kiralama noktalarından bisiklet alarak tüm sahili turlayabilirsiniz.'
  }
];

export const events: Event[] = [
  {
    id: 'e1',
    name: '59. Uluslararası Tekirdağ Kiraz Festivali',
    category: 'etkinlikler',
    type: 'Festival',
    district: 'Süleymanpaşa',
    date: '12-15 Haziran 2026',
    isoDate: '2026-06-12',
    time: 'Gün Boyu',
    location: 'Süleymanpaşa Sahil Festival Alanı',
    description: 'Tekirdağ\'ın en köklü ve ünlü festivali. 4 gün boyunca devasa konserler, kortej yürüyüşü, en iyi kiraz yetiştiricisi yarışması ve yerel lezzet stantları kurulmaktadır.',
    image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=500',
    admission: 'Ücretsiz',
    latitude: 40.9781,
    longitude: 27.5115
  },
  {
    id: 'e2',
    name: 'Yaz Konserleri: Haluk Levent',
    category: 'etkinlikler',
    type: 'Konser',
    district: 'Süleymanpaşa',
    date: '28 Temmuz 2026',
    isoDate: '2026-07-28',
    time: '21:00',
    location: 'Tekirdağ Amfi Tiyatro (Sahil)',
    description: 'Ünlü rock sanatçısı Haluk Levent, en sevilen şarkıları ve bitmek bilmeyen sahne enerjisi ile Tekirdağlı dinleyicileriyle buluşuyor.',
    image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500',
    admission: 'Ücretsiz',
    latitude: 40.9715,
    longitude: 27.5085
  },
  {
    id: 'e3',
    name: 'Tiyatro Gösterisi: "Zengin Mutfağı" (Şener Şen)',
    category: 'etkinlikler',
    type: 'Tiyatro',
    district: 'Süleymanpaşa',
    date: '18 Eylül 2026',
    isoDate: '2026-09-18',
    time: '20:00',
    location: 'Yahya Kemal Beyatlı Kültür Merkezi',
    description: 'Türk sinema ve tiyatrosunun efsane ismi Şener Şen\'in başrolünde yer aldığı ünlü oyun Tekirdağ\'da sahneleniyor. Kaçırılmayacak bir kültür deneyimi!',
    image: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=500',
    admission: 'Biletli (Biletix)',
    latitude: 40.9765,
    longitude: 27.5142
  },
  {
    id: 'e4',
    name: 'Tekirdağ Bisiklet Şenliği',
    category: 'etkinlikler',
    type: 'Spor',
    district: 'Süleymanpaşa',
    date: '30 Mayıs 2026',
    isoDate: '2026-05-30',
    time: '10:00',
    location: 'Süleymanpaşa Sahil Dolgu Alanı',
    description: 'Şehrin en aktif spor organizasyonlarından biri. Bisikletinle gel, sahil boyunca pedal çevirip sağlıklı yaşama destek ol. Katılım ücretsizdir.',
    image: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=500',
    admission: 'Ücretsiz (Kayıtlı)',
    latitude: 40.9781,
    longitude: 27.5115
  },
  {
    id: 'e5',
    name: 'Uçmakdere Yamaç Paraşütü Kupası',
    category: 'etkinlikler',
    type: 'Gezi',
    district: 'Şarköy',
    date: '31 Mayıs 2026',
    isoDate: '2026-05-31',
    time: '09:00',
    location: 'Uçmakdere Paraşüt İniş Alanı',
    description: 'Göz alıcı Uçmakdere yamaçlarında düzenlenecek olan uçuş kupası. Profesyonel uçuşlar, gökyüzü şovları ve nefes kesen manzaralar eşliğinde harika bir hafta sonu gezisi.',
    image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=500',
    admission: 'Seyir Ücretsiz',
    latitude: 40.7985,
    longitude: 27.3712
  },
  {
    id: 'e6',
    name: 'Açık Hava Sineması ve Çocuk Aktivitesi',
    category: 'etkinlikler',
    type: 'Aile',
    district: 'Çorlu',
    date: '30 Mayıs 2026',
    isoDate: '2026-05-30',
    time: '19:00',
    location: 'Çorlu Masal Parkı',
    description: 'Tüm aile için mükemmel bir akşam programı! Çocuklar için yüz boyama ve animasyon gösterilerinin ardından açık havada harika bir animasyon filmi gösterimi yapılacaktır.',
    image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500',
    admission: 'Ücretsiz',
    latitude: 41.1565,
    longitude: 27.7982
  },
  {
    id: 'e7',
    name: 'Tekirdağ Gençlik Festivali 2026',
    category: 'etkinlikler',
    type: 'Festival',
    district: 'Çorlu',
    date: '10 Mayıs 2026',
    isoDate: '2026-05-10',
    time: '16:00',
    location: 'Çorlu Belediyesi Parkı',
    description: 'Gençlik haftasına özel müzik grupları, DJ performansları ve eğlenceli spor yarışmalarıyla dolu bir günlük açık hava gençlik şenliği.',
    image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=500',
    admission: 'Ücretsiz',
    latitude: 41.1592,
    longitude: 27.8015
  },
  {
    id: 'e8',
    name: 'Kültür Merkezi Tiyatro: "Cimri"',
    category: 'etkinlikler',
    type: 'Tiyatro',
    district: 'Süleymanpaşa',
    date: '20 Mayıs 2026',
    isoDate: '2026-05-20',
    time: '20:00',
    location: 'Yahya Kemal Beyatlı Kültür Merkezi',
    description: 'Semaver Kumpanya\'nın ünlü Moliere klasiği "Cimri" yorumu Tekirdağ sanatseverleriyle buluşuyor. Harika bir komedi klasiği.',
    image: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=500',
    admission: 'Biletli',
    latitude: 40.9765,
    longitude: 27.5142
  }
];

export const news: News[] = [
  {
    id: 'n1',
    title: 'Süleymanpaşa Sahil Konserleri Dolayısıyla Trafik Düzenlemesi Yapıldı',
    category: 'haberler',
    type: 'Ulaşım',
    date: '29 Mayıs 2026',
    isoDate: '2026-05-29',
    summary: 'Sahil dolgu alanda düzenlenecek yaz konserleri süresince bazı cadde ve sokaklar trafiğe kapatılarak alternatif güzergahlar belirlendi.',
    content: 'Tekirdağ İl Emniyet Müdürlüğü Ulaşım Koordinasyon Merkezi (UKOME) tarafından yapılan duyuruya göre, Süleymanpaşa sahil dolgu alanında bu hafta sonu gerçekleştirilecek konser etkinlikleri nedeniyle sahil yolu geçici süreyle araç trafiğine kapatılacaktır. Cuma günü saat 18:00\'den Pazar günü gece 24:00\'e kadar geçerli olacak düzenleme kapsamında, sürücülerin alternatif güzergah olarak Hükümet Caddesi ve Atatürk Bulvarı üst geçitlerini kullanmaları gerekmektedir. Toplu taşıma araçları için geçici duraklar oluşturulmuştur.',
    image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=500',
    source: 'Tekirdağ Ulaşım Koordinasyon (UKOME)',
    isAnnouncement: true
  },
  {
    id: 'n2',
    title: '58. Uluslararası Tekirdağ Kiraz Festivali Hazırlıkları Son Aşamada',
    category: 'haberler',
    type: 'Belediye',
    date: '28 Mayıs 2026',
    isoDate: '2026-05-28',
    summary: 'Bu yıl haziran ayının ilk haftasında düzenlenecek olan dev festival için kortej yürüyüşü, stant alanları ve konser sahneleri hazırlanıyor.',
    content: 'Süleymanpaşa Belediyesi ev sahipliğinde bu yıl 58. kez düzenlenecek olan Uluslararası Tekirdağ Kiraz Festivali için tüm şehir genelinde heyecan dorukta. Belediye Başkanı tarafından yapılan açıklamada, sahil dolgu alanında kurulacak devasa kültür-sanat stantlarının, yöresel ürün pazarlarının ve konser sahnelerinin kurulum işlemlerinde sona gelindiği bildirildi. Festival süresince Türkiye genelinden ve yurt dışından binlerce turistin ağırlanması planlanıyor. Kortej yürüyüşü ile başlayacak festivalde en iyi kiraz üreticisi yarışması ve çeşitli halk oyunları gösterileri yer alacak.',
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=500',
    source: 'Süleymanpaşa Belediyesi',
    isAnnouncement: false
  },
  {
    id: 'n3',
    title: 'TESKİ Planlı İçme Suyu Kesintisi Duyurusu (Süleymanpaşa ve Çorlu)',
    category: 'haberler',
    type: 'Duyuru',
    date: '27 Mayıs 2026',
    isoDate: '2026-05-27',
    summary: 'Ana isale hattındaki bakım çalışmaları sebebiyle bazı mahallelerde 12 saat süreli su kesintisi yaşanacaktır.',
    content: 'Tekirdağ Su ve Kanalizasyon İdaresi (TESKİ) Genel Müdürlüğü, Süleymanpaşa ve Çorlu ilçelerinde yapılacak olan ana içme suyu şebekesi iyileştirme çalışmaları kapsamında planlı kesinti yapılacağını duyurdu. 30 Mayıs Cumartesi günü sabah saat 08:00 ile akşam 20:00 saatleri arasında gerçekleştirilecek kesintiden Süleymanpaşa\'da Hürriyet, Çınarlı ve Altınova mahalleleri; Çorlu\'da ise Alipaşa ve Kemalettin mahalleleri etkilenecektir. Vatandaşlarımızın kesinti öncesinde gerekli tedbirleri almaları önemle duyurulur.',
    image: 'https://images.unsplash.com/photo-1542013936693-8848e574047a?w=500',
    source: 'TESKİ Genel Müdürlüğü',
    isAnnouncement: true
  },
  {
    id: 'n4',
    title: 'Mimar Sinan Eseri Tarihi Rüstem Paşa Camii Restorasyonunda Sona Gelindi',
    category: 'haberler',
    type: 'Turizm',
    date: '25 Mayıs 2026',
    isoDate: '2026-05-25',
    summary: 'Şehrin en önemli tarihi sembollerinden olan 470 yıllık caminin restorasyon çalışmaları tamamlanarak yeniden ibadete ve ziyarete açılıyor.',
    content: 'Kültür ve Turizm Bakanlığı Vakıflar Genel Müdürlüğü tarafından yürütülen tarihi Rüstem Paşa Camii restorasyon projesi tamamlandı. Sadrazam Rüstem Paşa adına 1554 yılında Mimar Sinan tarafından inşa edilen külliyenin minare, kubbe ve iç mekan süslemeleri aslına uygun olarak titizlikle yenilendi. Çevre düzenlemesi ve dış cephe temizliğinin ardından cami önümüzdeki Cuma günü düzenlenecek resmi törenle hem ibadete hem de kültür turizmi kapsamında yerli ve yabancı ziyaretçilere kapılarını açacaktır.',
    image: 'https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?w=500',
    source: 'Tekirdağ İl Kültür ve Turizm Müdürlüğü',
    isAnnouncement: false
  },
  {
    id: 'n5',
    title: 'Uçmakdere Yamaç Paraşütü Sezonu Adrenalin Severlerle Açıldı',
    category: 'haberler',
    type: 'Turizm',
    date: '24 Mayıs 2026',
    isoDate: '2026-05-24',
    summary: 'Şarköy ilçesinde yer alan doğa harikası Uçmakdere, havaların ısınmasıyla birlikte gökyüzü tutkunlarının akınına uğradı.',
    content: 'Mavi ile yeşilin buluştuğu Şarköy Uçmakdere yamaç paraşütü pistleri yeni sezona hızlı bir giriş yaptı. İstanbul başta olmak üzere çevre illerden gelen yüzlerce adrenalin tutkunu, deneyimli eğitmenler eşliğinde ikili (tandem) atlayışlar gerçekleştirerek Ganos Dağları ile Marmara Denizi\'nin muhteşem manzarasını gökyüzünden izleme şansı buldu. Bölgedeki yamaç paraşütü kulüp temsilcileri, rüzgar koşullarının bu yıl uçuşlar için oldukça elverişli olduğunu ve sezon boyunca ziyaretçi rekoru kırmayı beklediklerini belirttiler.',
    image: 'https://images.unsplash.com/photo-1517400508447-f8dd518b86db?w=500',
    source: 'Şarköy Kaymakamlığı',
    isAnnouncement: false
  },
  {
    id: 'n6',
    title: 'Tekirdağ Şehir İçi Ulaşımında Çevre Dostu Hibrit Otobüsler Seferlere Başladı',
    category: 'haberler',
    type: 'Ulaşım',
    date: '22 Mayıs 2026',
    isoDate: '2026-05-22',
    summary: 'Daha düşük emisyon değerine sahip yeni akıllı ve klimalı otobüsler yoğun hatlarda vatandaşlara hizmet vermeye başladı.',
    content: 'Tekirdağ Büyükşehir Belediyesi Ulaşım Dairesi Başkanlığı, karbon salınımını azaltmak ve yolcu konforunu en üst seviyeye çıkarmak amacıyla satın aldığı 10 adet hibrit teknolojili çevre dostu otobüsü Süleymanpaşa şehir içi toplu taşıma filosuna dahil etti. Alçak tabanlı, engelli binişine uygun ve akıllı telefon şarj ünitelerine sahip yeni otobüsler, ilk etapta yolcu yoğunluğunun en fazla olduğu 1 Numaralı Altınova-Kampüs ve 2 Numaralı Hürriyet-Değirmenaltı hatlarında sefere başlamıştır.',
    image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=500',
    source: 'Tekirdağ Büyükşehir Belediyesi Ulaşım Dairesi',
    isAnnouncement: false
  },
  {
    id: 'n7',
    title: 'TREDAŞ Şebeke Bakım Çalışmaları Planlı Elektrik Kesintisi Duyurusu',
    category: 'haberler',
    type: 'Yaşam',
    date: '20 Mayıs 2026',
    isoDate: '2026-05-20',
    summary: 'Tekirdağ genelinde elektrik şebeke hatlarında bakım ve yenileme çalışmaları sebebiyle bazı ilçelerde elektrik kesintisi uygulanacaktır.',
    content: 'Trakya Elektrik Dağıtım A.Ş. (TREDAŞ), tüketicilere daha kesintisiz ve kaliteli enerji arzı sunabilmek amacıyla planlanan şebeke yenileme çalışmaları kapsamında planlı elektrik kesintileri uygulanacağını duyurdu. 24 Mayıs Pazar günü saat 09:00 ile 15:00 saatleri arasında gerçekleştirilecek kesintiden, Şarköy İstiklal Mahallesi, Çorlu Muhittin Mahallesi ve Süleymanpaşa Kumbağ bölgesinin bir kısmı etkilenecektir. Kesinti esnasında elektrikle çalışan cihazların prizden çekilmesi önemle rica olunur.',
    image: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=500',
    source: 'TREDAŞ Genel Müdürlüğü',
    isAnnouncement: true
  },
  {
    id: 'n8',
    title: 'Tekirdağ Sahillerindeki Mavi Bayraklı Plajlarda Sezon Hazırlıkları Tamamlandı',
    category: 'haberler',
    type: 'Turizm',
    date: '18 Mayıs 2026',
    isoDate: '2026-05-18',
    summary: 'Marmara Denizi kıyısındaki 5 ayrı mavi bayraklı plajda cankurtaran ekipleri yerleştirildi ve çevre temizlikleri yapıldı.',
    content: 'Yaz sezonunun yaklaşmasıyla birlikte Tekirdağ genelindeki plajlarda hazırlıklar hız kazandı. Türkiye Çevre Eğitim Vakfı (TÜRÇEV) tarafından temizliği, güvenliği ve kalitesi tescillenmiş olan Süleymanpaşa Altınova, Şarköy Halk Plajı ve Mürefte sahilleri dahil olmak üzere toplam 5 adet mavi bayraklı plajda hazırlıklar tamamlandı. Belediye ekipleri plajlardaki kum eleme ve temizlik çalışmalarını tamamlayarak cankurtaran gözetleme kulelerini yerleştirdi ve şezlong alanlarını sosyal mesafeye uygun olarak düzenledi.',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500',
    source: 'Tekirdağ Çevre ve Şehircilik Dairesi',
    isAnnouncement: false
  }
];

export const emergencyNumbers: EmergencyNumber[] = [
  {
    id: 'e_112',
    name: 'Acil Çağrı Merkezi (Ambulans / Polis / İtfaiye / Jandarma)',
    category: 'acil numaralar',
    number: '112',
    icon: 'call'
  },
  {
    id: 'e_153',
    name: 'Zabıta & Belediye Çözüm Merkezi',
    category: 'acil numaralar',
    number: '153',
    icon: 'location-city'
  },
  {
    id: 'e_186',
    name: 'Elektrik Arıza (TREDAŞ)',
    category: 'acil numaralar',
    number: '186',
    icon: 'flash-on'
  },
  {
    id: 'e_185',
    name: 'Su Arıza (TESKİ)',
    category: 'acil numaralar',
    number: '185',
    icon: 'water-drop'
  },
  {
    id: 'e_187',
    name: 'Doğalgaz Kaçak / Arıza (GAZDAŞ)',
    category: 'acil numaralar',
    number: '187',
    icon: 'local-fire-department'
  },
  {
    id: 'e_177',
    name: 'Orman Yangın İhbar',
    category: 'acil numaralar',
    number: '177',
    icon: 'forest'
  },
  {
    id: 'e_191',
    name: 'Uyuşturucu İhbar Hattı',
    category: 'acil numaralar',
    number: '191',
    icon: 'warning'
  }
];

export const getItemsByCategory = (categoryId: string): GuideItem[] => {
  switch (categoryId) {
    case 'işletmeler':
      return businesses;
    case 'nöbetçi eczaneler':
      return pharmacies;
    case 'taksi durakları':
      return taxiStands;
    case 'otobüs saatleri':
      return busSchedules;
    case 'gezilecek yerler':
      return places;
    case 'etkinlikler':
      return events;
    case 'haberler':
      return news;
    case 'acil numaralar':
      return emergencyNumbers;
    default:
      return [];
  }
};

export const hospitals: Hospital[] = [
  {
    id: 'h_1',
    name: 'Tekirdağ Dr. İsmail Fehmi Cumalıoğlu Şehir Hastanesi',
    district: 'Süleymanpaşa',
    address: 'Zafer Mh, Yeni Şehir Cd. No:16, Süleymanpaşa/Tekirdağ',
    phone: '0282 204 00 00',
    latitude: 40.9632,
    longitude: 27.5345
  },
  {
    id: 'h_2',
    name: 'Namık Kemal Üniversitesi Araştırma Hastanesi',
    district: 'Süleymanpaşa',
    address: '100. Yıl Mh, Sanayi Cd. No:8, Süleymanpaşa/Tekirdağ',
    phone: '0282 250 50 00',
    latitude: 40.9934,
    longitude: 27.5812
  },
  {
    id: 'h_3',
    name: 'Çorlu Devlet Hastanesi',
    district: 'Çorlu',
    address: 'Zafer Mh, Bülent Ecevit Blv. No:120, Çorlu/Tekirdağ',
    phone: '0282 673 40 40',
    latitude: 41.1421,
    longitude: 27.8105
  },
  {
    id: 'h_4',
    name: 'Çerkezköy Devlet Hastanesi',
    district: 'Çerkezköy',
    address: 'Fatih Mh, Ambardere Yolu No:1, Çerkezköy/Tekirdağ',
    phone: '0282 726 50 15',
    latitude: 41.2891,
    longitude: 27.9942
  },
  {
    id: 'h_5',
    name: 'Şarköy Devlet Hastanesi',
    district: 'Şarköy',
    address: 'İstiklal Mh, Sarıcapaşa Cd. No:45, Şarköy/Tekirdağ',
    phone: '0282 518 11 11',
    latitude: 40.6124,
    longitude: 27.1082
  }
];

export const collections: Collection[] = [
  {
    id: 'hafta_sonu',
    title: 'Hafta Sonu Rotaları',
    icon: 'directions',
    description: 'Hafta sonunu keyifle geçirebileceğiniz eşsiz Tekirdağ rotaları.',
    color: '#3182CE',
    itemIds: ['g1', 'g4', 'g5', 'g6']
  },
  {
    id: 'deniz_manzarali',
    title: 'Deniz Manzaralı Yerler',
    icon: 'sailing',
    description: 'Mavi Marmara\'nın eşsiz manzarasına karşı huzur bulacağınız noktalar.',
    color: '#00A3C4',
    itemIds: ['g1', 'g4', 'g5', 'g8', 'b5']
  },
  {
    id: 'kahvalti',
    title: 'Kahvaltı Mekanları',
    icon: 'restaurant',
    description: 'Güne mükemmel bir yerel kahvaltıyla başlamak için en iyi mekanlar.',
    color: '#DD6B20',
    itemIds: ['b2']
  },
  {
    id: 'aile',
    title: 'Aileyle Gidilecek Yerler',
    icon: 'people',
    description: 'Çocuklarınızla ve sevdiklerinizle güvenle vakit geçirebileceğiniz alanlar.',
    color: '#38A169',
    itemIds: ['g2', 'g3', 'g8']
  },
  {
    id: 'fotograf',
    title: 'Fotoğraf Çekim Noktaları',
    icon: 'camera-alt',
    description: 'Kadrajınıza yakışacak en güzel tarihi ve doğal manzaralar.',
    color: '#805AD5',
    itemIds: ['g2', 'g3', 'g6']
  },
  {
    id: 'romantik',
    title: 'Romantik Mekanlar',
    icon: 'favorite',
    description: 'Baş başa vakit geçirmek için gün batımı manzaralı büyüleyici yerler.',
    color: '#E53E3E',
    itemIds: ['g1', 'g6']
  },
  {
    id: 'kamp_doga',
    title: 'Kamp ve Doğa Alanları',
    icon: 'terrain',
    description: 'Doğayla baş başa kalıp kamp kurabileceğiniz sessiz yeşil alanlar.',
    color: '#319795',
    itemIds: ['g1', 'g5']
  },
  {
    id: 'lezzetler',
    title: 'Tekirdağ Lezzetleri',
    icon: 'restaurant-menu',
    description: 'Meşhur Tekirdağ köftesi ve yerel lezzetleri tadabileceğiniz duraklar.',
    color: '#D69E2E',
    itemIds: ['b1', 'g7']
  }
];
