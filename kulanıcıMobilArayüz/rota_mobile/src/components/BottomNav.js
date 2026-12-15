import React, { useMemo } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

export const BottomNav = () => {
  const { activePage, setActivePage, theme } = useApp();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const navItems = [
    { key: 'home', label: 'Ana Sayfa', icon: '⌂' },
    { key: 'courses', label: 'Eğitimler', icon: '▤' },
    { key: 'appointments', label: 'Randevular', featherIcon: 'calendar' },
    { key: 'payments', label: 'Ödemeler', icon: '₺' },
    { key: 'profile', label: 'Profil', featherIcon: 'user' },
  ];

  return (
    <View style={styles.container}>
      {navItems.map((item) => {
        const isActive =
          activePage === item.key ||
          (item.key === 'courses' && activePage === 'lesson') ||
          (item.key === 'courses' && ['exams', 'quiz', 'result'].includes(activePage));
        const iconColor = isActive ? theme.greenText : theme.navInactive;

        return (
          <TouchableOpacity
            key={item.key}
            style={styles.navItem}
            activeOpacity={0.7}
            onPress={() => setActivePage(item.key)}
          >
            <View style={[styles.iconWrap, isActive && styles.activeIconWrap]}>
              {item.featherIcon ? (
                <Feather name={item.featherIcon} size={18} color={iconColor} />
              ) : (
                <Text style={[styles.iconText, isActive && styles.activeIconText]}>
                  {item.icon}
                </Text>
              )}
            </View>
            <Text style={[styles.labelText, isActive && styles.activeLabelText]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      height: 64,
      backgroundColor: theme.cardBg,
      borderTopWidth: 1,
      borderTopColor: theme.border,
      flexDirection: 'row',
      justifyContent: 'space-around',
      alignItems: 'center',
      paddingBottom: 4,
      paddingHorizontal: 8,
    },
    navItem: {
      width: '20%',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
    },
    iconWrap: {
      minWidth: 36,
      height: 26,
      borderRadius: 9,
      justifyContent: 'center',
      alignItems: 'center',
    },
    activeIconWrap: {
      backgroundColor: theme.mintBg,
    },
    iconText: {
      fontSize: 18,
      color: theme.navInactive,
      fontWeight: '500',
    },
    activeIconText: {
      color: theme.greenText,
      fontWeight: '700',
    },
    labelText: {
      fontSize: 10,
      fontWeight: '600',
      color: theme.navInactive,
    },
    activeLabelText: {
      color: theme.greenText,
      fontWeight: '700',
    },
  });
