import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { COLORS, SHADOWS } from '../constants/theme';

export const MessagesScreen = () => {
  const { navigateTo, messages, openModal } = useApp();
  const [activeTab, setActiveTab] = useState('Tümü');

  const getInitials = (name) => {
    return name
      .split(' ')
      .map((x) => x[0])
      .slice(0, 2)
      .join('');
  };

  const filteredMessages = messages.filter((m) => {
    if (activeTab === 'Kursiyerler') return m.type === 'student';
    if (activeTab === 'Yönetim') return m.type === 'admin';
    return true;
  });

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Subhead */}
      <View style={styles.subhead}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigateTo('home')}
          activeOpacity={0.7}
        >
          <Text style={styles.backButtonText}>‹   Ana sayfa</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Mesajlar</Text>
        <Text style={styles.subtitle}>Kursiyerler ve yönetimle iletişimde kal.</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {['Tümü', 'Kursiyerler', 'Yönetim'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tabButton, activeTab === tab && styles.tabButtonSelected]}
            onPress={() => setActiveTab(tab)}
            activeOpacity={0.8}
          >
            <Text
              style={[styles.tabText, activeTab === tab && styles.tabTextSelected]}
            >
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Message Cards */}
      <View style={styles.list}>
        {filteredMessages.map((msg) => (
          <TouchableOpacity
            key={msg.id}
            style={styles.messageCard}
            activeOpacity={0.8}
            onPress={() => openModal('addMessage')}
          >
            <View
              style={[
                styles.avatar,
                msg.tone === 'peach'
                  ? styles.avatarPeach
                  : msg.tone === 'mint'
                  ? styles.avatarMint
                  : styles.avatarBlue,
              ]}
            >
              <Text
                style={[
                  styles.avatarText,
                  msg.tone === 'peach'
                    ? styles.avatarPeachText
                    : msg.tone === 'mint'
                    ? styles.avatarMintText
                    : styles.avatarBlueText,
                ]}
              >
                {getInitials(msg.name)}
              </Text>
            </View>

            <View style={styles.infoCol}>
              <Text style={styles.msgName}>{msg.name}</Text>
              <Text style={styles.msgText} numberOfLines={1}>
                {msg.text}
              </Text>
            </View>

            <View style={styles.metaCol}>
              <Text style={styles.msgTime}>{msg.time}</Text>
              {msg.unread && <View style={styles.unreadDot} />}
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Primary Action Button: Yeni Mesaj */}
      <TouchableOpacity
        style={styles.primaryButton}
        activeOpacity={0.8}
        onPress={() => openModal('addMessage')}
      >
        <Text style={styles.primaryButtonText}>＋   Yeni mesaj</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    paddingHorizontal: 17,
    paddingTop: 8,
    paddingBottom: 24,
  },
  subhead: {
    marginVertical: 12,
  },
  backButton: {
    paddingBottom: 8,
  },
  backButtonText: {
    fontSize: 12,
    color: '#71819a',
    fontWeight: '600',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.navy,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 12,
    color: '#8995a5',
    marginTop: 3,
  },
  tabs: {
    flexDirection: 'row',
    gap: 5,
    backgroundColor: '#edf0f6',
    padding: 4,
    borderRadius: 12,
    marginVertical: 12,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabButtonSelected: {
    backgroundColor: '#ffffff',
    ...SHADOWS.card,
  },
  tabText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#7c899b',
  },
  tabTextSelected: {
    color: COLORS.blue,
    fontWeight: '700',
  },
  list: {
    gap: 9,
  },
  messageCard: {
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: '#edf0f4',
    borderRadius: 15,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    ...SHADOWS.card,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarPeach: {
    backgroundColor: '#fff0e5',
  },
  avatarPeachText: {
    color: '#bd8251',
  },
  avatarMint: {
    backgroundColor: '#e4f5ed',
  },
  avatarMintText: {
    color: '#419475',
  },
  avatarBlue: {
    backgroundColor: '#e9efff',
  },
  avatarBlueText: {
    color: '#536fbc',
  },
  avatarText: {
    fontSize: 12,
    fontWeight: '800',
  },
  infoCol: {
    flex: 1,
  },
  msgName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#263b59',
  },
  msgText: {
    fontSize: 10,
    color: '#8491a2',
    marginTop: 3,
  },
  metaCol: {
    alignItems: 'flex-end',
    gap: 5,
  },
  msgTime: {
    fontSize: 9,
    color: '#93a0af',
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.blue,
  },
  primaryButton: {
    backgroundColor: COLORS.blue,
    borderRadius: 13,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    ...SHADOWS.button,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
});

