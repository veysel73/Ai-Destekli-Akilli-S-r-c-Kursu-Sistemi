import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { useApp } from '../context/AppContext';
import { COLORS, SHADOWS } from '../constants/theme';

export const Header = () => {
  const { navigateTo, notifications } = useApp();
  const hasUnread = notifications.some((n) => n.unread);

  return (
    <View style={styles.header}>
      {/* Brand logo */}
      <TouchableOpacity
        style={styles.brand}
        activeOpacity={0.8}
        onPress={() => navigateTo('home')}
      >
        <View style={styles.brandMark}>
          <Text style={styles.brandMarkText}>↗</Text>
        </View>
        <Text style={styles.brandTitle}>
          rota<Text style={styles.brandLight}>.sürücü</Text>
        </Text>
      </TouchableOpacity>

      {/* Notification Button */}
      <TouchableOpacity
        style={styles.iconButton}
        activeOpacity={0.7}
        onPress={() => navigateTo('notifications')}
        accessibilityLabel="Bildirimler"
      >
        <Text style={styles.iconText}>♧</Text>
        {hasUnread && <View style={styles.badgeDot} />}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 17,
    backgroundColor: COLORS.bg,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  brandMark: {
    width: 24,
    height: 24,
    borderRadius: 8,
    backgroundColor: COLORS.blueLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandMarkText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.blue,
    lineHeight: 18,
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: COLORS.navyLight,
  },
  brandLight: {
    color: COLORS.grayBadge,
    fontWeight: '500',
  },
  iconButton: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: COLORS.paper,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#edf0f4',
    ...SHADOWS.card,
  },
  iconText: {
    fontSize: 17,
    color: '#60728d',
  },
  badgeDot: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.dangerBadge,
    borderWidth: 1.5,
    borderColor: COLORS.paper,
  },
});

