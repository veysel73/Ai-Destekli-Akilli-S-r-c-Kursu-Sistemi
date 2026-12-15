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

export const ExamsScreen = () => {
  const { setActivePage, startQuiz, showToast, theme } = useApp();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Page Title */}
      <View style={styles.pageTitle}>
        <Text style={styles.eyebrow}>BİLGİNİ PEKİŞTİR</Text>
        <Text style={styles.title}>
          Sınavlar<Text style={styles.titleDot}>.</Text>
        </Text>
        <Text style={styles.subtitle}>Hazır olduğunda başla, kendi hızında ilerle.</Text>
      </View>

      {/* Exam Highlight Card */}
      <View style={styles.examHighlight}>
        <Text style={styles.highlightOrbit}>✳</Text>
        <Text style={styles.highlightEyebrow}>SON DENEME PUANIN</Text>
        <Text style={styles.highlightScore}>
          82<Text style={styles.scoreUnit}>/100</Text>
        </Text>
        <Text style={styles.examTrend}>↗ Önceki sınavından 8 puan yüksek</Text>

        <View style={styles.scoreBars}>
          {[35, 58, 44, 68, 48, 77, 63, 88, 68, 97, 85].map((h, i) => (
            <View
              key={i}
              style={[
                styles.bar,
                { height: `${h}%` },
                i === 10 && styles.barHighlight,
              ]}
            />
          ))}
        </View>
      </View>

      {/* Section: Nasıl çalışalım? */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Nasıl çalışalım?</Text>
      </View>

      {/* Exam Options */}
      <View style={styles.examOptions}>
        <TouchableOpacity
          style={[styles.examOption, SHADOWS.card]}
          activeOpacity={0.8}
          onPress={startQuiz}
        >
          <View style={[styles.optionIcon, { backgroundColor: theme.lavender }]}>
            <Text style={[styles.optionIconText, { color: theme.lavenderText }]}>◷</Text>
          </View>
          <View style={styles.optionInfo}>
            <Text style={styles.optionTitle}>Online deneme sınavı</Text>
            <Text style={styles.optionSub}>50 soru · 45 dakika</Text>
          </View>
          <Text style={styles.arrowIcon}>↗</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.examOption, SHADOWS.card]}
          activeOpacity={0.8}
          onPress={startQuiz}
        >
          <View style={[styles.optionIcon, { backgroundColor: theme.mintBg }]}>
            <Text style={[styles.optionIconText, { color: theme.mintText }]}>◈</Text>
          </View>
          <View style={styles.optionInfo}>
            <Text style={styles.optionTitle}>Konu bazlı test</Text>
            <Text style={styles.optionSub}>İstediğin konudan başla</Text>
          </View>
          <Text style={styles.arrowIcon}>↗</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.examOption, SHADOWS.card]}
          activeOpacity={0.8}
          onPress={startQuiz}
        >
          <View style={[styles.optionIcon, { backgroundColor: theme.peach }]}>
            <Text style={[styles.optionIconText, { color: theme.peachText }]}>✳</Text>
          </View>
          <View style={styles.optionInfo}>
            <Text style={styles.optionTitle}>Rastgele soru çöz</Text>
            <Text style={styles.optionSub}>Hızlı tekrar · 10 soru</Text>
          </View>
          <Text style={styles.arrowIcon}>↗</Text>
        </TouchableOpacity>
      </View>

      {/* Section: Başarı istatistikleri */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Başarı istatistikleri</Text>
        <TouchableOpacity
          style={styles.textLink}
          onPress={() => showToast('Son 30 günlük veriler yüklendi.')}
        >
          <Text style={styles.textLinkText}>Son 30 gün</Text>
        </TouchableOpacity>
      </View>

      {/* Stat Card */}
      <View style={[styles.statCard, SHADOWS.card]}>
        <View style={styles.statBigWrap}>
          <Text style={styles.statBig}>%84</Text>
          <Text style={styles.statBigLabel}>GENEL BAŞARI</Text>
        </View>

        <View style={styles.statBarsWrap}>
          <View style={styles.statRow}>
            <Text style={styles.statSubject}>Trafik</Text>
            <View style={styles.statBarBg}>
              <View style={[styles.statBarFill, { width: '86%' }]} />
            </View>
            <Text style={styles.statPercent}>%86</Text>
          </View>

          <View style={styles.statRow}>
            <Text style={styles.statSubject}>İlk yardım</Text>
            <View style={styles.statBarBg}>
              <View style={[styles.statBarFill, { width: '78%' }]} />
            </View>
            <Text style={styles.statPercent}>%78</Text>
          </View>

          <View style={styles.statRow}>
            <Text style={styles.statSubject}>Araç tekniği</Text>
            <View style={styles.statBarBg}>
              <View style={[styles.statBarFill, { width: '91%' }]} />
            </View>
            <Text style={styles.statPercent}>%91</Text>
          </View>
        </View>
      </View>

      {/* Section: Geçmiş sınavlar */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Geçmiş sınavlar</Text>
        <TouchableOpacity
          style={styles.textLink}
          onPress={() => showToast('Tüm geçmiş sınavlar açılıyor…')}
        >
          <Text style={styles.textLinkText}>Tümü →</Text>
        </TouchableOpacity>
      </View>

      {/* History Rows */}
      <View style={styles.historyRow}>
        <View style={styles.historyBadge}>
          <Text style={styles.historyBadgeText}>82</Text>
        </View>
        <View style={styles.historyInfo}>
          <Text style={styles.historyTitle}>Genel deneme #4</Text>
          <Text style={styles.historySub}>2 Kasım · 38 dk</Text>
        </View>
        <View style={styles.passedBadge}>
          <Text style={styles.passedText}>Başarılı</Text>
        </View>
      </View>

      <View style={styles.historyRow}>
        <View style={styles.historyBadge}>
          <Text style={styles.historyBadgeText}>74</Text>
        </View>
        <View style={styles.historyInfo}>
          <Text style={styles.historyTitle}>Genel deneme #3</Text>
          <Text style={styles.historySub}>29 Ekim · 41 dk</Text>
        </View>
        <View style={styles.passedBadge}>
          <Text style={styles.passedText}>Başarılı</Text>
        </View>
      </View>

      {/* Result CTA */}
      <TouchableOpacity
        style={styles.resultCta}
        activeOpacity={0.8}
        onPress={() => setActivePage('result')}
      >
        <Text style={styles.resultCtaText}>Son sınav sonucunu incele ↗</Text>
      </TouchableOpacity>

      <View style={{ height: 24 }} />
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
    pageTitle: {
      paddingVertical: 12,
    },
    eyebrow: {
      color: theme.muted,
      fontSize: 10,
      letterSpacing: 1.2,
      fontWeight: '700',
      marginBottom: 6,
    },
    title: {
      fontSize: 28,
      fontWeight: '800',
      color: theme.ink,
      letterSpacing: -1,
    },
    titleDot: {
      color: theme.titleDot,
    },
    subtitle: {
      fontSize: 12,
      color: theme.muted,
      marginTop: 4,
    },
    examHighlight: {
      borderRadius: 18,
      backgroundColor: theme.green,
      padding: 18,
      position: 'relative',
      overflow: 'hidden',
      marginTop: 6,
      marginBottom: 10,
    },
    highlightOrbit: {
      position: 'absolute',
      right: 15,
      top: 6,
      fontSize: 48,
      color: 'rgba(255,255,255,0.18)',
    },
    highlightEyebrow: {
      color: theme.accentLightCopy,
      fontSize: 9,
      fontWeight: '700',
      letterSpacing: 1,
    },
    highlightScore: {
      fontSize: 36,
      fontWeight: '800',
      color: '#ffffff',
      marginVertical: 4,
    },
    scoreUnit: {
      fontSize: 16,
      fontWeight: '500',
      color: theme.accentLightCopy,
    },
    examTrend: {
      fontSize: 11,
      color: theme.accentLightCopy,
      marginBottom: 26,
    },
    scoreBars: {
      position: 'absolute',
      right: 18,
      bottom: 16,
      height: 42,
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: 4,
    },
    bar: {
      width: 5,
      borderRadius: 3,
      backgroundColor: theme.accentRing,
    },
    barHighlight: {
      backgroundColor: '#ffffff',
    },
    sectionHeading: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 20,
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
    examOptions: {
      gap: 8,
    },
    examOption: {
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 14,
      padding: 12,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    optionIcon: {
      width: 36,
      height: 36,
      borderRadius: 11,
      justifyContent: 'center',
      alignItems: 'center',
    },
    optionIconText: {
      fontSize: 16,
      fontWeight: '700',
    },
    optionInfo: {
      flex: 1,
      gap: 3,
    },
    optionTitle: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.ink,
    },
    optionSub: {
      fontSize: 10,
      color: theme.muted,
    },
    arrowIcon: {
      fontSize: 14,
      color: theme.muted,
      fontWeight: '700',
    },
    statCard: {
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 14,
      padding: 14,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
    },
    statBigWrap: {
      alignItems: 'center',
    },
    statBig: {
      fontSize: 26,
      fontWeight: '800',
      color: theme.greenText,
    },
    statBigLabel: {
      fontSize: 8,
      fontWeight: '700',
      color: theme.muted,
      letterSpacing: 0.8,
      marginTop: 2,
    },
    statBarsWrap: {
      flex: 1,
      gap: 10,
    },
    statRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    statSubject: {
      width: 72,
      fontSize: 10,
      color: theme.muted,
    },
    statBarBg: {
      flex: 1,
      height: 6,
      backgroundColor: theme.statBarBg,
      borderRadius: 4,
      overflow: 'hidden',
    },
    statBarFill: {
      height: '100%',
      backgroundColor: theme.statBarFill,
      borderRadius: 4,
    },
    statPercent: {
      width: 28,
      fontSize: 10,
      color: theme.muted,
      textAlign: 'right',
    },
    historyRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    historyBadge: {
      width: 36,
      height: 36,
      borderRadius: 11,
      backgroundColor: theme.mintBg,
      justifyContent: 'center',
      alignItems: 'center',
    },
    historyBadgeText: {
      color: theme.mintText,
      fontSize: 13,
      fontWeight: '800',
    },
    historyInfo: {
      flex: 1,
      gap: 3,
    },
    historyTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.ink,
    },
    historySub: {
      fontSize: 10,
      color: theme.muted,
    },
    passedBadge: {
      backgroundColor: theme.mintBg,
      paddingVertical: 5,
      paddingHorizontal: 8,
      borderRadius: 8,
    },
    passedText: {
      fontSize: 10,
      color: theme.mintText,
      fontWeight: '600',
    },
    resultCta: {
      marginTop: 14,
      padding: 13,
      borderRadius: 12,
      backgroundColor: theme.lavender,
      alignItems: 'center',
      justifyContent: 'center',
    },
    resultCtaText: {
      color: theme.lavenderText,
      fontSize: 12,
      fontWeight: '700',
    },
  });
