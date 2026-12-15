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

export const QuizResultScreen = () => {
  const { setActivePage, quizScore, startQuiz, user, showToast, theme, dateInfo } = useApp();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Back Link */}
      <TouchableOpacity
        style={styles.backLink}
        onPress={() => setActivePage('exams')}
      >
        <Text style={styles.backLinkText}>← Sınavlar</Text>
      </TouchableOpacity>

      {/* Result Head */}
      <View style={styles.resultHead}>
        <View style={styles.resultStar}>
          <Text style={styles.resultStarText}>✳</Text>
        </View>
        <Text style={styles.eyebrow}>{dateInfo.resultHeader}</Text>
        <Text style={styles.resultTitle}>
          Harika iş,{'\n'}
          <Text style={styles.resultName}>{user.shortName}!</Text>
        </Text>
        <Text style={styles.resultSubtitle}>Bir önceki sınavından daha iyisin.</Text>
      </View>

      {/* Result Score Card */}
      <View style={[styles.resultScoreCard, SHADOWS.card]}>
        <View style={styles.resultRing}>
          <Text style={styles.resultRingScore}>{quizScore}</Text>
          <Text style={styles.resultRingLabel}>PUAN</Text>
        </View>

        <View style={styles.resultCounts}>
          <View style={styles.countItem}>
            <View style={[styles.countDot, { backgroundColor: '#4d9c6f' }]} />
            <Text style={styles.countNumber}>41</Text>
            <Text style={styles.countLabel}>Doğru</Text>
          </View>

          <View style={styles.countItem}>
            <View style={[styles.countDot, { backgroundColor: '#d67667' }]} />
            <Text style={styles.countNumber}>9</Text>
            <Text style={styles.countLabel}>Yanlış</Text>
          </View>

          <View style={styles.countItem}>
            <View style={[styles.countDot, { backgroundColor: '#b4bcb6' }]} />
            <Text style={styles.countNumber}>0</Text>
            <Text style={styles.countLabel}>Boş</Text>
          </View>
        </View>
      </View>

      {/* Section: Konu bazlı başarı */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Konu bazlı başarı</Text>
        <TouchableOpacity
          style={styles.textLink}
          onPress={() => showToast('Detaylı konu analizi açılıyor…')}
        >
          <Text style={styles.textLinkText}>Detay ↗</Text>
        </TouchableOpacity>
      </View>

      {/* Subject Bars */}
      <View style={[styles.statCard, SHADOWS.card]}>
        <View style={styles.statRow}>
          <Text style={styles.statSubject}>Trafik ve çevre</Text>
          <View style={styles.statBarBg}>
            <View style={[styles.statBarFill, { width: '85%' }]} />
          </View>
          <Text style={styles.statRatio}>17/20</Text>
        </View>

        <View style={styles.statRow}>
          <Text style={styles.statSubject}>İlk yardım</Text>
          <View style={styles.statBarBg}>
            <View style={[styles.statBarFill, { width: '75%' }]} />
          </View>
          <Text style={styles.statRatio}>15/20</Text>
        </View>

        <View style={styles.statRow}>
          <Text style={styles.statSubject}>Araç tekniği</Text>
          <View style={styles.statBarBg}>
            <View style={[styles.statBarFill, { width: '90%' }]} />
          </View>
          <Text style={styles.statRatio}>9/10</Text>
        </View>
      </View>

      {/* Section: Tekrar etmen iyi olur */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Tekrar etmen iyi olur</Text>
        <TouchableOpacity
          style={styles.textLink}
          onPress={() => setActivePage('assistant')}
        >
          <Text style={styles.textLinkText}>Asistana sor ✧</Text>
        </TouchableOpacity>
      </View>

      {/* Wrong Question Rows */}
      <TouchableOpacity
        style={[styles.wrongRow, SHADOWS.card]}
        activeOpacity={0.8}
        onPress={() => setActivePage('lesson')}
      >
        <View style={styles.wrongBadge}>
          <Text style={styles.wrongBadgeText}>!</Text>
        </View>
        <View style={styles.wrongInfo}>
          <Text style={styles.wrongTitle}>Kavşaklarda geçiş önceliği</Text>
          <Text style={styles.wrongSub}>
            Soru 8 · Senin cevabın: B · Doğru cevap: A
          </Text>
        </View>
        <Text style={styles.wrongArrow}>↗</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.wrongRow, SHADOWS.card]}
        activeOpacity={0.8}
        onPress={() => setActivePage('lesson')}
      >
        <View style={styles.wrongBadge}>
          <Text style={styles.wrongBadgeText}>!</Text>
        </View>
        <View style={styles.wrongInfo}>
          <Text style={styles.wrongTitle}>Yaralanmalarda ilk yardım</Text>
          <Text style={styles.wrongSub}>
            Soru 21 · Senin cevabın: C · Doğru cevap: B
          </Text>
        </View>
        <Text style={styles.wrongArrow}>↗</Text>
      </TouchableOpacity>

      {/* Action Buttons */}
      <TouchableOpacity
        style={styles.primaryBtn}
        activeOpacity={0.8}
        onPress={startQuiz}
      >
        <Text style={styles.primaryBtnText}>↻ Tekrar çöz</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.quietBtn}
        activeOpacity={0.8}
        onPress={() => setActivePage('assistant')}
      >
        <Text style={styles.quietBtnText}>✧ Kişisel asistanınla çalış</Text>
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
    backLink: {
      paddingVertical: 8,
    },
    backLinkText: {
      color: theme.greenText,
      fontSize: 12,
      fontWeight: '600',
    },
    resultHead: {
      alignItems: 'center',
      paddingVertical: 12,
    },
    resultStar: {
      width: 48,
      height: 48,
      borderRadius: 16,
      backgroundColor: theme.mintBg,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 10,
    },
    resultStarText: {
      color: theme.mintText,
      fontSize: 24,
    },
    eyebrow: {
      color: theme.muted,
      fontSize: 9,
      letterSpacing: 1.2,
      fontWeight: '700',
      marginBottom: 6,
    },
    resultTitle: {
      fontSize: 28,
      lineHeight: 33,
      fontWeight: '800',
      color: theme.ink,
      textAlign: 'center',
    },
    resultName: {
      color: theme.greenText,
    },
    resultSubtitle: {
      fontSize: 11,
      color: theme.muted,
      marginTop: 6,
    },
    resultScoreCard: {
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 18,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-around',
      marginVertical: 14,
    },
    resultRing: {
      width: 86,
      height: 86,
      borderRadius: 43,
      borderWidth: 6,
      borderColor: theme.accentBar,
      borderRightColor: theme.surface2,
      justifyContent: 'center',
      alignItems: 'center',
    },
    resultRingScore: {
      fontSize: 26,
      fontWeight: '800',
      color: theme.ink,
    },
    resultRingLabel: {
      fontSize: 8,
      fontWeight: '700',
      color: theme.muted,
      letterSpacing: 0.8,
    },
    resultCounts: {
      flexDirection: 'row',
      gap: 16,
    },
    countItem: {
      alignItems: 'center',
      gap: 3,
    },
    countDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      marginBottom: 2,
    },
    countNumber: {
      fontSize: 16,
      fontWeight: '800',
      color: theme.ink,
    },
    countLabel: {
      fontSize: 9,
      color: theme.muted,
      fontWeight: '600',
    },
    sectionHeading: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 18,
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
    statCard: {
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 14,
      padding: 16,
      gap: 12,
    },
    statRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    statSubject: {
      width: 90,
      fontSize: 11,
      color: theme.muted,
      fontWeight: '500',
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
    statRatio: {
      width: 38,
      fontSize: 11,
      color: theme.muted,
      textAlign: 'right',
      fontWeight: '600',
    },
    wrongRow: {
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 13,
      padding: 12,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 8,
    },
    wrongBadge: {
      width: 26,
      height: 26,
      borderRadius: 8,
      backgroundColor: theme.peach,
      justifyContent: 'center',
      alignItems: 'center',
    },
    wrongBadgeText: {
      color: theme.peachText,
      fontSize: 14,
      fontWeight: '800',
    },
    wrongInfo: {
      flex: 1,
      gap: 3,
    },
    wrongTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.ink,
    },
    wrongSub: {
      fontSize: 10,
      color: theme.muted,
    },
    wrongArrow: {
      fontSize: 14,
      color: theme.muted,
      fontWeight: '700',
    },
    primaryBtn: {
      height: 48,
      borderRadius: 14,
      backgroundColor: theme.green,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 14,
    },
    primaryBtnText: {
      color: '#ffffff',
      fontSize: 13,
      fontWeight: '700',
    },
    quietBtn: {
      height: 44,
      borderRadius: 13,
      backgroundColor: theme.lavender,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 10,
    },
    quietBtnText: {
      color: theme.lavenderText,
      fontSize: 12,
      fontWeight: '700',
    },
  });
