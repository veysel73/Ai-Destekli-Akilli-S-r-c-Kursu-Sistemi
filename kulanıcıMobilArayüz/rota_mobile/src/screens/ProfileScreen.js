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
import { instructors } from '../data/mockData';
import { ThemeGrid } from '../components/ThemePicker';

export const ProfileScreen = () => {
  const { setActivePage, user, showToast, theme } = useApp();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Profile Cover */}
      <View style={styles.profileCover}>
        <View style={styles.profileAvatar}>
          <Text style={styles.avatarLetter}>{user.avatarInitial}</Text>
          <TouchableOpacity
            style={styles.avatarEdit}
            onPress={() => showToast('Profil fotoğrafı değiştir')}
          >
            <Text style={styles.editIcon}>✎</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.coverEyebrow}>KURSİYER PROFİLİ</Text>
        <Text style={styles.coverName}>{user.name}</Text>
        <Text style={styles.coverSince}>{user.since}</Text>

        <View style={styles.licensePill}>
          <Text style={styles.licensePillText}>{user.licenseTitle}</Text>
        </View>
      </View>

      {/* Completion Bar */}
      <View style={[styles.completionCard, SHADOWS.card]}>
        <View style={styles.completionRow}>
          <Text style={styles.completionTitle}>Profilin tamamlanma durumu</Text>
          <Text style={styles.completionPercent}>%{user.profileCompletion}</Text>
        </View>
        <View style={styles.tinyProgressBg}>
          <View style={[styles.tinyProgressFill, { width: `${user.profileCompletion}%` }]} />
        </View>
      </View>

      {/* Section: Kişisel bilgiler */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Kişisel bilgiler</Text>
        <TouchableOpacity
          style={styles.textLink}
          onPress={() => showToast('Düzenlenebilir profil alanları açıldı.')}
        >
          <Text style={styles.textLinkText}>Düzenle ✎</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.infoBlock, SHADOWS.card]}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>AD SOYAD</Text>
          <Text style={styles.infoValue}>{user.name}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>DOĞUM TARİHİ</Text>
          <Text style={styles.infoValue}>{user.birthDate}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>T.C. KİMLİK NO</Text>
          <Text style={styles.infoValue}>{user.tcNo}</Text>
        </View>
        <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
          <Text style={styles.infoLabel}>EHLİYET SINIFI</Text>
          <Text style={styles.infoValue}>{user.licenseClass} sınıfı</Text>
        </View>
      </View>

      {/* Section: İletişim bilgileri */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>İletişim bilgileri</Text>
        <TouchableOpacity
          style={styles.textLink}
          onPress={() => showToast('Düzenlenebilir profil alanları açıldı.')}
        >
          <Text style={styles.textLinkText}>Düzenle ✎</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.infoBlock, SHADOWS.card]}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>E-POSTA</Text>
          <Text style={styles.infoValue}>{user.email}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>TELEFON</Text>
          <Text style={styles.infoValue}>{user.phone}</Text>
        </View>
        <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
          <Text style={styles.infoLabel}>ADRES</Text>
          <Text style={styles.infoValue}>{user.address}</Text>
        </View>
      </View>

      {/* Section: Kayıt bilgileri */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Kayıt bilgileri</Text>
      </View>

      <View style={[styles.infoBlock, SHADOWS.card]}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>KAYIT NUMARASI</Text>
          <Text style={styles.infoValue}>{user.regNo}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>KAYIT TARİHİ</Text>
          <Text style={styles.infoValue}>{user.regDate}</Text>
        </View>
        <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
          <Text style={styles.infoLabel}>EĞİTİM DURUMU</Text>
          <Text style={styles.infoValue}>
            <Text style={{ color: '#55a075' }}>● </Text>
            {user.status}
          </Text>
        </View>
      </View>

      {/* Section: Eğitmenlerim */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Eğitmenlerim</Text>
        <TouchableOpacity
          style={styles.textLink}
          onPress={() => showToast('Tüm eğitmenler açılıyor…')}
        >
          <Text style={styles.textLinkText}>Tümünü gör →</Text>
        </TouchableOpacity>
      </View>

      {instructors.map((inst, idx) => (
        <View
          key={inst.id}
          style={[
            styles.instructorRow,
            idx === instructors.length - 1 && { borderBottomWidth: 0 },
          ]}
        >
          <View
            style={[
              styles.instAvatar,
              inst.initial === 'S' && { backgroundColor: '#eadde4' },
            ]}
          >
            <Text
              style={[
                styles.instInitial,
                inst.initial === 'S' && { color: '#80576f' },
              ]}
            >
              {inst.initial}
            </Text>
          </View>
          <View style={styles.instInfo}>
            <Text style={styles.instName}>{inst.name}</Text>
            <Text style={styles.instRole}>{inst.role}</Text>
          </View>
          <TouchableOpacity
            style={styles.instBtn}
            onPress={() => showToast(`${inst.name} ile mesajlaşma açıldı.`)}
          >
            <Text style={styles.instBtnText}>✉</Text>
          </TouchableOpacity>
        </View>
      ))}

      {/* Section: Tema ve görünüm */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Tema ve görünüm</Text>
      </View>

      <View style={[styles.themeCard, SHADOWS.card]}>
        <ThemeGrid />
      </View>

      {/* Logout Button */}
      <TouchableOpacity
        style={styles.quietBtn}
        activeOpacity={0.8}
        onPress={() => {
          showToast('Hesaptan çıkış yapıldı.');
          setActivePage('login');
        }}
      >
        <Text style={styles.quietBtnText}>Çıkış yap →</Text>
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
    profileCover: {
      marginHorizontal: -20,
      marginTop: -10,
      paddingHorizontal: 20,
      paddingVertical: 20,
      backgroundColor: theme.green,
      position: 'relative',
    },
    profileAvatar: {
      width: 68,
      height: 68,
      borderRadius: 24,
      backgroundColor: '#ebd9c6',
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
      marginBottom: 12,
    },
    avatarLetter: {
      fontSize: 28,
      fontWeight: '800',
      color: '#624a37',
    },
    avatarEdit: {
      position: 'absolute',
      right: -4,
      bottom: -2,
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: '#ffffff',
      borderWidth: 2,
      borderColor: theme.greenDark,
      justifyContent: 'center',
      alignItems: 'center',
    },
    editIcon: {
      fontSize: 11,
      color: theme.greenText,
    },
    coverEyebrow: {
      fontSize: 9,
      color: theme.accentLightCopy,
      fontWeight: '700',
      letterSpacing: 1,
    },
    coverName: {
      fontSize: 24,
      fontWeight: '800',
      color: '#ffffff',
      marginVertical: 4,
    },
    coverSince: {
      fontSize: 11,
      color: theme.accentLightCopy,
    },
    licensePill: {
      position: 'absolute',
      right: 20,
      bottom: 22,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.3)',
      borderRadius: 10,
      paddingVertical: 6,
      paddingHorizontal: 10,
    },
    licensePillText: {
      color: '#ffffff',
      fontSize: 10,
      fontWeight: '700',
    },
    completionCard: {
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 13,
      padding: 13,
      marginTop: 14,
    },
    completionRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    completionTitle: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.ink,
    },
    completionPercent: {
      fontSize: 11,
      fontWeight: '800',
      color: theme.greenText,
    },
    tinyProgressBg: {
      height: 5,
      backgroundColor: theme.surface2,
      borderRadius: 3,
      overflow: 'hidden',
      marginTop: 8,
    },
    tinyProgressFill: {
      height: '100%',
      backgroundColor: theme.accentBar,
      borderRadius: 3,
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
    infoBlock: {
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 13,
      paddingHorizontal: 13,
    },
    infoRow: {
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      gap: 3,
    },
    infoLabel: {
      fontSize: 8,
      color: theme.muted,
      fontWeight: '700',
      letterSpacing: 0.8,
    },
    infoValue: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.ink,
    },
    instructorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    instAvatar: {
      width: 36,
      height: 36,
      borderRadius: 11,
      backgroundColor: '#e4d4c6',
      justifyContent: 'center',
      alignItems: 'center',
    },
    instInitial: {
      fontSize: 14,
      fontWeight: '800',
      color: '#694f3d',
    },
    instInfo: {
      flex: 1,
      gap: 2,
    },
    instName: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.ink,
    },
    instRole: {
      fontSize: 10,
      color: theme.muted,
    },
    instBtn: {
      width: 32,
      height: 32,
      borderRadius: 9,
      backgroundColor: theme.mintBg,
      justifyContent: 'center',
      alignItems: 'center',
    },
    instBtnText: {
      fontSize: 15,
      color: theme.mintText,
    },
    themeCard: {
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 13,
      padding: 12,
    },
    quietBtn: {
      height: 44,
      borderRadius: 13,
      backgroundColor: theme.lavender,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 18,
    },
    quietBtnText: {
      color: theme.lavenderText,
      fontSize: 12,
      fontWeight: '700',
    },
  });
