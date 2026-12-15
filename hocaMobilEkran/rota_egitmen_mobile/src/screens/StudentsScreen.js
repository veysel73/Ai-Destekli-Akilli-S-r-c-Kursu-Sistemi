import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { COLORS, SHADOWS } from '../constants/theme';

export const StudentsScreen = () => {
  const { navigateTo, students } = useApp();
  const [activeTab, setActiveTab] = useState('Aktif');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const getInitials = (name) => {
    return name
      .split(' ')
      .map((x) => x[0])
      .slice(0, 2)
      .join('');
  };

  const filteredStudents = students.filter((s) => {
    if (activeTab === 'Tamamlanan') {
      return s.progress === 100;
    }
    if (searchQuery.trim()) {
      return s.name.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true;
  });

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
        <Text style={styles.title}>Kursiyerlerim</Text>
        <Text style={styles.subtitle}>Aktif eğitimlerini ve ilerlemeyi takip et.</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'Aktif' && styles.tabButtonSelected]}
          onPress={() => setActiveTab('Aktif')}
          activeOpacity={0.8}
        >
          <Text
            style={[styles.tabText, activeTab === 'Aktif' && styles.tabTextSelected]}
          >
            Aktif <Text style={styles.tabBadge}>8</Text>
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'Tamamlanan' && styles.tabButtonSelected]}
          onPress={() => setActiveTab('Tamamlanan')}
          activeOpacity={0.8}
        >
          <Text
            style={[styles.tabText, activeTab === 'Tamamlanan' && styles.tabTextSelected]}
          >
            Tamamlanan
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search & Filter bar */}
      <View style={styles.searchBarRow}>
        <View style={styles.searchInputBox}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Kursiyer ara"
            placeholderTextColor="#8591a3"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={styles.clearText}>×</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <TouchableOpacity
          style={styles.filterChip}
          activeOpacity={0.8}
          onPress={() => {
            setSearchQuery((prev) => (prev === 'B' ? '' : 'B'));
          }}
        >
          <Text style={styles.filterChipText}>Filtrele ⌄</Text>
        </TouchableOpacity>
      </View>

      {/* Student Cards */}
      <View style={styles.list}>
        {filteredStudents.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>Kursiyer bulunamadı.</Text>
          </View>
        ) : (
          filteredStudents.map((s) => (
            <TouchableOpacity
              key={s.id}
              style={styles.studentCard}
              activeOpacity={0.8}
              onPress={() => navigateTo('student-detail', { student: s })}
            >
              <View
                style={[
                  styles.avatar,
                  s.tone === 'peach'
                    ? styles.avatarPeach
                    : s.tone === 'mint'
                    ? styles.avatarMint
                    : styles.avatarBlue,
                ]}
              >
                <Text
                  style={[
                    styles.avatarText,
                    s.tone === 'peach'
                      ? styles.avatarPeachText
                      : s.tone === 'mint'
                      ? styles.avatarMintText
                      : styles.avatarBlueText,
                  ]}
                >
                  {getInitials(s.name)}
                </Text>
              </View>

              <View style={styles.infoCol}>
                <Text style={styles.studentName}>{s.name}</Text>
                <Text style={styles.studentSub}>
                  {s.license} · Eğitim devam ediyor
                </Text>

                {/* Progress bar */}
                <View style={styles.progressBar}>
                  <View
                    style={[styles.progressFill, { width: `${s.progress}%` }]}
                  />
                </View>
              </View>

              <Text style={styles.percentText}>{s.progress}%</Text>
              <Text style={styles.arrowText}>›</Text>
            </TouchableOpacity>
          ))
        )}
      </View>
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
  tabBadge: {
    fontWeight: '800',
    color: COLORS.blue,
  },
  searchBarRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
    alignItems: 'center',
  },
  searchInputBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: '#edf0f4',
    borderRadius: 10,
    paddingHorizontal: 10,
    height: 38,
  },
  searchIcon: {
    fontSize: 14,
    color: '#8591a3',
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 11,
    color: COLORS.ink,
    paddingVertical: 0,
  },
  clearText: {
    fontSize: 16,
    color: '#8591a3',
    paddingHorizontal: 4,
  },
  filterChip: {
    backgroundColor: '#f5f7fb',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#edf0f4',
  },
  filterChipText: {
    fontSize: 11,
    color: '#60728d',
    fontWeight: '600',
  },
  list: {
    gap: 9,
  },
  studentCard: {
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: '#edf0f4',
    borderRadius: 15,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    ...SHADOWS.card,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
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
  avatarBlue: {
    backgroundColor: '#e9efff',
  },
  avatarBlueText: {
    color: '#536fbc',
  },
  avatarText: {
    fontSize: 12,
    fontWeight: '800',
  },
  infoCol: {
    flex: 1,
  },
  studentName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#263b59',
  },
  studentSub: {
    fontSize: 10,
    color: '#93a0af',
    marginTop: 2,
  },
  progressBar: {
    height: 5,
    backgroundColor: '#edf0f4',
    borderRadius: 6,
    overflow: 'hidden',
    marginTop: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#62b68d',
    borderRadius: 6,
  },
  percentText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#72829a',
  },
  arrowText: {
    color: '#aab3c0',
    fontSize: 18,
    fontWeight: '600',
  },
  emptyBox: {
    backgroundColor: COLORS.paper,
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#edf0f4',
  },
  emptyText: {
    fontSize: 11,
    color: '#8491a2',
  },
});

