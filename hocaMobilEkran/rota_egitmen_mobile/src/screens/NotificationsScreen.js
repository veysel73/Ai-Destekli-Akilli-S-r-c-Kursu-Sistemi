import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { COLORS, SHADOWS } from '../constants/theme';

export const NotificationsScreen = () => {
  const { navigateTo, notifications } = useApp();

  const getIconSymbol = (iconType) => {
    switch (iconType) {
      case 'time':
        return '◷';
      case 'calendar':
        return '▦';
      case 'refresh':
        return '↻';
      case 'mail':
        return '✉';
      default:
        return '🔔';
    }
  };

  const handleNotificationPress = (notif) => {
    if (notif.page) {
      navigateTo(notif.page);
    }
  };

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
        <Text style={styles.title}>Bildirimler</Text>
        <Text style={styles.subtitle}>Güncel gelişmelerden haberdar ol.</Text>
      </View>

      {/* Notifications List Card */}
      <View style={styles.listCard}>
        {notifications.map((notif, index) => {
          const isLast = index === notifications.length - 1;
          return (
            <TouchableOpacity
              key={notif.id}
              style={[styles.item, isLast && styles.itemLast]}
              activeOpacity={0.7}
              onPress={() => handleNotificationPress(notif)}
            >
              <View style={styles.iconBox}>
                <Text style={styles.iconSymbol}>{getIconSymbol(notif.icon)}</Text>
              </View>

              <View style={styles.infoCol}>
                <Text style={styles.itemTitle}>{notif.title}</Text>
                <Text style={styles.itemDesc}>{notif.desc}</Text>
                <Text style={styles.itemTime}>{notif.time}</Text>
              </View>

              {notif.unread && <View style={styles.unreadDot} />}
            </TouchableOpacity>
          );
        })}
      </View>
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
  listCard: {
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: '#edf0f4',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 6,
    ...SHADOWS.card,
  },
  item: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#edf0f4',
  },
  itemLast: {
    borderBottomWidth: 0,
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#eaf0ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSymbol: {
    fontSize: 16,
    color: COLORS.blue,
  },
  infoCol: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2b405e',
  },
  itemDesc: {
    fontSize: 10,
    color: '#8491a2',
    marginTop: 3,
    lineHeight: 14,
  },
  itemTime: {
    fontSize: 9,
    color: '#a0aab8',
    marginTop: 4,
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.blue,
  },
});

