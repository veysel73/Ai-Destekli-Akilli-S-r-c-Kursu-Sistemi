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

export const LessonDetailScreen = () => {
  const { navigateTo, selectedLesson, completeLesson } = useApp();
  const lesson = selectedLesson || {
    id: 'les_1',
    studentName: 'Elif Yılmaz',
    license: 'B sınıfı',
    date: '24 Ekim, Perşembe',
    timeRange: '10:00 – 11:00',
    vehicle: 'Fiat Egea · 34 ABC 123',
    status: 'Onaylandı',
    description: 'Park manevraları ve geri park pratiği. Buluşma noktası: Sürücü kursu önü.',
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map((x) => x[0])
      .slice(0, 2)
      .join('');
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
          onPress={() => navigateTo('calendar')}
          activeOpacity={0.7}
        >
          <Text style={styles.backButtonText}>‹   Takvimim</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Ders detayları</Text>
      </View>

      {/* Profile Banner */}
      <View style={styles.profileBanner}>
        <View style={styles.bannerAvatar}>
          <Text style={styles.bannerAvatarText}>
            {getInitials(lesson.studentName)}
          </Text>
        </View>
        <View style={styles.bannerInfo}>
          <Text style={styles.bannerName}>{lesson.studentName}</Text>
          <Text style={styles.bannerSub}>Kursiyer · {lesson.license}</Text>
        </View>
      </View>

      {/* Detail Card 1: Ders Bilgileri */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Ders bilgileri</Text>
        <View style={styles.infoGrid}>
          <View style={styles.gridItem}>
            <Text style={styles.gridLabel}>Tarih</Text>
            <Text style={styles.gridValue}>{lesson.date}</Text>
          </View>
          <View style={styles.gridItem}>
            <Text style={styles.gridLabel}>Saat</Text>
            <Text style={styles.gridValue}>{lesson.timeRange}</Text>
          </View>
        </View>
        <View style={[styles.infoGrid, { marginTop: 12 }]}>
          <View style={styles.gridItem}>
            <Text style={styles.gridLabel}>Araç</Text>
            <Text style={styles.gridValue}>{lesson.vehicle}</Text>
          </View>
          <View style={styles.gridItem}>
            <Text style={styles.gridLabel}>Durum</Text>
            <Text
              style={[
                styles.gridValue,
                { color: lesson.status === 'Tamamlandı' ? '#419475' : COLORS.blue },
              ]}
            >
              {lesson.status}
            </Text>
          </View>
        </View>
      </View>

      {/* Detail Card 2: Ders Açıklaması */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Ders açıklaması</Text>
        <Text style={styles.cardMuted}>{lesson.description}</Text>
      </View>

      {/* Action Button: Dersi Tamamlandı İşaretle */}
      <TouchableOpacity
        style={[
          styles.primaryButton,
          lesson.status === 'Tamamlandı' && styles.primaryButtonDone,
        ]}
        activeOpacity={0.8}
        onPress={() => completeLesson(lesson.id)}
      >
        <Text style={styles.primaryButtonText}>
          {lesson.status === 'Tamamlandı'
            ? '✓   Ders Tamamlandı'
            : '✓   Dersi tamamlandı işaretle'}
        </Text>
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
  profileBanner: {
    backgroundColor: '#eaf0ff',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  bannerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#d8e5ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerAvatarText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.blue,
  },
  bannerInfo: {
    flex: 1,
  },
  bannerName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.navy,
  },
  bannerSub: {
    fontSize: 11,
    color: '#7484a0',
    marginTop: 3,
  },
  card: {
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: '#edf0f4',
    borderRadius: 15,
    padding: 14,
    marginBottom: 10,
    ...SHADOWS.card,
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.navy,
    marginBottom: 10,
  },
  infoGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  gridItem: {
    flex: 1,
  },
  gridLabel: {
    fontSize: 9,
    color: '#8c99a9',
    marginBottom: 4,
  },
  gridValue: {
    fontSize: 11,
    fontWeight: '700',
    color: '#3c506b',
  },
  cardMuted: {
    fontSize: 11,
    color: '#8491a2',
    lineHeight: 16,
  },
  primaryButton: {
    backgroundColor: COLORS.blue,
    borderRadius: 13,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    ...SHADOWS.button,
  },
  primaryButtonDone: {
    backgroundColor: '#3bb07d',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
});

