import React, { useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Modal,
  Pressable,
} from 'react-native';
import { THEME_LIST } from '../constants/theme';
import { useApp } from '../context/AppContext';

export const ThemeGrid = () => {
  const { themeId, theme, selectTheme } = useApp();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.grid}>
      {THEME_LIST.map((item) => {
        const isActive = item.id === themeId;
        return (
          <TouchableOpacity
            key={item.id}
            style={[styles.optionCard, isActive && styles.optionCardActive]}
            activeOpacity={0.8}
            onPress={() => selectTheme(item.id)}
          >
            <View style={styles.swatchRow}>
              <View style={[styles.swatchBg, { backgroundColor: item.bg }]} />
              <View
                style={[styles.swatchAccent, { backgroundColor: item.greenText }]}
              />
              {isActive ? <Text style={styles.checkMark}>✓</Text> : null}
            </View>
            <Text style={styles.optionName} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.optionDesc} numberOfLines={1}>
              {item.desc}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export const ThemeModal = () => {
  const { theme, themeModalVisible, setThemeModalVisible } = useApp();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <Modal
      visible={themeModalVisible}
      transparent
      animationType="fade"
      onRequestClose={() => setThemeModalVisible(false)}
    >
      <Pressable
        style={styles.backdrop}
        onPress={() => setThemeModalVisible(false)}
      >
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.sheetHeader}>
            <View>
              <Text style={styles.eyebrow}>GÖRÜNÜM AYARLARI</Text>
              <Text style={styles.sheetTitle}>Tema ve renk seç</Text>
            </View>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setThemeModalVisible(false)}
            >
              <Text style={styles.closeText}>×</Text>
            </TouchableOpacity>
          </View>
          <ThemeGrid />
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const createStyles = (theme) =>
  StyleSheet.create({
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    optionCard: {
      width: '31.5%',
      backgroundColor: theme.surface3,
      borderWidth: 1.5,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 10,
      gap: 5,
    },
    optionCardActive: {
      borderColor: theme.green,
      backgroundColor: theme.greenLight,
    },
    swatchRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    swatchBg: {
      width: 18,
      height: 18,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: 'rgba(128,128,128,0.28)',
    },
    swatchAccent: {
      width: 12,
      height: 12,
      borderRadius: 6,
    },
    checkMark: {
      marginLeft: 'auto',
      fontSize: 11,
      fontWeight: '800',
      color: theme.greenText,
    },
    optionName: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.ink,
    },
    optionDesc: {
      fontSize: 9,
      color: theme.muted,
    },
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(15, 23, 20, 0.45)',
      justifyContent: 'flex-end',
      padding: 14,
    },
    sheet: {
      backgroundColor: theme.cardBg,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: theme.border,
      padding: 16,
    },
    sheetHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 14,
    },
    eyebrow: {
      fontSize: 8,
      fontWeight: '700',
      letterSpacing: 1.1,
      color: theme.muted,
      marginBottom: 2,
    },
    sheetTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: theme.ink,
    },
    closeBtn: {
      width: 30,
      height: 30,
      borderRadius: 10,
      backgroundColor: theme.surface2,
      justifyContent: 'center',
      alignItems: 'center',
    },
    closeText: {
      fontSize: 17,
      fontWeight: '700',
      color: theme.ink,
    },
  });

