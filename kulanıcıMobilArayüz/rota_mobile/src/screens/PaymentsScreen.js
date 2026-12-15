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

export const PaymentsScreen = () => {
  const { showToast, theme } = useApp();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Page Title */}
      <View style={styles.pageTitle}>
        <Text style={styles.eyebrow}>ÖDEME PLANIN</Text>
        <Text style={styles.title}>
          Ödemelerim<Text style={styles.titleDot}>.</Text>
        </Text>
        <Text style={styles.subtitle}>Her adımda ne kadar kaldığını bil.</Text>
      </View>

      {/* Payment Total Card */}
      <View style={styles.paymentTotalCard}>
        <Text style={styles.watermark}>₺</Text>
        <Text style={styles.totalEyebrow}>KALAN TOPLAM BORÇ</Text>
        <Text style={styles.totalAmount}>
          ₺4.250<Text style={styles.cents}>,00</Text>
        </Text>

        <View style={styles.paymentProgressBg}>
          <View style={[styles.paymentProgressFill, { width: '66%' }]} />
        </View>

        <View style={styles.paymentSummary}>
          <Text style={styles.summaryText}>₺8.250 ödendi</Text>
          <Text style={styles.summaryText}>Toplam ₺12.500</Text>
        </View>
      </View>

      {/* Payment Stats Grid */}
      <View style={styles.paymentStats}>
        <View style={styles.statCol}>
          <Text style={styles.statLabel}>ÖDENEN</Text>
          <Text style={styles.statValue}>₺8.250</Text>
        </View>
        <View style={[styles.statCol, { borderRightWidth: 0 }]}>
          <Text style={styles.statLabel}>KALAN TAKSİT</Text>
          <Text style={styles.statValue}>
            2 <Text style={styles.statSmall}>/ 4</Text>
          </Text>
        </View>
      </View>

      {/* Button: Online ödeme yap */}
      <TouchableOpacity
        style={styles.primaryBtn}
        activeOpacity={0.8}
        onPress={() => showToast('Güvenli ödeme adımına yönlendiriliyorsun…')}
      >
        <Text style={styles.primaryBtnText}>₺ Online ödeme yap</Text>
      </TouchableOpacity>

      {/* Section: Taksit planın */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Taksit planın</Text>
        <TouchableOpacity
          style={styles.textLink}
          onPress={() => showToast('Tüm taksit planı açılıyor…')}
        >
          <Text style={styles.textLinkText}>Tüm plan →</Text>
        </TouchableOpacity>
      </View>

      {/* Installment Rows */}
      <View style={[styles.installmentRow, styles.rowOverdue]}>
        <View style={[styles.installmentIcon, { backgroundColor: theme.peach }]}>
          <Text style={[styles.installmentIconText, { color: theme.peachText }]}>!</Text>
        </View>
        <View style={styles.installmentInfo}>
          <Text style={styles.installmentTitle}>3. taksit</Text>
          <Text style={styles.installmentSub}>25 Ekim 2026 · Gecikmiş</Text>
          <Text style={styles.overdueLabel}>Gecikmiş</Text>
        </View>
        <Text style={styles.installmentAmount}>₺2.125</Text>
      </View>

      <View style={styles.installmentRow}>
        <View style={[styles.installmentIcon, { backgroundColor: theme.lavender }]}>
          <Text style={[styles.installmentIconText, { color: theme.lavenderText }]}>◷</Text>
        </View>
        <View style={styles.installmentInfo}>
          <Text style={styles.installmentTitle}>4. taksit</Text>
          <Text style={styles.installmentSub}>25 Kasım 2026</Text>
          <Text style={styles.dueLabel}>Yaklaşıyor</Text>
        </View>
        <Text style={styles.installmentAmount}>₺2.125</Text>
      </View>

      {/* Section: Ödeme geçmişi */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Ödeme geçmişi</Text>
        <TouchableOpacity
          style={styles.textLink}
          onPress={() => showToast('Makbuzlar listesi açılıyor…')}
        >
          <Text style={styles.textLinkText}>Makbuzlar →</Text>
        </TouchableOpacity>
      </View>

      {/* Payment History Rows */}
      <View style={styles.historyRow}>
        <View style={styles.paymentCheck}>
          <Text style={styles.paymentCheckText}>✓</Text>
        </View>
        <View style={styles.historyInfo}>
          <Text style={styles.historyTitle}>2. taksit · 25 Eylül</Text>
          <View style={styles.receiptLine}>
            <Text style={styles.historySub}>Visa ···· 4821</Text>
            <TouchableOpacity onPress={() => showToast('Makbuz indiriliyor…')}>
              <Text style={styles.receiptBtn}>Makbuz ↓</Text>
            </TouchableOpacity>
          </View>
        </View>
        <Text style={styles.historyAmount}>₺2.125</Text>
      </View>

      <View style={styles.historyRow}>
        <View style={styles.paymentCheck}>
          <Text style={styles.paymentCheckText}>✓</Text>
        </View>
        <View style={styles.historyInfo}>
          <Text style={styles.historyTitle}>1. taksit · 25 Ağustos</Text>
          <View style={styles.receiptLine}>
            <Text style={styles.historySub}>Havale · 25 Ağu 2026</Text>
            <TouchableOpacity onPress={() => showToast('Makbuz indiriliyor…')}>
              <Text style={styles.receiptBtn}>Makbuz ↓</Text>
            </TouchableOpacity>
          </View>
        </View>
        <Text style={styles.historyAmount}>₺2.125</Text>
      </View>

      {/* Section: Ödeme durumları */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Ödeme durumları</Text>
      </View>

      <View style={[styles.statusKeyCard, SHADOWS.card]}>
        <Text style={styles.keyPaid}>● Başarılı</Text>
        <Text style={styles.keyFailed}>● Başarısız</Text>
        <Text style={styles.keyWaiting}>● Bekleyen</Text>
      </View>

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
    paymentTotalCard: {
      backgroundColor: theme.green,
      borderRadius: 18,
      padding: 18,
      position: 'relative',
      overflow: 'hidden',
      marginTop: 6,
    },
    watermark: {
      position: 'absolute',
      right: 20,
      top: 0,
      fontSize: 78,
      fontWeight: '800',
      color: 'rgba(255,255,255,0.08)',
    },
    totalEyebrow: {
      color: theme.accentLightCopy,
      fontSize: 9,
      fontWeight: '700',
      letterSpacing: 1,
    },
    totalAmount: {
      fontSize: 32,
      fontWeight: '800',
      color: '#ffffff',
      marginVertical: 6,
    },
    cents: {
      fontSize: 16,
      color: theme.accentLightCopy,
      fontWeight: '500',
    },
    paymentProgressBg: {
      height: 6,
      borderRadius: 4,
      backgroundColor: 'rgba(255,255,255,0.22)',
      overflow: 'hidden',
      marginTop: 6,
      marginBottom: 8,
    },
    paymentProgressFill: {
      height: '100%',
      backgroundColor: theme.accentRing,
      borderRadius: 4,
    },
    paymentSummary: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    summaryText: {
      fontSize: 10,
      color: theme.accentLightCopy,
    },
    paymentStats: {
      flexDirection: 'row',
      marginVertical: 14,
    },
    statCol: {
      flex: 1,
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRightWidth: 1,
      borderRightColor: theme.border,
      gap: 4,
    },
    statLabel: {
      fontSize: 9,
      color: theme.muted,
      fontWeight: '700',
      letterSpacing: 0.8,
    },
    statValue: {
      fontSize: 17,
      fontWeight: '700',
      color: theme.ink,
    },
    statSmall: {
      fontSize: 11,
      color: theme.muted,
      fontWeight: '500',
    },
    primaryBtn: {
      height: 48,
      borderRadius: 14,
      backgroundColor: theme.green,
      justifyContent: 'center',
      alignItems: 'center',
      marginVertical: 4,
    },
    primaryBtnText: {
      color: '#ffffff',
      fontSize: 13,
      fontWeight: '700',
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
    installmentRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 13,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    rowOverdue: {
      paddingBottom: 16,
    },
    installmentIcon: {
      width: 28,
      height: 28,
      borderRadius: 8,
      justifyContent: 'center',
      alignItems: 'center',
    },
    installmentIconText: {
      fontSize: 14,
      fontWeight: '700',
    },
    installmentInfo: {
      flex: 1,
      gap: 2,
    },
    installmentTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.ink,
    },
    installmentSub: {
      fontSize: 10,
      color: theme.muted,
    },
    overdueLabel: {
      fontSize: 9,
      color: theme.overdueLabel,
      fontWeight: '600',
      marginTop: 2,
    },
    dueLabel: {
      fontSize: 9,
      color: theme.dueLabel,
      fontWeight: '600',
      marginTop: 2,
    },
    installmentAmount: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.ink,
    },
    historyRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    paymentCheck: {
      width: 28,
      height: 28,
      borderRadius: 8,
      backgroundColor: theme.mintBg,
      justifyContent: 'center',
      alignItems: 'center',
    },
    paymentCheckText: {
      color: theme.mintText,
      fontSize: 13,
      fontWeight: '700',
    },
    historyInfo: {
      flex: 1,
      gap: 2,
    },
    historyTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.ink,
    },
    receiptLine: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    historySub: {
      fontSize: 10,
      color: theme.muted,
    },
    receiptBtn: {
      fontSize: 9,
      color: theme.greenText,
      fontWeight: '700',
    },
    historyAmount: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.ink,
    },
    statusKeyCard: {
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 12,
      flexDirection: 'row',
      gap: 16,
    },
    keyPaid: {
      fontSize: 10,
      color: theme.keyPaid,
      fontWeight: '600',
    },
    keyFailed: {
      fontSize: 10,
      color: theme.keyFailed,
      fontWeight: '600',
    },
    keyWaiting: {
      fontSize: 10,
      color: theme.keyWaiting,
      fontWeight: '600',
    },
  });
