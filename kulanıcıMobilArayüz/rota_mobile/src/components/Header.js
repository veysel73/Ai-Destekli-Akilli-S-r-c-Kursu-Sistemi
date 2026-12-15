import React, { useMemo } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

export const Header = () => {
  const {
    setActivePage,
    unreadNotificationCount,
    user,
    theme,
    setThemeModalVisible,
  } = useApp();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.topbar}>
      <TouchableOpacity
        style={styles.brand}
        activeOpacity={0.8}
        onPress={() => setActivePage('home')}
      >
        <View style={styles.brandMark}>
          <Text style={styles.brandMarkR}>r</Text>
          <Text style={styles.brandMarkArrow}>↗</Text>
        </View>
        <Text style={styles.brandText}>rota</Text>
      </TouchableOpacity>

      <View style={styles.topActions}>
        <TouchableOpacity
          style={styles.iconBtn}
          activeOpacity={0.8}
          onPress={() => setThemeModalVisible(true)}
          accessibilityLabel="Tema seç"
        >
          <Feather name="moon" size={19} color={theme.ink} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.iconBtn}
          activeOpacity={0.8}
          onPress={() => setActivePage('notifications')}
          accessibilityLabel="Bildirimler"
        >
          <Feather name="bell" size={19} color={theme.ink} />
          {unreadNotificationCount > 0 && <View style={styles.unreadBadge} />}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.avatarMini}
          activeOpacity={0.8}
          onPress={() => setActivePage('profile')}
        >
          <Text style={styles.avatarText}>{user.avatarInitial || 'A'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const createStyles = (theme) =>
  StyleSheet.create({
    topbar: {
      height: 54,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      backgroundColor: theme.bg,
    },
    brand: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
    },
    brandMark: {
      width: 29,
      height: 29,
      borderRadius: 9,
      backgroundColor: theme.green,
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
    },
    brandMarkR: {
      color: '#ffffff',
      fontSize: 16,
      fontWeight: '800',
      marginTop: -2,
    },
    brandMarkArrow: {
      position: 'absolute',
      color: '#ffffff',
      fontSize: 8,
      fontWeight: '700',
      top: 4,
      right: 5,
    },
    brandText: {
      fontSize: 22,
      fontWeight: '800',
      color: theme.ink,
      letterSpacing: -1,
    },
    topActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    iconBtn: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: theme.surface2,
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
    },
    unreadBadge: {
      position: 'absolute',
      width: 7,
      height: 7,
      borderRadius: 3.5,
      backgroundColor: '#df7958',
      right: 8,
      top: 8,
      borderWidth: 1,
      borderColor: theme.surface2,
    },
    avatarMini: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: '#e8ded0',
      justifyContent: 'center',
      alignItems: 'center',
    },
    avatarText: {
      color: '#654d3c',
      fontWeight: '700',
      fontSize: 14,
    },
  });
