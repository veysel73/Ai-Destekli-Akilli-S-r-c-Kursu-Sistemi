import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SHADOWS } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { courseCategories } from '../data/mockData';

export const CoursesScreen = () => {
  const { setActivePage, theme } = useApp();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [activeFilter, setActiveFilter] = useState('all'); // all, continuing, completed

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Page Title */}
      <View style={styles.pageTitle}>
        <Text style={styles.eyebrow}>ADIM ADIM ÖĞREN</Text>
        <Text style={styles.title}>
          Eğitimlerim<Text style={styles.titleDot}>.</Text>
        </Text>
        <Text style={styles.subtitle}>Ehliyet yolculuğunda sıradaki adım.</Text>
      </View>

      {/* Filter Row */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterRow}
        contentContainerStyle={styles.filterContent}
      >
        <TouchableOpacity
          style={[styles.chip, activeFilter === 'all' && styles.chipSelected]}
          onPress={() => setActiveFilter('all')}
        >
          <Text style={[styles.chipText, activeFilter === 'all' && styles.chipTextSelected]}>
            Tümü
          </Text>
          <View style={styles.chipCount}>
            <Text style={styles.chipCountText}>12</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.chip, activeFilter === 'continuing' && styles.chipSelected]}
          onPress={() => setActiveFilter('continuing')}
        >
          <Text
            style={[
              styles.chipText,
              activeFilter === 'continuing' && styles.chipTextSelected,
            ]}
          >
            Devam eden
          </Text>
          <View style={styles.chipCount}>
            <Text style={styles.chipCountText}>3</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.chip, activeFilter === 'completed' && styles.chipSelected]}
          onPress={() => setActiveFilter('completed')}
        >
          <Text
            style={[
              styles.chipText,
              activeFilter === 'completed' && styles.chipTextSelected,
            ]}
          >
            Tamamlanan
          </Text>
          <View style={styles.chipCount}>
            <Text style={styles.chipCountText}>9</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>

      {/* Course Overview Card */}
      <View style={styles.courseOverview}>
        <View style={styles.overviewTextWrap}>
          <Text style={styles.overviewEyebrow}>GENEL İLERLEME</Text>
          <Text style={styles.overviewPercent}>%68</Text>
          <Text style={styles.overviewDesc}>12 dersten 8'i tamamlandı</Text>
        </View>
        <View style={styles.miniRing}>
          <Text style={styles.miniRingText}>68%</Text>
        </View>
      </View>

      {/* Categories */}
      {courseCategories.map((category) => (
        <View key={category.id} style={[styles.categoryCard, SHADOWS.card]}>
          <View style={styles.categoryHead}>
            <View
              style={[
                styles.catIconWrap,
                category.iconBg === 'lavender' && { backgroundColor: theme.lavender },
                category.iconBg === 'mint' && { backgroundColor: theme.mintBg },
                category.iconBg === 'peach' && { backgroundColor: theme.peach },
              ]}
            >
              <Text
                style={[
                  styles.catIconText,
                  category.iconBg === 'lavender' && { color: theme.lavenderText },
                  category.iconBg === 'mint' && { color: theme.mintText },
                  category.iconBg === 'peach' && { color: theme.peachText },
                ]}
              >
                {category.iconText}
              </Text>
            </View>
            <View style={styles.catHeadInfo}>
              <Text style={styles.catTitle}>{category.title}</Text>
              <Text style={styles.catSubtitle}>{category.subtitle}</Text>
            </View>
            <Text style={styles.chevron}>⌄</Text>
          </View>

          {category.courses.map((course) => (
            <TouchableOpacity
              key={course.id}
              style={styles.courseRow}
              activeOpacity={0.8}
              onPress={() => setActivePage('lesson')}
            >
              <View
                style={[
                  styles.courseStatusIcon,
                  course.status === 'done' && styles.iconDone,
                  course.status === 'current' && styles.iconCurrent,
                  course.status === 'lock' && styles.iconLock,
                ]}
              >
                <Text
                  style={[
                    styles.statusSymbol,
                    course.status === 'done' && { color: theme.mintText },
                    course.status === 'current' && { color: '#ffffff' },
                    course.status === 'lock' && { color: theme.muted },
                  ]}
                >
                  {course.status === 'done' ? '✓' : course.status === 'current' ? '▶' : '○'}
                </Text>
              </View>

              <View style={styles.courseRowInfo}>
                <Text style={styles.courseRowTitle}>{course.title}</Text>
                <Text style={styles.courseRowType}>{course.type}</Text>
              </View>

              {course.status === 'done' ? (
                <Text style={styles.doneLabel}>Tamamlandı</Text>
              ) : (
                <Text style={styles.rowArrow}>↗</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      ))}

      {/* Button: Konu testlerine göz at */}
      <TouchableOpacity
        style={styles.primaryBtn}
        activeOpacity={0.8}
        onPress={() => setActivePage('exams')}
      >
        <Text style={styles.primaryBtnText}>Konu testlerine göz at →</Text>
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
    filterRow: {
      marginVertical: 10,
    },
    filterContent: {
      gap: 8,
    },
    chip: {
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 20,
      paddingVertical: 8,
      paddingHorizontal: 12,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    chipSelected: {
      backgroundColor: theme.mintBg,
      borderColor: theme.green,
    },
    chipText: {
      fontSize: 11,
      color: theme.muted,
      fontWeight: '500',
    },
    chipTextSelected: {
      color: theme.mintText,
      fontWeight: '700',
    },
    chipCount: {
      backgroundColor: theme.surface2,
      borderRadius: 10,
      paddingHorizontal: 6,
      paddingVertical: 2,
    },
    chipCountText: {
      fontSize: 10,
      color: theme.ink,
      fontWeight: '600',
    },
    courseOverview: {
      borderRadius: 16,
      backgroundColor: theme.green,
      padding: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginVertical: 12,
    },
    overviewTextWrap: {
      gap: 3,
    },
    overviewEyebrow: {
      color: theme.accentLightCopy,
      fontSize: 9,
      fontWeight: '700',
      letterSpacing: 1,
    },
    overviewPercent: {
      fontSize: 28,
      fontWeight: '800',
      color: '#ffffff',
    },
    overviewDesc: {
      fontSize: 11,
      color: theme.accentLightCopy,
    },
    miniRing: {
      width: 52,
      height: 52,
      borderRadius: 26,
      borderWidth: 4,
      borderColor: theme.accentRing,
      borderLeftColor: 'rgba(255,255,255,0.3)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    miniRingText: {
      color: '#ffffff',
      fontSize: 12,
      fontWeight: '700',
    },
    categoryCard: {
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 14,
      marginBottom: 12,
      overflow: 'hidden',
    },
    categoryHead: {
      padding: 13,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    catIconWrap: {
      width: 36,
      height: 36,
      borderRadius: 11,
      justifyContent: 'center',
      alignItems: 'center',
    },
    catIconText: {
      fontSize: 17,
      fontWeight: '700',
    },
    catHeadInfo: {
      flex: 1,
      gap: 3,
    },
    catTitle: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.ink,
    },
    catSubtitle: {
      fontSize: 10,
      color: theme.muted,
    },
    chevron: {
      fontSize: 18,
      color: theme.muted,
    },
    courseRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingVertical: 12,
      paddingHorizontal: 14,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    courseStatusIcon: {
      width: 24,
      height: 24,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },
    iconDone: {
      backgroundColor: theme.mintBg,
    },
    iconCurrent: {
      backgroundColor: theme.green,
    },
    iconLock: {
      backgroundColor: theme.surface2,
    },
    statusSymbol: {
      fontSize: 11,
      fontWeight: '700',
    },
    courseRowInfo: {
      flex: 1,
      gap: 3,
    },
    courseRowTitle: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.ink,
    },
    courseRowType: {
      fontSize: 10,
      color: theme.muted,
    },
    doneLabel: {
      fontSize: 10,
      color: theme.greenText,
      fontWeight: '600',
    },
    rowArrow: {
      color: theme.muted,
      fontSize: 14,
      fontWeight: '700',
    },
    primaryBtn: {
      height: 48,
      borderRadius: 14,
      backgroundColor: theme.green,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 10,
      shadowColor: theme.green,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 3,
    },
    primaryBtnText: {
      color: '#ffffff',
      fontSize: 13,
      fontWeight: '700',
    },
  });
