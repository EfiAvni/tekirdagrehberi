import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Keyboard,
  ImageBackground,
  Dimensions,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { ChatMessage, RootStackParamList } from '../types';
import { ApiService } from '../services/api';

const { width } = Dimensions.get('window');
const CHAT_STORAGE_KEY = '@tekirdag_ai_chat';

const SUGGESTED_QUESTIONS = [
  "En yakın nöbetçi eczane nerede?",
  "Çorlu'da kahvaltı yapılacak yerler",
  "Bu hafta sonu ne yapılır?",
  "Tekirdağ köftesi nerede yenir?",
  "Deniz manzaralı mekan öner"
];

export const ChatScreen = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  useEffect(() => {
    loadMessages();
  }, []);

  const loadMessages = async () => {
    try {
      const stored = await AsyncStorage.getItem(CHAT_STORAGE_KEY);
      if (stored) {
        setMessages(JSON.parse(stored));
      }
    } catch (e) {
      console.warn('Mesajlar yüklenirken hata oluştu:', e);
    }
  };

  const saveMessages = async (newMessages: ChatMessage[]) => {
    try {
      await AsyncStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(newMessages));
    } catch (e) {
      console.warn('Mesajlar kaydedilirken hata oluştu:', e);
    }
  };

  const clearChat = async () => {
    setMessages([]);
    await AsyncStorage.removeItem(CHAT_STORAGE_KEY);
  };

  const processAIResponse = async (text: string) => {
    const lowerText = text.toLowerCase();
    let responseText = "Bunu tam anlayamadım ama sana Tekirdağ hakkında birçok konuda yardımcı olabilirim. (Örneğin: eczane, etkinlik, kahvaltı, köfte...)";
    let cards = undefined;

    try {
      if (lowerText.includes('eczane')) {
        const pharmacies = await ApiService.pharmacies.getAll();
        responseText = "İşte size önerebileceğim bazı nöbetçi eczaneler:";
        cards = pharmacies.slice(0, 2);
      } 
      else if (lowerText.includes('kahvaltı')) {
        const businesses = await ApiService.businesses.getByType('Tümü');
        const breakfast = businesses.filter(b => b.name.toLowerCase().includes('kahvaltı') || b.description.toLowerCase().includes('kahvaltı'));
        if (breakfast.length === 0) {
          const rest = businesses.filter(b => b.type === 'Restoran' || b.type === 'Kafe');
          cards = rest.slice(0, 2);
        } else {
          cards = breakfast.slice(0, 2);
        }
        responseText = "Tekirdağ'da güne güzel başlamak için kahvaltı mekanları önerilerim:";
      }
      else if (lowerText.includes('hafta sonu') || lowerText.includes('ne yapılır')) {
        const events = await ApiService.events.getWeekend();
        responseText = "Bu hafta sonu katılabileceğiniz harika etkinlikler var!";
        cards = events.slice(0, 2);
      }
      else if (lowerText.includes('köfte')) {
        const businesses = await ApiService.businesses.getByType('Restoran');
        const kofte = businesses.filter(b => b.name.toLowerCase().includes('köfte') || b.description.toLowerCase().includes('köfte'));
        responseText = "Tekirdağ köftesinin en güzel adreslerinden bazıları:";
        cards = kofte.slice(0, 2);
      }
      else if (lowerText.includes('deniz') || lowerText.includes('manzara')) {
        const places = await ApiService.places.getAll();
        responseText = "Deniz manzarasının keyfini çıkarabileceğiniz harika yerler:";
        cards = places.slice(0, 2);
      }
    } catch (e) {
      console.warn('AI yanıtı oluşturulurken hata:', e);
      responseText = "Şu an sunucularıma ulaşamıyorum, lütfen tekrar deneyin.";
    }

    const aiMessage: ChatMessage = {
      id: Date.now().toString(),
      text: responseText,
      sender: 'assistant',
      timestamp: new Date().toISOString(),
      cards: cards && cards.length > 0 ? cards : undefined
    };

    setMessages(prev => {
      const newM = [...prev, aiMessage];
      saveMessages(newM);
      return newM;
    });
    setIsTyping(false);
  };

  const handleSend = (overrideText?: string) => {
    const textToSend = overrideText || inputText;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      text: textToSend.trim(),
      sender: 'user',
      timestamp: new Date().toISOString()
    };

    setMessages(prev => {
      const newM = [...prev, userMsg];
      saveMessages(newM);
      return newM;
    });
    
    setInputText('');
    Keyboard.dismiss();
    setIsTyping(true);

    // AI yanıtını biraz gecikmeli vererek gerçekçi yapalım
    setTimeout(() => {
      processAIResponse(textToSend);
    }, 1000);
  };

  const renderSuggestedQuestions = () => {
    return (
      <View style={styles.suggestedContainer}>
        <View style={styles.headerIconContainer}>
          <MaterialIcons name="smart-toy" size={48} color="#2B6CB0" />
        </View>
        <Text style={styles.welcomeTitle}>Size Nasıl Yardımcı Olabilirim?</Text>
        <Text style={styles.welcomeSub}>
          Tekirdağ hakkında nöbetçi eczanelerden etkinliklere kadar her şeyi sorabilirsiniz.
        </Text>
        <View style={styles.questionsList}>
          {SUGGESTED_QUESTIONS.map((q, idx) => (
            <TouchableOpacity 
              key={idx} 
              style={styles.suggestionButton}
              onPress={() => handleSend(q)}
            >
              <Text style={styles.suggestionText}>{q}</Text>
              <MaterialIcons name="arrow-forward-ios" size={12} color="#2B6CB0" />
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isUser = item.sender === 'user';

    return (
      <View style={[styles.messageWrapper, isUser ? styles.messageWrapperUser : styles.messageWrapperAssistant]}>
        {!isUser && (
          <View style={styles.avatarAssistant}>
            <MaterialIcons name="smart-toy" size={20} color="#FFFFFF" />
          </View>
        )}
        <View style={[styles.messageBubble, isUser ? styles.messageBubbleUser : styles.messageBubbleAssistant]}>
          <Text style={[styles.messageText, isUser ? styles.messageTextUser : styles.messageTextAssistant]}>
            {item.text}
          </Text>

          {item.cards && item.cards.map((card, idx) => {
            const anyCard = card as any; // tip güvenliği için basit hile
            const imageUrl = anyCard.image;
            const categoryLabel = card.category;

            return (
              <TouchableOpacity
                key={idx}
                style={styles.cardContainer}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('ItemDetail', { item: card, categoryId: card.category })}
              >
                {imageUrl && (
                  <ImageBackground source={{ uri: imageUrl }} style={styles.cardImage} imageStyle={{ borderRadius: 8 }}>
                    <View style={styles.cardOverlay} />
                  </ImageBackground>
                )}
                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>{anyCard.name || anyCard.title}</Text>
                  {anyCard.district && (
                    <Text style={styles.cardSubtitle}>
                      <MaterialIcons name="location-on" size={14} color="#718096" /> {anyCard.district}
                    </Text>
                  )}
                  {anyCard.address && (
                    <Text style={styles.cardSubtitle} numberOfLines={2}>{anyCard.address}</Text>
                  )}
                </View>
                <View style={styles.cardChevron}>
                  <MaterialIcons name="chevron-right" size={24} color="#CBD5E0" />
                </View>
              </TouchableOpacity>
            )
          })}
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {messages.length > 0 && (
        <View style={styles.headerBar}>
          <TouchableOpacity onPress={clearChat} style={styles.clearBtn}>
            <MaterialIcons name="delete-outline" size={20} color="#E53E3E" />
            <Text style={styles.clearBtnText}>Sohbeti Temizle</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={item => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderSuggestedQuestions}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
        showsVerticalScrollIndicator={false}
      />

      {isTyping && (
        <View style={styles.typingContainer}>
          <View style={styles.avatarAssistant}>
            <MaterialIcons name="smart-toy" size={20} color="#FFFFFF" />
          </View>
          <View style={[styles.messageBubble, styles.messageBubbleAssistant, styles.typingBubble]}>
            <ActivityIndicator size="small" color="#2B6CB0" />
            <Text style={styles.typingText}>Asistan yazıyor...</Text>
          </View>
        </View>
      )}

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          placeholder="Tekirdağ hakkında bir soru sorun..."
          placeholderTextColor="#A0AEC0"
          value={inputText}
          onChangeText={setInputText}
          multiline
          maxLength={200}
        />
        <TouchableOpacity 
          style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
          onPress={() => handleSend()}
          disabled={!inputText.trim() || isTyping}
        >
          <MaterialIcons name="send" size={24} color={inputText.trim() ? "#FFFFFF" : "#A0AEC0"} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7FAFC',
  },
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5F5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FED7D7'
  },
  clearBtnText: {
    color: '#E53E3E',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  listContent: {
    padding: 16,
    paddingBottom: 24,
    flexGrow: 1,
  },
  suggestedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  headerIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#EBF8FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#2B6CB0',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  welcomeTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2D3748',
    marginBottom: 8,
    textAlign: 'center',
  },
  welcomeSub: {
    fontSize: 15,
    color: '#718096',
    textAlign: 'center',
    marginBottom: 32,
    paddingHorizontal: 24,
    lineHeight: 22,
  },
  questionsList: {
    width: '100%',
  },
  suggestionButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#EDF2F7',
  },
  suggestionText: {
    fontSize: 14,
    color: '#2B6CB0',
    fontWeight: '500',
  },
  messageWrapper: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-end',
  },
  messageWrapperUser: {
    justifyContent: 'flex-end',
  },
  messageWrapperAssistant: {
    justifyContent: 'flex-start',
  },
  avatarAssistant: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2B6CB0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 14,
    borderRadius: 20,
  },
  messageBubbleUser: {
    backgroundColor: '#2B6CB0',
    borderBottomRightRadius: 4,
  },
  messageBubbleAssistant: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  messageTextUser: {
    color: '#FFFFFF',
  },
  messageTextAssistant: {
    color: '#2D3748',
  },
  cardContainer: {
    flexDirection: 'row',
    marginTop: 12,
    backgroundColor: '#F7FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    padding: 8,
    alignItems: 'center',
  },
  cardImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    overflow: 'hidden',
    marginRight: 12,
  },
  cardOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  cardContent: {
    flex: 1,
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2D3748',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#718096',
    marginBottom: 2,
  },
  cardChevron: {
    paddingLeft: 8,
  },
  typingContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  typingText: {
    marginLeft: 8,
    color: '#718096',
    fontSize: 14,
    fontStyle: 'italic',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 12,
    paddingBottom: Platform.OS === 'ios' ? 30 : 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#EDF2F7',
    alignItems: 'flex-end',
  },
  textInput: {
    flex: 1,
    backgroundColor: '#F7FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    minHeight: 48,
    maxHeight: 120,
    fontSize: 15,
    color: '#2D3748',
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2B6CB0',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  sendButtonDisabled: {
    backgroundColor: '#EDF2F7',
  }
});
