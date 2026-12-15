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

export const HomeScreen = () => {
  const { stats, upcomingLessons, navigateTo, notifications } = useApp();

  const getInitials = (name) => {
    return name
      .split(' ')
      .map((x) => x[0])
      .slice(0, 2)
      .join('');
  };

  const latestNotification = notifications[0];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Greeting */}
      <View style={styles.greeting}>
        <Text style={styles.dateText}>PERŞEMBE, 24 EKİM 2024</Text>
        <Text style={styles.greetingTitle}>Günaydın, Ahmet 👋</Text>
        <Text style={styles.greetingSub}>
          Bugün güzel bir gün,{' '}
          <Text style={styles.greetingHighlight}>hazır mısın?</Text>
        </Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsRow}>
        {/* Stat 1: Bugünkü ders */}
        <View style={styles.statCard}>
          <View style={styles.statHeader}>
            <View style={[styles.statIconBox, { backgroundColor: '#eef3ff' }]}>
              <Text style={[styles.statIcon, { color: COLORS.blue }]}>▣</Text>
            </View>
            <Text style={styles.statLabel}>Bugünkü ders</Text>
          </View>
          <View style={styles.statValueRow}>
            <Text style={styles.statNumber}>{stats.todayLessons}</Text>
            <Text style={styles.statBadge}>{stats.todayLessonsChange}</Text>
          </View>
        </View>

        {/* Stat 2: Tamamlanan */}
        <View style={styles.statCard}>
          <View style={styles.statHeader}>
            <View style={[styles.statIconBox, { backgroundColor: '#e6f5ee' }]}>
              <Text style={[styles.statIcon, { color: '#419475' }]}>✓</Text>
            </View>
            <Text style={styles.statLabel}>Tamamlanan</Text>
          </View>
          <View style={styles.statValueRow}>
            <Text style={styles.statNumber}>{stats.completedMonth}</Text>
            <Text style={styles.statBadge}>{stats.completedMonthLabel}</Text>
          </View>
        </View>
      </View>

      {/* Yaklaşan Dersler Section */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Yaklaşan dersler</Text>
        <TouchableOpacity
          onPress={() => navigateTo('calendar')}
          activeOpacity={0.7}
        >
          <Text style={styles.actionText}>Tümünü gör →</Text>
        </TouchableOpacity>
      </View>

      {upcomingLessons.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={styles.lessonCard}
          activeOpacity={0.8}
          onPress={() => navigateTo('lesson', { lesson: item })}
        >
          <View style={styles.lessonTimeCol}>
            <Text style={styles.lessonTime}>{item.time}</Text>
            <Text style={styles.lessonDuration}>{item.duration}</Text>
          </View>

          <View
            style={[
              styles.avatar,
              item.tone === 'peach'
                ? styles.avatarPeach
                : item.tone === 'mint'
                ? styles.avatarMint
                : styles.avatarBlue,
            ]}
          >
            <Text
              style={[
                styles.avatarText,
                item.tone === 'peach'
                  ? styles.avatarPeachText
                  : item.tone === 'mint'
                  ? styles.avatarMintText
                  : styles.avatarBlueText,
              ]}
            >
              {getInitials(item.studentName)}
            </Text>
          </View>

          <View style={styles.lessonInfo}>
            <Text style={styles.lessonName}>{item.studentName}</Text>
            <Text style={styles.lessonTopic}>{item.fullTopic}</Text>
          </View>

          <View
            style={[
              styles.statusPill,
              item.status === 'Tamamlandı'
                ? styles.statusDone
                : styles.statusApproaching,
            ]}
          >
            <Text
              style={[
                styles.statusPillText,
                item.status === 'Tamamlandı'
                  ? styles.statusDoneText
                  : styles.statusApproachingText,
              ]}
            >
              {item.status}
            </Text>
          </View>
        </TouchableOpacity>
      ))}

      {/* Hızlı Erişim Section */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Hızlı erişim</Text>
      </View>

      <View style={styles.quickActionsGrid}>
        <TouchableOpacity
          style={[styles.quickActionBtn, styles.quickActionBlue]}
          activeOpacity={0.8}
          onPress={() => navigateTo('calendar')}
        >
          <Text style={styles.quickActionIcon}>▦</Text>
          <Text style={[styles.quickActionText, { color: '#345fc6' }]}>
            Takvimimi düzenle
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.quickActionBtn, styles.quickActionGreen]}
          activeOpacity={0.8}
          onPress={() => navigateTo('requests')}
        >
          <Text style={styles.quickActionIcon}>◷</Text>
          <Text style={[styles.quickActionText, { color: '#378a68' }]}>
            2 yeni talebi incele
          </Text>
        </TouchableOpacity>
      </View>

      {/* Son Bildirimler Section */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Son bildirimler</Text>
        <TouchableOpacity
          onPress={() => navigateTo('notifications')}
          activeOpacity={0.7}
        >
          <Text style={styles.actionText}>Tümünü gör →</Text>
        </TouchableOpacity>
      </View>

      {latestNotification && (
        <TouchableOpacity
          style={styles.notificationCard}
          activeOpacity={0.8}
          onPress={() => navigateTo('notifications')}
        >
          <View style={styles.noticeIconBox}>
            <Text style={styles.noticeIcon}>◷</Text>
          </View>
          <View style={styles.noticeInfo}>
            <Text style={styles.noticeTitle}>{latestNotification.title}</Text>
            <Text style={styles.noticeDesc}>{latestNotification.desc}</Text>
            <Text style={styles.noticeTime}>{latestNotification.time}</Text>
          </View>
        </TouchableOpacity>
      )}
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
  greeting: {
    paddingVertical: 14,
  },
  dateText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#8d9aad',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  greetingTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.navy,
    letterSpacing: -0.6,
    marginTop: 6,
    marginBottom: 4,
  },
  greetingSub: {
    fontSize: 12,
    color: '#8390a1',
  },
  greetingHighlight: {
    color: COLORS.blue,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
    marginBottom: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: '#eef1f5',
    borderRadius: 16,
    padding: 13,
    minHeight: 84,
    ...SHADOWS.card,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  statIconBox: {
    width: 23,
    height: 23,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statIcon: {
    fontSize: 13,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#75849a',
  },
  statValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 8,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.navy,
    letterSpacing: -0.5,
  },
  statBadge: {
    fontSize: 9,
    fontWeight: '700',
    color: '#58a883',
    marginLeft: 6,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.navy,
  },
  actionText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.blue,
  },
  lessonCard: {
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: '#edf0f4',
    borderRadius: 15,
    padding: 12,
    marginBottom: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    ...SHADOWS.card,
  },
  lessonTimeCol: {
    width: 46,
    borderRightWidth: 1,
    borderRightColor: COLORS.line,
    paddingRight: 8,
    alignItems: 'center',
  },
  lessonTime: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.navy,
  },
  lessonDuration: {
    fontSize: 9,
    color: '#95a0af',
    marginTop: 2,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBlue: {
    backgroundColor: '#e9efff',
  },
  avatarBlueText: {
    color: '#536fbc',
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
  avatarText: {
    fontSize: 11,
    fontWeight: '800',
  },
  lessonInfo: {
    flex: 1,
  },
  lessonName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#263b59',
  },
  lessonTopic: {
    fontSize: 10,
    color: '#91a0b2',
    marginTop: 3,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusApproaching: {
    backgroundColor: '#fff4e4',
  },
  statusApproachingText: {
    color: '#bf8a3c',
  },
  statusDone: {
    backgroundColor: '#e7f5ee',
  },
  statusDoneText: {
    color: '#4b9b76',
  },
  statusPillText: {
    fontSize: 9,
    fontWeight: '700',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    gap: 9,
  },
  quickActionBtn: {
    flex: 1,
    borderRadius: 13,
    padding: 12,
    alignItems: 'flex-start',
  },
  quickActionBlue: {
    backgroundColor: '#eaf0ff',
  },
  quickActionGreen: {
    backgroundColor: '#e7f5ee',
  },
  quickActionIcon: {
    fontSize: 17,
    marginBottom: 6,
  },
  quickActionText: {
    fontSize: 11,
    fontWeight: '700',
  },
  notificationCard: {
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: '#edf0f4',
    borderRadius: 15,
    padding: 12,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  noticeIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#eaf0ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeIcon: {
    color: COLORS.blue,
    fontSize: 15,
  },
  noticeInfo: {
    flex: 1,
  },
  noticeTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2b405e',
  },
  noticeDesc: {
    fontSize: 10,
    color: '#8491a2',
    marginTop: 3,
    lineHeight: 14,
  },
  noticeTime: {
    fontSize: 9,
    color: '#a0aab8',
    marginTop: 3,
  },
});

