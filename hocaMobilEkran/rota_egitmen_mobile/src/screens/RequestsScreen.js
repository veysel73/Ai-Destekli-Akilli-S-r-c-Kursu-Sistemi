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

export const RequestsScreen = () => {
  const {
    navigateTo,
    requests,
    approveRequest,
    rejectRequest,
    openModal,
  } = useApp();

  const [activeTab, setActiveTab] = useState('Bekleyen');

  const getInitials = (name) => {
    return name
      .split(' ')
      .map((x) => x[0])
      .slice(0, 2)
      .join('');
  };

  const pendingRequests = requests.filter((r) => r.status === 'Bekliyor');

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
        <Text style={styles.title}>Ders talepleri</Text>
        <Text style={styles.subtitle}>Yeni talepleri inceleyip yanıtla.</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'Bekleyen' && styles.tabButtonSelected]}
          onPress={() => setActiveTab('Bekleyen')}
          activeOpacity={0.8}
        >
          <Text
            style={[styles.tabText, activeTab === 'Bekleyen' && styles.tabTextSelected]}
          >
            Bekleyen{' '}
            {pendingRequests.length > 0 && (
              <Text style={styles.tabBadge}>{pendingRequests.length}</Text>
            )}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'Onaylanan' && styles.tabButtonSelected]}
          onPress={() => setActiveTab('Onaylanan')}
          activeOpacity={0.8}
        >
          <Text
            style={[styles.tabText, activeTab === 'Onaylanan' && styles.tabTextSelected]}
          >
            Onaylanan
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'Reddedilen' && styles.tabButtonSelected]}
          onPress={() => setActiveTab('Reddedilen')}
          activeOpacity={0.8}
        >
          <Text
            style={[styles.tabText, activeTab === 'Reddedilen' && styles.tabTextSelected]}
          >
            Reddedilen
          </Text>
        </TouchableOpacity>
      </View>

      {/* Request Cards List */}
      {activeTab === 'Bekleyen' && (
        <View style={styles.list}>
          {pendingRequests.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>Bekleyen ders talebi bulunmuyor.</Text>
            </View>
          ) : (
            pendingRequests.map((req) => (
              <View key={req.id} style={styles.requestCard}>
                {/* Header row */}
                <View style={styles.cardHeader}>
                  <View
                    style={[
                      styles.avatar,
                      req.tone === 'peach'
                        ? styles.avatarPeach
                        : req.tone === 'mint'
                        ? styles.avatarMint
                        : styles.avatarBlue,
                    ]}
                  >
                    <Text
                      style={[
                        styles.avatarText,
                        req.tone === 'peach'
                          ? styles.avatarPeachText
                          : req.tone === 'mint'
                          ? styles.avatarMintText
                          : styles.avatarBlueText,
                      ]}
                    >
                      {getInitials(req.studentName)}
                    </Text>
                  </View>

                  <View style={styles.infoCol}>
                    <Text style={styles.studentName}>{req.studentName}</Text>
                    <Text style={styles.studentSub}>{req.subtitle}</Text>
                  </View>

                  <View style={styles.pendingPill}>
                    <Text style={styles.pendingPillText}>Bekliyor</Text>
                  </View>
                </View>

                {/* Meta chips */}
                <View style={styles.metaRow}>
                  <View style={styles.metaChip}>
                    <Text style={styles.metaChipText}>▦   {req.dateText}</Text>
                  </View>
                  <View style={styles.metaChip}>
                    <Text style={styles.metaChipText}>◷   {req.timeText}</Text>
                  </View>
                </View>

                {/* If user added note */}
                {req.note ? (
                  <View style={styles.noteBox}>
                    <Text style={styles.noteLabel}>Notunuz:</Text>
                    <Text style={styles.noteContent}>{req.note}</Text>
                  </View>
                ) : null}

                {/* Actions */}
                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.approveBtn]}
                    activeOpacity={0.8}
                    onPress={() => approveRequest(req.id)}
                  >
                    <Text style={styles.approveBtnText}>✓ Onayla</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionBtn, styles.rejectBtn]}
                    activeOpacity={0.8}
                    onPress={() => rejectRequest(req.id)}
                  >
                    <Text style={styles.rejectBtnText}>× Reddet</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionBtn, styles.outlineBtn]}
                    activeOpacity={0.8}
                    onPress={() => openModal('addNote', req)}
                  >
                    <Text style={styles.outlineBtnText}>Not ekle</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
      )}

      {activeTab !== 'Bekleyen' && (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>
            {activeTab === 'Onaylanan'
              ? 'Onaylanan talepler takviminize işlendi.'
              : 'Reddedilen talep bulunmamaktadır.'}
          </Text>
        </View>
      )}

      {/* Sonuçlanan Talepler */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Sonuçlanan talepler</Text>
      </View>
      <View style={styles.emptyState}>
        <Text style={styles.emptyStateText}>Sonuçlanan başka talep yok.</Text>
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
  list: {
    marginTop: 4,
  },
  requestCard: {
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: '#edf0f4',
    borderRadius: 15,
    padding: 13,
    marginBottom: 10,
    ...SHADOWS.card,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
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
  pendingPill: {
    backgroundColor: '#eef2ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pendingPillText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#6478c1',
  },
  metaRow: {
    flexDirection: 'row',
    gap: 7,
    marginVertical: 10,
  },
  metaChip: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#f5f7fb',
  },
  metaChipText: {
    fontSize: 10,
    color: '#60728d',
    fontWeight: '600',
  },
  noteBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 8,
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.blue,
  },
  noteLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.blue,
    marginBottom: 2,
  },
  noteContent: {
    fontSize: 11,
    color: COLORS.ink,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 7,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  approveBtn: {
    backgroundColor: '#e8f5ee',
  },
  approveBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#419475',
  },
  rejectBtn: {
    backgroundColor: '#fff0ed',
  },
  rejectBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#cf7264',
  },
  outlineBtn: {
    backgroundColor: '#f3f5f9',
  },
  outlineBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#60728d',
  },
  emptyBox: {
    backgroundColor: COLORS.paper,
    borderRadius: 15,
    padding: 24,
    alignItems: 'center',
    marginVertical: 10,
    borderWidth: 1,
    borderColor: '#edf0f4',
  },
  emptyText: {
    fontSize: 12,
    color: '#8491a2',
  },
  sectionHeading: {
    marginTop: 20,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.navy,
  },
  emptyState: {
    backgroundColor: COLORS.paper,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#edf0f4',
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 11,
    color: '#8491a2',
  },
});

