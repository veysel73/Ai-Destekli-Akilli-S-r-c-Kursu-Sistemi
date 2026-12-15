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

export const StudentDetailScreen = () => {
  const { navigateTo, selectedStudent, openModal } = useApp();
  const student = selectedStudent || {
    id: 'stu_1',
    name: 'Elif Yılmaz',
    license: 'B sınıfı',
    progress: 68,
    completedLessons: 14,
    totalLessons: 20,
    startDate: '2 Eylül 2024',
    note: 'Park manevralarında ilerleme kaydediyor. Kavşak yaklaşımı tekrar edilmeli.',
    history: [
      { id: 'h1', date: '21 Eki', name: 'Elif Yılmaz', topic: 'Park çalışması · 60 dk', status: 'Tamamlandı' },
      { id: 'h2', date: '18 Eki', name: 'Elif Yılmaz', topic: 'Şehir içi sürüş · 60 dk', status: 'Tamamlandı', tone: 'mint' },
    ],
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
          onPress={() => navigateTo('students')}
          activeOpacity={0.7}
        >
          <Text style={styles.backButtonText}>‹   Kursiyerlerim</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Kursiyer detayları</Text>
      </View>

      {/* Profile Banner */}
      <View style={styles.profileBanner}>
        <View style={styles.bannerAvatar}>
          <Text style={styles.bannerAvatarText}>{getInitials(student.name)}</Text>
        </View>
        <View style={styles.bannerInfo}>
          <Text style={styles.bannerName}>{student.name}</Text>
          <Text style={styles.bannerSub}>Aktif kursiyer · {student.license}</Text>
        </View>
      </View>

      {/* Detail Card: Eğitim Durumu */}
      <View style={styles.card}>
        <Text style={styles.cardHeaderTitle}>Eğitim durumu</Text>

        <View style={styles.infoGrid}>
          <View style={styles.gridItem}>
            <Text style={styles.gridLabel}>Başlangıç tarihi</Text>
            <Text style={styles.gridValue}>{student.startDate}</Text>
          </View>
          <View style={styles.gridItem}>
            <Text style={styles.gridLabel}>Planlanan ders</Text>
            <Text style={styles.gridValue}>{student.totalLessons} ders</Text>
          </View>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressTrackFill, { width: `${student.progress}%` }]} />
        </View>
        <Text style={styles.progressMuted}>
          {student.completedLessons} / {student.totalLessons} ders tamamlandı · %{student.progress}
        </Text>
      </View>

      {/* Section: Ders Geçmişi */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Ders geçmişi</Text>
      </View>

      <View style={styles.card}>
        {(student.history || []).map((h) => (
          <View key={h.id} style={styles.historyRow}>
            <View style={styles.historyDateCol}>
              <Text style={styles.historyDate}>{h.date}</Text>
            </View>

            <View
              style={[
                styles.historyAvatar,
                h.tone === 'mint' ? styles.avatarMint : styles.avatarBlue,
              ]}
            >
              <Text
                style={[
                  styles.historyAvatarText,
                  h.tone === 'mint' ? styles.avatarMintText : styles.avatarBlueText,
                ]}
              >
                {getInitials(h.name)}
              </Text>
            </View>

            <View style={styles.historyInfo}>
              <Text style={styles.historyName}>{h.name}</Text>
              <Text style={styles.historyTopic}>{h.topic}</Text>
            </View>

            <View style={styles.donePill}>
              <Text style={styles.donePillText}>{h.status}</Text>
            </View>
          </View>
        ))}

        {student.note ? (
          <View style={styles.evaluationBox}>
            <Text style={styles.evaluationText}>
              <Text style={styles.evaluationBold}>Değerlendirme: </Text>
              {student.note}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Action Button: Değerlendirme Ekle */}
      <TouchableOpacity
        style={styles.primaryButton}
        activeOpacity={0.8}
        onPress={() => openModal('addEvaluation')}
      >
        <Text style={styles.primaryButtonText}>＋   Değerlendirme ekle</Text>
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
  cardHeaderTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.navy,
    marginBottom: 10,
  },
  infoGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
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
  progressTrack: {
    height: 7,
    backgroundColor: '#edf0f4',
    borderRadius: 8,
    marginTop: 10,
    marginBottom: 6,
    overflow: 'hidden',
  },
  progressTrackFill: {
    height: '100%',
    backgroundColor: '#52aa82',
    borderRadius: 8,
  },
  progressMuted: {
    fontSize: 10,
    color: '#93a0af',
  },
  sectionHeading: {
    marginTop: 14,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.navy,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f4f8',
  },
  historyDateCol: {
    width: 44,
  },
  historyDate: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.navy,
  },
  historyAvatar: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBlue: {
    backgroundColor: '#e9efff',
  },
  avatarBlueText: {
    color: '#536fbc',
  },
  avatarMint: {
    backgroundColor: '#e4f5ed',
  },
  avatarMintText: {
    color: '#419475',
  },
  historyAvatarText: {
    fontSize: 11,
    fontWeight: '800',
  },
  historyInfo: {
    flex: 1,
  },
  historyName: {
    fontSize: 11,
    fontWeight: '700',
    color: '#263b59',
  },
  historyTopic: {
    fontSize: 10,
    color: '#91a0b2',
    marginTop: 2,
  },
  donePill: {
    backgroundColor: '#e7f5ee',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
  },
  donePillText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#4b9b76',
  },
  evaluationBox: {
    marginTop: 12,
    paddingTop: 8,
  },
  evaluationText: {
    fontSize: 11,
    color: '#8591a3',
    lineHeight: 16,
  },
  evaluationBold: {
    fontWeight: '700',
    color: COLORS.navy,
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
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
});

