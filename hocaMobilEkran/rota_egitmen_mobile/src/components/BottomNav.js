import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { useApp } from '../context/AppContext';
import { COLORS, SHADOWS } from '../constants/theme';

export const BottomNav = () => {
  const { activePage, navigateTo, requests } = useApp();
  const pendingCount = requests.filter((r) => r.status === 'Bekliyor').length;

  const isHomeActive = activePage === 'home' || activePage === 'notifications';
  const isCalendarActive = activePage === 'calendar';
  const isRequestsActive = activePage === 'requests';
  const isStudentsActive = activePage === 'students' || activePage === 'student-detail';
  const isMessagesActive = activePage === 'messages';

  return (
    <View style={styles.navContainer}>
      <View style={styles.navBar}>
        {/* Ana sayfa */}
        <TouchableOpacity
          style={styles.navItem}
          activeOpacity={0.7}
          onPress={() => navigateTo('home')}
        >
          <Text style={[styles.navIcon, isHomeActive && styles.activeText]}>⌂</Text>
          <Text style={[styles.navLabel, isHomeActive && styles.activeText]}>Ana sayfa</Text>
        </TouchableOpacity>

        {/* Takvimim */}
        <TouchableOpacity
          style={styles.navItem}
          activeOpacity={0.7}
          onPress={() => navigateTo('calendar')}
        >
          <Text style={[styles.navIcon, isCalendarActive && styles.activeText]}>▦</Text>
          <Text style={[styles.navLabel, isCalendarActive && styles.activeText]}>Takvimim</Text>
        </TouchableOpacity>

        {/* Talepler (Center elevated) */}
        <TouchableOpacity
          style={[styles.navItem, styles.navCenterItem]}
          activeOpacity={0.8}
          onPress={() => navigateTo('requests')}
        >
          <View style={[styles.centerCircle, isRequestsActive && styles.centerCircleActive]}>
            <Text style={styles.centerIcon}>＋</Text>
            {pendingCount > 0 && (
              <View style={styles.centerBadge}>
                <Text style={styles.centerBadgeText}>{pendingCount}</Text>
              </View>
            )}
          </View>
          <Text style={[styles.navLabel, isRequestsActive && styles.activeText]}>Talepler</Text>
        </TouchableOpacity>

        {/* Kursiyerler */}
        <TouchableOpacity
          style={styles.navItem}
          activeOpacity={0.7}
          onPress={() => navigateTo('students')}
        >
          <Text style={[styles.navIcon, isStudentsActive && styles.activeText]}>♙</Text>
          <Text style={[styles.navLabel, isStudentsActive && styles.activeText]}>Kursiyerler</Text>
        </TouchableOpacity>

        {/* Mesajlar */}
        <TouchableOpacity
          style={styles.navItem}
          activeOpacity={0.7}
          onPress={() => navigateTo('messages')}
        >
          <Text style={[styles.navIcon, isMessagesActive && styles.activeText]}>▱</Text>
          <Text style={[styles.navLabel, isMessagesActive && styles.activeText]}>Mesajlar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  navContainer: {
    backgroundColor: COLORS.bg,
    paddingHorizontal: 9,
    paddingBottom: 8,
  },
  navBar: {
    height: 62,
    backgroundColor: COLORS.paper,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#edf0f4',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 6,
    ...SHADOWS.card,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  navIcon: {
    fontSize: 20,
    color: '#99a4b3',
    height: 23,
  },
  navLabel: {
    fontSize: 9,
    fontWeight: '600',
    color: '#99a4b3',
    marginTop: 2,
  },
  activeText: {
    color: COLORS.blue,
    fontWeight: '700',
  },
  navCenterItem: {
    position: 'relative',
    marginTop: -16,
  },
  centerCircle: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: COLORS.blue,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.navCenter,
  },
  centerCircleActive: {
    backgroundColor: '#2554cb',
    transform: [{ scale: 1.05 }],
  },
  centerIcon: {
    fontSize: 22,
    fontWeight: '700',
    color: '#ffffff',
    lineHeight: 24,
  },
  centerBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: COLORS.dangerBadge,
    borderRadius: 10,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  centerBadgeText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '800',
  },
});

