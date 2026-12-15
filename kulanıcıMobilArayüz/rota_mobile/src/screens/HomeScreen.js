import React, { useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SHADOWS } from '../constants/theme';
import { useApp } from '../context/AppContext';

export const HomeScreen = () => {
  const { setActivePage, user, theme, dateInfo } = useApp();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Welcome */}
      <View style={styles.welcome}>
        <View style={styles.welcomeLeft}>
          <Text style={styles.eyebrow}>{dateInfo.homeHeader}</Text>
          <Text style={styles.welcomeTitle}>
            Merhaba,{'\n'}
            <Text style={styles.welcomeName}>{user.shortName}!</Text> 👋
          </Text>
          <Text style={styles.welcomeSubtitle}>
            Ehliyetine her gün biraz daha yakınsın.
          </Text>
        </View>
        <TouchableOpacity
          style={styles.avatarLarge}
          activeOpacity={0.8}
          onPress={() => setActivePage('profile')}
        >
          <Text style={styles.avatarLargeText}>{user.avatarInitial}</Text>
        </TouchableOpacity>
      </View>

      {/* Progress Card */}
      <View style={styles.progressCard}>
        <View style={styles.progressCopy}>
          <Text style={styles.progressEyebrow}>EĞİTİM İLERLEMEN</Text>
          <Text style={styles.progressValue}>%{user.overallProgress}</Text>
          <Text style={styles.progressSubtext}>Harika gidiyorsun!</Text>
        </View>

        <View style={styles.ringOuter}>
          <View style={styles.ringInner}>
            <Text style={styles.ringPercent}>%{user.overallProgress}</Text>
            <Text style={styles.ringLabel}>TAMAMLANDI</Text>
          </View>
        </View>

        <View style={styles.progressLineBg}>
          <View style={[styles.progressLineFill, { width: `${user.overallProgress}%` }]} />
        </View>
      </View>

      {/* Section: Bugün rotanda */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Bugün rotanda</Text>
        <TouchableOpacity
          style={styles.textLink}
          onPress={() => setActivePage('appointments')}
        >
          <Text style={styles.textLinkText}>Tümünü gör ↗</Text>
        </TouchableOpacity>
      </View>

      {/* Lesson Card */}
      <TouchableOpacity
        style={[styles.lessonCard, SHADOWS.card]}
        activeOpacity={0.8}
        onPress={() => setActivePage('appointments')}
      >
        <View style={styles.lessonIcon}>
          <Text style={styles.lessonIconText}>⌁</Text>
        </View>
        <View style={styles.lessonInfo}>
          <Text style={styles.miniEyebrow}>YAKLAŞAN DİREKSİYON</Text>
          <Text style={styles.lessonTitle}>Şehir içi sürüş</Text>
          <Text style={styles.lessonSubtitle}>Bugün, 14:30 · Mert Hoca</Text>
        </View>
        <View style={styles.arrowBtn}>
          <Text style={styles.arrowBtnText}>↗</Text>
        </View>
      </TouchableOpacity>

      {/* Metric Grid */}
      <View style={styles.metricGrid}>
        {/* Metric Debt */}
        <TouchableOpacity
          style={[styles.metricCard, SHADOWS.card]}
          activeOpacity={0.8}
          onPress={() => setActivePage('payments')}
        >
          <View style={styles.metricTop}>
            <View style={[styles.metricIconWrap, { backgroundColor: theme.peach }]}>
              <Text style={[styles.metricIconText, { color: theme.peachText }]}>₺</Text>
            </View>
            <Text style={styles.metricEyebrow}>KALAN BORÇ</Text>
          </View>
          <Text style={styles.metricValue}>{user.debtRemaining}</Text>
          <Text style={styles.metricLink}>Ödeme planını gör →</Text>
        </TouchableOpacity>

        {/* Metric Exam */}
        <TouchableOpacity
          style={[styles.metricCard, SHADOWS.card]}
          activeOpacity={0.8}
          onPress={() => setActivePage('exams')}
        >
          <View style={styles.metricTop}>
            <View style={[styles.metricIconWrap, { backgroundColor: theme.lavender }]}>
              <Text style={[styles.metricIconText, { color: theme.lavenderText }]}>✳</Text>
            </View>
            <Text style={styles.metricEyebrow}>SON DENEME</Text>
          </View>
          <Text style={styles.metricValue}>
            {user.lastExamScore}
            <Text style={styles.smallUnit}>/100</Text>
          </Text>
          <Text style={styles.metricLink}>Sınavlarına git →</Text>
        </TouchableOpacity>
      </View>

      {/* Section: Devam et */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Devam et</Text>
        <TouchableOpacity
          style={styles.textLink}
          onPress={() => setActivePage('courses')}
        >
          <Text style={styles.textLinkText}>Tüm eğitimler ↗</Text>
        </TouchableOpacity>
      </View>

      {/* Continue Card */}
      <TouchableOpacity
        style={[styles.continueCard, SHADOWS.card]}
        activeOpacity={0.8}
        onPress={() => setActivePage('lesson')}
      >
        <View style={styles.videoThumb}>
          <Text style={styles.playIcon}>▶</Text>
          <Text style={styles.thumbTime}>08:24</Text>
        </View>
        <View style={styles.continueInfo}>
          <Text style={styles.miniEyebrow}>TRAFİK VE ÇEVRE</Text>
          <Text style={styles.continueTitle}>Trafik işaretlerini tanıyalım</Text>
          <View style={styles.tinyProgressBg}>
            <View style={[styles.tinyProgressFill, { width: '67%' }]} />
          </View>
          <Text style={styles.continueDuration}>12 / 18 dk · Devam et →</Text>
        </View>
      </TouchableOpacity>

      {/* Section: Sana özel */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Sana özel</Text>
      </View>

      {/* AI Banner */}
      <TouchableOpacity
        style={styles.aiBanner}
        activeOpacity={0.8}
        onPress={() => setActivePage('assistant')}
      >
        <View style={styles.aiSpark}>
          <Text style={styles.aiSparkText}>✧</Text>
        </View>
        <View style={styles.aiContent}>
          <Text style={styles.aiEyebrow}>ROTA AI ASİSTANIN</Text>
          <Text style={styles.aiTitle}>Bugün birlikte çalışalım mı?</Text>
          <Text style={styles.aiDescription}>
            Son denemene göre kavşaklar konusunu tekrar edebilirsin.
          </Text>
        </View>
        <Text style={styles.aiArrow}>↗</Text>
      </TouchableOpacity>

      {/* Section: Son bildirimler */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Son bildirimler</Text>
        <TouchableOpacity
          style={styles.textLink}
          onPress={() => setActivePage('notifications')}
        >
          <Text style={styles.textLinkText}>Hepsi ↗</Text>
        </TouchableOpacity>
      </View>

      {/* Notice Rows */}
      <TouchableOpacity
        style={styles.noticeRow}
        activeOpacity={0.7}
        onPress={() => setActivePage('notifications')}
      >
        <View style={[styles.noticeDot, { backgroundColor: theme.mintBg }]}>
          <Text style={[styles.noticeDotText, { color: theme.mintText }]}>⌁</Text>
        </View>
        <View style={styles.noticeTextWrap}>
          <Text style={styles.noticeTitle}>Direksiyon dersin onaylandı</Text>
          <Text style={styles.noticeTime}>Bugün, 09:12</Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.noticeRow}
        activeOpacity={0.7}
        onPress={() => setActivePage('notifications')}
      >
        <View style={[styles.noticeDot, { backgroundColor: theme.peach }]}>
          <Text style={[styles.noticeDotText, { color: theme.peachText }]}>◷</Text>
        </View>
        <View style={styles.noticeTextWrap}>
          <Text style={styles.noticeTitle}>Taksit ödemen yaklaşıyor</Text>
          <Text style={styles.noticeTime}>Dün, 16:40</Text>
        </View>
      </TouchableOpacity>

      <View style={{ height: 20 }} />
    </ScrollView>
  );
};

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.bg,
    },
    content: {
      paddingHorizontal: 20,
      paddingTop: 10,
      paddingBottom: 24,
    },
    welcome: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    welcomeLeft: {
      flex: 1,
    },
    eyebrow: {
      color: theme.muted,
      fontSize: 10,
      letterSpacing: 1.2,
      fontWeight: '700',
      marginBottom: 6,
    },
    welcomeTitle: {
      fontSize: 28,
      lineHeight: 33,
      fontWeight: '700',
      color: theme.ink,
      letterSpacing: -1,
    },
    welcomeName: {
      color: theme.greenText,
    },
    welcomeSubtitle: {
      fontSize: 12,
      color: theme.muted,
      marginTop: 4,
    },
    avatarLarge: {
      width: 60,
      height: 60,
      borderRadius: 22,
      backgroundColor: '#ebd9c6',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.border,
    },
    avatarLargeText: {
      fontSize: 24,
      fontWeight: '800',
      color: '#614a3a',
    },
    progressCard: {
      borderRadius: 18,
      backgroundColor: theme.green,
      padding: 18,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      position: 'relative',
      overflow: 'hidden',
      height: 116,
    },
    progressCopy: {
      justifyContent: 'center',
      zIndex: 2,
    },
    progressEyebrow: {
      color: theme.accentLightCopy,
      fontSize: 9,
      fontWeight: '700',
      letterSpacing: 1,
    },
    progressValue: {
      fontSize: 30,
      fontWeight: '800',
      color: '#ffffff',
      marginVertical: 2,
    },
    progressSubtext: {
      fontSize: 11,
      color: theme.accentLightCopy,
    },
    ringOuter: {
      width: 76,
      height: 76,
      borderRadius: 38,
      borderWidth: 5,
      borderColor: theme.accentRing,
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 2,
    },
    ringInner: {
      alignItems: 'center',
    },
    ringPercent: {
      fontSize: 16,
      fontWeight: '700',
      color: '#ffffff',
    },
    ringLabel: {
      fontSize: 6,
      fontWeight: '700',
      color: theme.accentLightCopy,
      letterSpacing: 0.8,
    },
    progressLineBg: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: 3,
      backgroundColor: 'rgba(255,255,255,0.2)',
    },
    progressLineFill: {
      height: '100%',
      backgroundColor: theme.accentRing,
    },
    sectionHeading: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 22,
      marginBottom: 10,
    },
    sectionTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.ink,
      letterSpacing: -0.3,
    },
    textLink: {
      padding: 4,
    },
    textLinkText: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.greenText,
    },
    lessonCard: {
      backgroundColor: theme.cardBg,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.border,
      padding: 12,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    lessonIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: theme.mintBg,
      justifyContent: 'center',
      alignItems: 'center',
    },
    lessonIconText: {
      fontSize: 20,
      color: theme.mintText,
    },
    lessonInfo: {
      flex: 1,
      gap: 3,
    },
    miniEyebrow: {
      fontSize: 8,
      fontWeight: '700',
      color: theme.muted,
      letterSpacing: 0.8,
    },
    lessonTitle: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.ink,
    },
    lessonSubtitle: {
      fontSize: 11,
      color: theme.muted,
    },
    arrowBtn: {
      width: 30,
      height: 30,
      borderRadius: 9,
      backgroundColor: theme.surface2,
      justifyContent: 'center',
      alignItems: 'center',
    },
    arrowBtnText: {
      fontSize: 14,
      color: theme.greenText,
      fontWeight: '700',
    },
    metricGrid: {
      flexDirection: 'row',
      gap: 10,
      marginTop: 10,
    },
    metricCard: {
      flex: 1,
      backgroundColor: theme.cardBg,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.border,
      padding: 13,
    },
    metricTop: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    metricIconWrap: {
      width: 24,
      height: 24,
      borderRadius: 8,
      justifyContent: 'center',
      alignItems: 'center',
    },
    metricIconText: {
      fontSize: 12,
      fontWeight: '700',
    },
    metricEyebrow: {
      fontSize: 8,
      fontWeight: '700',
      color: theme.muted,
      letterSpacing: 0.8,
    },
    metricValue: {
      fontSize: 22,
      fontWeight: '800',
      color: theme.ink,
      marginVertical: 6,
    },
    smallUnit: {
      fontSize: 12,
      color: theme.muted,
      fontWeight: '500',
    },
    metricLink: {
      fontSize: 9,
      fontWeight: '700',
      color: theme.greenText,
    },
    continueCard: {
      backgroundColor: theme.cardBg,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.border,
      padding: 10,
      flexDirection: 'row',
      gap: 12,
      alignItems: 'center',
    },
    videoThumb: {
      width: 82,
      height: 70,
      borderRadius: 10,
      backgroundColor: theme.videoThumbBg,
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
    },
    playIcon: {
      color: '#ffffff',
      fontSize: 16,
    },
    thumbTime: {
      position: 'absolute',
      bottom: 5,
      right: 6,
      color: '#ffffff',
      fontSize: 8,
      fontWeight: '600',
    },
    continueInfo: {
      flex: 1,
      gap: 4,
    },
    continueTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.ink,
    },
    tinyProgressBg: {
      height: 4,
      backgroundColor: theme.surface2,
      borderRadius: 3,
      overflow: 'hidden',
      marginVertical: 2,
    },
    tinyProgressFill: {
      height: '100%',
      backgroundColor: theme.accentBar,
      borderRadius: 3,
    },
    continueDuration: {
      fontSize: 9,
      color: theme.subtleText,
    },
    aiBanner: {
      backgroundColor: theme.lavender,
      borderRadius: 14,
      padding: 13,
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 11,
      position: 'relative',
    },
    aiSpark: {
      width: 30,
      height: 30,
      borderRadius: 10,
      backgroundColor: theme.cardBg,
      justifyContent: 'center',
      alignItems: 'center',
    },
    aiSparkText: {
      color: theme.lavenderText,
      fontSize: 16,
    },
    aiContent: {
      flex: 1,
      paddingRight: 16,
    },
    aiEyebrow: {
      fontSize: 8,
      fontWeight: '700',
      color: theme.lavenderText,
      letterSpacing: 0.8,
    },
    aiTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.ink,
      marginTop: 2,
      marginBottom: 3,
    },
    aiDescription: {
      fontSize: 10,
      color: theme.muted,
      lineHeight: 14,
    },
    aiArrow: {
      position: 'absolute',
      right: 12,
      top: 13,
      color: theme.lavenderText,
      fontSize: 14,
      fontWeight: '700',
    },
    noticeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 11,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    noticeDot: {
      width: 32,
      height: 32,
      borderRadius: 10,
      justifyContent: 'center',
      alignItems: 'center',
    },
    noticeDotText: {
      fontSize: 14,
      fontWeight: '700',
    },
    noticeTextWrap: {
      flex: 1,
      gap: 3,
    },
    noticeTitle: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.ink,
    },
    noticeTime: {
      fontSize: 9,
      color: theme.muted,
    },
  });
