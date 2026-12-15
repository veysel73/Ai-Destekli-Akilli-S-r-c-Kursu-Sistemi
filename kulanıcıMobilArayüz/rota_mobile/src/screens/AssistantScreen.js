import React, { useState, useRef, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SHADOWS } from '../constants/theme';
import { useApp } from '../context/AppContext';

export const AssistantScreen = () => {
  const { setActivePage, chatMessages, sendChatMessage, showToast, theme } = useApp();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [inputText, setInputText] = useState('');
  const scrollRef = useRef();

  const handleSend = () => {
    if (!inputText.trim()) return;
    sendChatMessage(inputText);
    setInputText('');
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 200);
  };

  const handleQuickPrompt = (prompt) => {
    sendChatMessage(prompt);
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 200);
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardContainer}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 70 : 0}
    >
      <ScrollView
        ref={scrollRef}
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Assistant Head */}
        <View style={styles.assistantHead}>
          <View style={styles.assistantOrb}>
            <Text style={styles.assistantOrbText}>✧</Text>
          </View>
          <View style={styles.headTextWrap}>
            <Text style={styles.eyebrow}>ROTA AI · KİŞİSEL ASİSTANIN</Text>
            <Text style={styles.assistantTitle}>
              Birlikte{'\n'}
              <Text style={styles.assistantTitleSpan}>başaracağız.</Text>
            </Text>
          </View>
        </View>

        {/* Insight Card */}
        <View style={[styles.insightCard, SHADOWS.card]}>
          <View style={styles.insightTitleRow}>
            <View style={styles.insightIconWrap}>
              <Text style={styles.insightIcon}>✧</Text>
            </View>
            <View>
              <Text style={styles.insightTitle}>Sana özel içgörü</Text>
              <Text style={styles.insightSub}>Son sınavlarına göre</Text>
            </View>
          </View>
          <Text style={styles.insightBody}>
            Kavşaklarda geçiş önceliği sorularında gelişme fırsatın var. Son 3 denemede
            bu konudaki başarın <Text style={{ fontWeight: '700' }}>%58.</Text>
          </Text>
          <TouchableOpacity
            style={styles.insightBtn}
            onPress={() => setActivePage('lesson')}
          >
            <Text style={styles.insightBtnText}>Konuyu tekrar et →</Text>
          </TouchableOpacity>
        </View>

        {/* Date divider */}
        <Text style={styles.chatDate}>BUGÜN · 09:41</Text>

        {/* Messages */}
        {chatMessages.map((msg) => {
          if (msg.sender === 'user') {
            return (
              <View key={msg.id} style={styles.userMsgRow}>
                <View style={styles.userBubble}>
                  <Text style={styles.userMsgText}>{msg.text}</Text>
                </View>
              </View>
            );
          }

          return (
            <View key={msg.id} style={styles.botMsgRow}>
              <View style={styles.botAvatar}>
                <Text style={styles.botAvatarText}>✧</Text>
              </View>
              <View style={styles.botMsgContent}>
                <Text style={styles.botLabel}>ROTA AI</Text>
                <View style={styles.botBubble}>
                  <Text style={styles.botMsgText}>{msg.text}</Text>

                  {msg.hasAction && (
                    <TouchableOpacity
                      style={styles.miniAction}
                      onPress={() => setActivePage('lesson')}
                    >
                      <Text style={styles.miniActionText}>Ders notlarını aç ↗</Text>
                    </TouchableOpacity>
                  )}

                  {msg.schedule && (
                    <View style={styles.scheduleMini}>
                      {msg.schedule.map((item, idx) => (
                        <View key={idx} style={styles.scheduleItem}>
                          <Text style={styles.scheduleDay}>{item.day}</Text>
                          <View style={styles.scheduleDetail}>
                            <Text style={styles.scheduleTitle}>{item.title}</Text>
                            <Text style={styles.scheduleDesc}>{item.desc}</Text>
                          </View>
                          <Text style={styles.scheduleCheck}>
                            {item.done ? '✓' : '○'}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              </View>
            </View>
          );
        })}

        {/* Quick Prompts */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.quickPrompts}
          contentContainerStyle={styles.quickPromptsContent}
        >
          <TouchableOpacity
            style={styles.promptBtn}
            onPress={() => handleQuickPrompt('Eksik konularımı göster')}
          >
            <Text style={styles.promptText}>Eksik konularımı göster</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.promptBtn}
            onPress={() => handleQuickPrompt('Günlük planımı yap')}
          >
            <Text style={styles.promptText}>Günlük planımı yap</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.promptBtn}
            onPress={() => handleQuickPrompt('Kavşakları açıkla')}
          >
            <Text style={styles.promptText}>Kavşakları açıkla</Text>
          </TouchableOpacity>
        </ScrollView>

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Chat Input */}
      <View style={styles.chatInputContainer}>
        <TouchableOpacity
          style={styles.attachBtn}
          onPress={() => showToast('Ek dosya seçeneği açıldı.')}
        >
          <Text style={styles.attachText}>＋</Text>
        </TouchableOpacity>

        <TextInput
          style={styles.chatTextInput}
          placeholder="Asistanına bir şey sor…"
          placeholderTextColor={theme.placeholder}
          value={inputText}
          onChangeText={setInputText}
          onSubmitEditing={handleSend}
          returnKeyType="send"
        />

        <TouchableOpacity
          style={styles.sendBtn}
          activeOpacity={0.8}
          onPress={handleSend}
        >
          <Text style={styles.sendIcon}>↑</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const createStyles = (theme) =>
  StyleSheet.create({
    keyboardContainer: {
      flex: 1,
      backgroundColor: theme.bg,
    },
    container: {
      flex: 1,
    },
    content: {
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 24,
    },
    assistantHead: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 14,
    },
    assistantOrb: {
      width: 54,
      height: 54,
      borderRadius: 18,
      backgroundColor: '#786bbd',
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: '#8278b5',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.25,
      shadowRadius: 12,
      elevation: 4,
    },
    assistantOrbText: {
      color: '#ffffff',
      fontSize: 26,
    },
    headTextWrap: {
      flex: 1,
      gap: 3,
    },
    eyebrow: {
      fontSize: 8,
      color: theme.lavenderText,
      fontWeight: '700',
      letterSpacing: 0.8,
    },
    assistantTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: theme.ink,
      lineHeight: 26,
      letterSpacing: -0.6,
    },
    assistantTitleSpan: {
      color: theme.lavenderText,
    },
    insightCard: {
      backgroundColor: theme.lavender,
      borderRadius: 14,
      padding: 14,
      marginVertical: 10,
    },
    insightTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    insightIconWrap: {
      width: 28,
      height: 28,
      borderRadius: 9,
      backgroundColor: theme.cardBg,
      justifyContent: 'center',
      alignItems: 'center',
    },
    insightIcon: {
      color: theme.lavenderText,
      fontSize: 14,
    },
    insightTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.ink,
    },
    insightSub: {
      fontSize: 9,
      color: theme.muted,
    },
    insightBody: {
      fontSize: 11,
      lineHeight: 17,
      color: theme.botMsgText,
      marginVertical: 10,
    },
    insightBtn: {
      alignSelf: 'flex-start',
    },
    insightBtnText: {
      color: theme.lavenderText,
      fontWeight: '700',
      fontSize: 11,
    },
    chatDate: {
      textAlign: 'center',
      color: theme.muted,
      fontSize: 9,
      letterSpacing: 1.2,
      fontWeight: '600',
      marginVertical: 14,
    },
    userMsgRow: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      marginVertical: 6,
    },
    userBubble: {
      backgroundColor: theme.mintBg,
      borderRadius: 14,
      borderBottomRightRadius: 4,
      paddingVertical: 10,
      paddingHorizontal: 14,
      maxWidth: '82%',
    },
    userMsgText: {
      fontSize: 12,
      lineHeight: 18,
      color: theme.userBubbleText,
    },
    botMsgRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
      marginVertical: 8,
    },
    botAvatar: {
      width: 28,
      height: 28,
      borderRadius: 10,
      backgroundColor: theme.lavender,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 2,
    },
    botAvatarText: {
      color: theme.lavenderText,
      fontSize: 14,
    },
    botMsgContent: {
      flex: 1,
      maxWidth: '86%',
    },
    botLabel: {
      fontSize: 8,
      color: theme.lavenderText,
      fontWeight: '700',
      letterSpacing: 0.8,
      marginBottom: 4,
    },
    botBubble: {
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.botBubbleBorder,
      borderRadius: 14,
      borderTopLeftRadius: 4,
      padding: 12,
    },
    botMsgText: {
      fontSize: 12,
      lineHeight: 18,
      color: theme.botMsgText,
    },
    miniAction: {
      marginTop: 8,
      paddingTop: 4,
    },
    miniActionText: {
      color: theme.lavenderText,
      fontSize: 11,
      fontWeight: '700',
    },
    scheduleMini: {
      marginTop: 10,
      gap: 6,
    },
    scheduleItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.scheduleItemBg,
      padding: 8,
      borderRadius: 8,
      gap: 8,
    },
    scheduleDay: {
      fontSize: 10,
      color: theme.lavenderText,
      fontWeight: '800',
      width: 32,
    },
    scheduleDetail: {
      flex: 1,
    },
    scheduleTitle: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.ink,
    },
    scheduleDesc: {
      fontSize: 9,
      color: theme.muted,
    },
    scheduleCheck: {
      fontSize: 12,
      color: theme.lavenderText,
      fontWeight: '800',
    },
    quickPrompts: {
      marginVertical: 14,
    },
    quickPromptsContent: {
      gap: 8,
    },
    promptBtn: {
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: 7,
      paddingHorizontal: 12,
      borderRadius: 16,
    },
    promptText: {
      color: theme.lavenderText,
      fontSize: 10,
      fontWeight: '600',
    },
    chatInputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 8,
      backgroundColor: theme.bg,
      borderTopWidth: 1,
      borderTopColor: theme.border,
      gap: 8,
    },
    attachBtn: {
      width: 38,
      height: 38,
      borderRadius: 11,
      backgroundColor: theme.surface2,
      justifyContent: 'center',
      alignItems: 'center',
    },
    attachText: {
      fontSize: 18,
      color: theme.muted,
    },
    chatTextInput: {
      flex: 1,
      height: 40,
      backgroundColor: theme.inputBg,
      borderWidth: 1,
      borderColor: theme.inputBorder,
      borderRadius: 12,
      paddingHorizontal: 12,
      fontSize: 12,
      color: theme.ink,
    },
    sendBtn: {
      width: 38,
      height: 38,
      borderRadius: 12,
      backgroundColor: theme.green,
      justifyContent: 'center',
      alignItems: 'center',
    },
    sendIcon: {
      color: '#ffffff',
      fontSize: 18,
      fontWeight: '800',
    },
  });
