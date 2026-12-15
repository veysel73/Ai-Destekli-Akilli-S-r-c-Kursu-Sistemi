import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { COLORS, SHADOWS } from '../constants/theme';

export const CalendarScreen = () => {
  const {
    navigateTo,
    daysOfWeek,
    selectedDay,
    setSelectedDay,
    timeline,
    openModal,
    upcomingLessons,
  } = useApp();

  const [activeTab, setActiveTab] = useState('Hafta');

  const dayNamesFull = [
    'Pazartesi · 21 Ekim',
    'Salı · 22 Ekim',
    'Çarşamba · 23 Ekim',
    'Perşembe · 24 Ekim',
    'Cuma · 25 Ekim',
    'Cumartesi · 26 Ekim',
    'Pazar · 27 Ekim',
  ];

  const handleSlotPress = (slot) => {
    if (slot.lessonId) {
      const foundLesson = upcomingLessons.find((l) => l.id === slot.lessonId);
      if (foundLesson) {
        navigateTo('lesson', { lesson: foundLesson });
      }
    }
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
          onPress={() => navigateTo('home')}
          activeOpacity={0.7}
        >
          <Text style={styles.backButtonText}>‹   Ana sayfa</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Takvimim</Text>
        <Text style={styles.subtitle}>Çalışma planını kolayca yönet.</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {['Hafta', 'Gün', 'Ajanda'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tabButton, activeTab === tab && styles.tabButtonSelected]}
            onPress={() => setActiveTab(tab)}
            activeOpacity={0.8}
          >
            <Text
              style={[styles.tabText, activeTab === tab && styles.tabTextSelected]}
            >
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Week Heading */}
      <View style={styles.weekHeader}>
        <Text style={styles.weekTitle}>21 – 27 Ekim 2024</Text>
        <TouchableOpacity style={styles.weekNavArrows} activeOpacity={0.7}>
          <Text style={styles.arrowText}>‹   ›</Text>
        </TouchableOpacity>
      </View>

      {/* Days Strip */}
      <View style={styles.dayRow}>
        {daysOfWeek.map((d, index) => {
          const isSelected = index === selectedDay;
          return (
            <TouchableOpacity
              key={index}
              style={[styles.dayItem, isSelected && styles.dayItemSelected]}
              onPress={() => setSelectedDay(index)}
              activeOpacity={0.7}
            >
              <Text style={[styles.dayName, isSelected && styles.dayTextActive]}>
                {d.dayName}
              </Text>
              <View
                style={[styles.dayCircle, isSelected && styles.dayCircleSelected]}
              >
                <Text
                  style={[
                    styles.dayNum,
                    isSelected && styles.dayNumSelected,
                  ]}
                >
                  {d.dayNum}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Section Heading */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>
          {dayNamesFull[selectedDay] || 'Çarşamba · 23 Ekim'}
        </Text>
        <TouchableOpacity
          onPress={() => openModal('addSlot')}
          activeOpacity={0.7}
        >
          <Text style={styles.editText}>Düzenle →</Text>
        </TouchableOpacity>
      </View>

      {/* Timeline */}
      <View style={styles.timeline}>
        {timeline.map((slot) => {
          const isBusy = slot.type === 'busy';
          const isAvailable = slot.type === 'available';

          return (
            <View key={slot.id} style={styles.timeRow}>
              <Text style={styles.timeLabel}>{slot.time}</Text>

              <TouchableOpacity
                style={[
                  styles.slot,
                  isBusy && styles.slotBusy,
                  isAvailable && styles.slotAvailable,
                ]}
                activeOpacity={isBusy ? 0.7 : 1}
                onPress={() => handleSlotPress(slot)}
              >
                <Text
                  style={[
                    styles.slotTitle,
                    isBusy && styles.slotTitleBusy,
                    isAvailable && styles.slotTitleAvailable,
                  ]}
                  numberOfLines={1}
                >
                  {slot.title}
                </Text>

                {slot.status ? (
                  <Text
                    style={[
                      styles.slotStatus,
                      isBusy && styles.slotStatusBusy,
                      isAvailable && styles.slotStatusAvailable,
                    ]}
                  >
                    {slot.status}
                  </Text>
                ) : null}
              </TouchableOpacity>
            </View>
          );
        })}
      </View>

      {/* Primary Action Button */}
      <TouchableOpacity
        style={styles.primaryButton}
        activeOpacity={0.8}
        onPress={() => openModal('addSlot')}
      >
        <Text style={styles.primaryButtonText}>＋   Çalışma saati ekle</Text>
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
  subtitle: {
    fontSize: 12,
    color: '#8995a5',
    marginTop: 3,
  },
  tabs: {
    flexDirection: 'row',
    gap: 5,
    backgroundColor: '#edf0f6',
    padding: 4,
    borderRadius: 12,
    marginVertical: 12,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabButtonSelected: {
    backgroundColor: '#ffffff',
    ...SHADOWS.card,
  },
  tabText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#7c899b',
  },
  tabTextSelected: {
    color: COLORS.blue,
    fontWeight: '700',
  },
  weekHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 8,
  },
  weekTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.navy,
  },
  weekNavArrows: {
    padding: 4,
  },
  arrowText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.blue,
  },
  dayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 10,
  },
  dayItem: {
    alignItems: 'center',
    gap: 5,
  },
  dayItemSelected: {},
  dayName: {
    fontSize: 10,
    fontWeight: '600',
    color: '#8995a5',
  },
  dayTextActive: {
    color: COLORS.blue,
  },
  dayCircle: {
    width: 32,
    height: 32,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircleSelected: {
    backgroundColor: COLORS.blue,
  },
  dayNum: {
    fontSize: 11,
    fontWeight: '700',
    color: '#8995a5',
  },
  dayNumSelected: {
    color: '#ffffff',
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.navy,
  },
  editText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.blue,
  },
  timeline: {
    gap: 8,
  },
  timeRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  timeLabel: {
    width: 40,
    fontSize: 10,
    color: '#93a0b0',
    fontWeight: '600',
  },
  slot: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#edf0f4',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  slotBusy: {
    backgroundColor: '#eaf0ff',
    borderColor: '#dbe4ff',
  },
  slotAvailable: {
    backgroundColor: '#e8f5ee',
    borderColor: '#d9efe3',
  },
  slotTitle: {
    fontSize: 11,
    color: '#a0aaba',
    flex: 1,
  },
  slotTitleBusy: {
    color: '#4969bd',
    fontWeight: '600',
  },
  slotTitleAvailable: {
    color: '#4a9975',
    fontWeight: '600',
  },
  slotStatus: {
    fontSize: 9,
    color: '#a0aaba',
    fontWeight: '600',
    marginLeft: 8,
  },
  slotStatusBusy: {
    color: '#4969bd',
  },
  slotStatusAvailable: {
    color: '#4a9975',
  },
  primaryButton: {
    backgroundColor: COLORS.blue,
    borderRadius: 13,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    ...SHADOWS.button,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
});

