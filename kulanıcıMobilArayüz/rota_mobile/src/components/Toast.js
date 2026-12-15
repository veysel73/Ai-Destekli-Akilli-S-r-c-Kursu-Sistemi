import React, { useMemo } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { useApp } from '../context/AppContext';

export const Toast = () => {
  const { toastVisible, toastMessage, theme } = useApp();
  const styles = useMemo(() => createStyles(theme), [theme]);

  if (!toastVisible) return null;

  return (
    <View style={styles.toastWrap} pointerEvents="none">
      <View style={styles.toast}>
        <Text style={styles.toastText}>{toastMessage}</Text>
      </View>
    </View>
  );
};

const createStyles = (theme) =>
  StyleSheet.create({
    toastWrap: {
      position: 'absolute',
      bottom: 78,
      left: 0,
      right: 0,
      alignItems: 'center',
      zIndex: 999,
    },
    toast: {
      backgroundColor: theme.toastBg,
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 12,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.18,
      shadowRadius: 10,
      elevation: 6,
    },
    toastText: {
      color: theme.toastText,
      fontSize: 12,
      fontWeight: '600',
      textAlign: 'center',
    },
  });
