import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useApp } from '../context/AppContext';

export const LessonDetailScreen = () => {
  const { setActivePage, showToast, isLessonCompleted, setIsLessonCompleted, theme } = useApp();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [activeTab, setActiveTab] = useState('content'); // content, docs

  const handleComplete = () => {
    setIsLessonCompleted(true);
    showToast('Dersin tamamlandı olarak işaretlendi!');
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Back Link */}
      <TouchableOpacity
        style={styles.backLink}
        onPress={() => setActivePage('courses')}
      >
        <Text style={styles.backLinkText}>← Eğitimlerim</Text>
      </TouchableOpacity>

      {/* Page Title */}
      <View style={styles.pageTitle}>
        <Text style={styles.eyebrow}>TRAFİK VE ÇEVRE · DERS 04</Text>
        <Text style={styles.title}>
          Kavşaklarda{'\n'}geçiş önceliği<Text style={styles.titleDot}>.</Text>
        </Text>
        <Text style={styles.subtitle}>
          Kavşaklarda güvenli ve doğru geçişin temel kuralları.
        </Text>
      </View>

      {/* Lesson Video Placeholder */}
      <View style={styles.lessonVideo}>
        <TouchableOpacity
          style={styles.playCircle}
          activeOpacity={0.8}
          onPress={() => showToast('Video oynatılıyor…')}
        >
          <Text style={styles.playArrow}>▶</Text>
        </TouchableOpacity>
        <Text style={styles.videoTimer}>▶ 08:24 / 12:06</Text>
        <View style={styles.videoBarBg}>
          <View style={[styles.videoBarFill, { width: '68%' }]} />
        </View>
      </View>

      {/* Tab Row */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'content' && styles.tabBtnActive]}
          onPress={() => setActiveTab('content')}
        >
          <Text style={[styles.tabText, activeTab === 'content' && styles.tabTextActive]}>
            Ders içeriği
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'docs' && styles.tabBtnActive]}
          onPress={() => setActiveTab('docs')}
        >
          <Text style={[styles.tabText, activeTab === 'docs' && styles.tabTextActive]}>
            Dokümanlar <Text style={styles.tabBadge}>2</Text>
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'content' ? (
        <>
          {/* Body Copy */}
          <Text style={styles.bodyCopy}>
            Kontrolsüz kavşaklarda geçiş hakkı, trafik işaretlerine ve yolun durumuna
            göre belirlenir. Güvenli sürüş için kavşağa yaklaşırken hızınızı azaltın ve
            çevrenizi kontrol edin.
          </Text>

          {/* Tip Card */}
          <View style={styles.tipCard}>
            <Text style={styles.tipIcon}>✧</Text>
            <View style={styles.tipTextWrap}>
              <Text style={styles.tipTitle}>Hatırlatma</Text>
              <Text style={styles.tipBody}>
                Soldan gelen araca yol vermen gerektiğini unutma.
              </Text>
            </View>
          </View>
        </>
      ) : null}

      {/* Document Row */}
      <View style={styles.docRow}>
        <View style={styles.pdfIcon}>
          <Text style={styles.pdfIconText}>PDF</Text>
        </View>
        <View style={styles.docInfo}>
          <Text style={styles.docTitle}>Kavşaklar konu özeti</Text>
          <Text style={styles.docSub}>PDF · 1,2 MB</Text>
        </View>
        <TouchableOpacity
          style={styles.downloadBtn}
          onPress={() => showToast('Doküman indiriliyor…')}
        >
          <Text style={styles.downloadIcon}>↓</Text>
        </TouchableOpacity>
      </View>

      {/* Lesson Completion Status */}
      <View style={styles.lessonCompletion}>
        <View>
          <Text style={styles.completionTitle}>Ders ilerlemesi</Text>
          <Text style={styles.completionSubtitle}>Videonun %70'i tamamlandı</Text>
        </View>
        <Text style={styles.completionPercent}>%70</Text>
      </View>

      <View style={styles.tinyProgressBg}>
        <View style={[styles.tinyProgressFill, { width: '70%' }]} />
      </View>

      {/* Complete Button */}
      <TouchableOpacity
        style={[
          styles.completeBtn,
          isLessonCompleted && { backgroundColor: theme.greenDark },
        ]}
        activeOpacity={0.8}
        onPress={handleComplete}
      >
        <Text style={styles.completeBtnText}>
          {isLessonCompleted ? '✓ Ders tamamlandı' : '✓ Tamamlandı olarak işaretle'}
        </Text>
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
    pageTitle: {
      paddingVertical: 10,
    },
    eyebrow: {
      color: theme.muted,
      fontSize: 9,
      letterSpacing: 1.2,
      fontWeight: '700',
      marginBottom: 6,
    },
    title: {
      fontSize: 26,
      fontWeight: '800',
      color: theme.ink,
      letterSpacing: -1,
      lineHeight: 32,
    },
    titleDot: {
      color: theme.titleDot,
    },
    subtitle: {
      fontSize: 12,
      color: theme.muted,
      marginTop: 4,
    },
    lessonVideo: {
      height: 190,
      borderRadius: 16,
      backgroundColor: theme.lessonVideoBg,
      marginVertical: 12,
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
      overflow: 'hidden',
    },
    playCircle: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: 'rgba(255,255,255,0.92)',
      justifyContent: 'center',
      alignItems: 'center',
      paddingLeft: 3,
    },
    playArrow: {
      fontSize: 18,
      color: theme.green,
    },
    videoTimer: {
      position: 'absolute',
      bottom: 12,
      left: 14,
      color: '#ffffff',
      fontSize: 10,
      fontWeight: '600',
    },
    videoBarBg: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: 4,
      backgroundColor: 'rgba(255,255,255,0.3)',
    },
    videoBarFill: {
      height: '100%',
      backgroundColor: theme.accentRing,
    },
    tabRow: {
      flexDirection: 'row',
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      marginTop: 10,
      marginBottom: 14,
    },
    tabBtn: {
      flex: 1,
      paddingVertical: 12,
      alignItems: 'center',
    },
    tabBtnActive: {
      borderBottomWidth: 2,
      borderBottomColor: theme.green,
    },
    tabText: {
      fontSize: 12,
      color: theme.muted,
      fontWeight: '600',
    },
    tabTextActive: {
      color: theme.greenText,
      fontWeight: '700',
    },
    tabBadge: {
      fontSize: 10,
      backgroundColor: theme.surface2,
      paddingHorizontal: 5,
      paddingVertical: 1,
      borderRadius: 6,
    },
    bodyCopy: {
      fontSize: 12,
      lineHeight: 20,
      color: theme.muted,
      marginVertical: 8,
    },
    tipCard: {
      flexDirection: 'row',
      gap: 10,
      backgroundColor: theme.lavender,
      padding: 13,
      borderRadius: 13,
      marginVertical: 10,
    },
    tipIcon: {
      fontSize: 18,
      color: theme.lavenderText,
    },
    tipTextWrap: {
      flex: 1,
      gap: 3,
    },
    tipTitle: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.lavenderText,
    },
    tipBody: {
      fontSize: 11,
      color: theme.muted,
      lineHeight: 16,
    },
    docRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      marginVertical: 4,
    },
    pdfIcon: {
      backgroundColor: theme.peach,
      paddingVertical: 6,
      paddingHorizontal: 8,
      borderRadius: 8,
    },
    pdfIconText: {
      color: theme.peachText,
      fontSize: 10,
      fontWeight: '800',
    },
    docInfo: {
      flex: 1,
      gap: 3,
    },
    docTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.ink,
    },
    docSub: {
      fontSize: 10,
      color: theme.muted,
    },
    downloadBtn: {
      padding: 6,
    },
    downloadIcon: {
      fontSize: 16,
      color: theme.greenText,
      fontWeight: '700',
    },
    lessonCompletion: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 18,
      marginBottom: 6,
    },
    completionTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.ink,
    },
    completionSubtitle: {
      fontSize: 10,
      color: theme.muted,
    },
    completionPercent: {
      fontSize: 12,
      fontWeight: '800',
      color: theme.greenText,
    },
    tinyProgressBg: {
      height: 5,
      backgroundColor: theme.surface2,
      borderRadius: 4,
      overflow: 'hidden',
      marginVertical: 8,
    },
    tinyProgressFill: {
      height: '100%',
      backgroundColor: theme.accentBar,
      borderRadius: 4,
    },
    completeBtn: {
      height: 48,
      borderRadius: 14,
      backgroundColor: theme.green,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 16,
      shadowColor: theme.green,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 3,
    },
    completeBtnText: {
      color: '#ffffff',
      fontSize: 13,
      fontWeight: '700',
    },
  });
