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

export const NotificationsScreen = () => {
  const {
    notifications,
    markAllNotificationsRead,
    unreadNotificationCount,
    setActivePage,
    theme,
    dateInfo,
  } = useApp();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [filter, setFilter] = useState('all'); // all, unread

  const filteredNotifications = notifications.filter((n) => {
    if (filter === 'unread') return n.unread;
    return true;
  });

  // Group by dayGroup
  const dayGroups = [];
  filteredNotifications.forEach((n) => {
    if (!dayGroups.includes(n.dayGroup)) {
      dayGroups.push(n.dayGroup);
    }
  });

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Page Title */}
      <View style={styles.pageTitle}>
        <Text style={styles.eyebrow}>HEPSİ BİR ARADA</Text>
        <Text style={styles.title}>
          Bildirimler<Text style={styles.titleDot}>.</Text>
        </Text>
        <Text style={styles.subtitle}>Önemli bir şeyi kaçırma.</Text>
      </View>

      {/* Filter Row */}
      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[styles.filterChip, filter === 'all' && styles.filterChipSelected]}
          onPress={() => setFilter('all')}
        >
          <Text
            style={[
              styles.filterChipText,
              filter === 'all' && styles.filterChipTextSelected,
            ]}
          >
            Tümü
          </Text>
          <View style={styles.chipBadge}>
            <Text style={styles.chipBadgeText}>{notifications.length}</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterChip,
            filter === 'unread' && styles.filterChipSelected,
          ]}
          onPress={() => setFilter('unread')}
        >
          <Text
            style={[
              styles.filterChipText,
              filter === 'unread' && styles.filterChipTextSelected,
            ]}
          >
            Okunmamış
          </Text>
          <View style={styles.chipBadge}>
            <Text style={styles.chipBadgeText}>{unreadNotificationCount}</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.markReadBtn}
          onPress={markAllNotificationsRead}
        >
          <Text style={styles.markReadText}>Tümünü okundu işaretle</Text>
        </TouchableOpacity>
      </View>

      {/* Grouped Notifications */}
      {dayGroups.map((group) => {
        const groupItems = filteredNotifications.filter((n) => n.dayGroup === group);
        const dateText =
          group === 'BUGÜN'
            ? dateInfo.todayBadge
            : group === 'DÜN'
            ? dateInfo.yesterdayBadge
            : groupItems[0]?.dateText || '';

        return (
          <View key={group} style={styles.groupSection}>
            <View style={styles.dayHeader}>
              <Text style={styles.dayGroupTitle}>{group}</Text>
              {dateText ? <Text style={styles.dayDateText}>{dateText}</Text> : null}
            </View>

            {groupItems.map((item) => (
              <View
                key={item.id}
                style={[
                  styles.notificationCard,
                  item.unread && styles.notificationCardUnread,
                  SHADOWS.card,
                ]}
              >
                <View
                  style={[
                    styles.dotIcon,
                    item.dotType === 'mint' && { backgroundColor: theme.mintBg },
                    item.dotType === 'peach' && { backgroundColor: theme.peach },
                    item.dotType === 'lilac' && { backgroundColor: theme.lavender },
                    item.dotType === 'blue' && { backgroundColor: theme.blue },
                    item.dotType === 'rose' && { backgroundColor: theme.rose },
                  ]}
                >
                  <Text
                    style={[
                      styles.dotIconText,
                      item.dotType === 'mint' && { color: theme.mintText },
                      item.dotType === 'peach' && { color: theme.peachText },
                      item.dotType === 'lilac' && { color: theme.lavenderText },
                      item.dotType === 'blue' && { color: theme.blueText },
                      item.dotType === 'rose' && { color: theme.roseText },
                    ]}
                  >
                    {item.icon}
                  </Text>
                </View>

                <View style={styles.cardContent}>
                  <View style={styles.cardTitleRow}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    {item.unread && <View style={styles.unreadDot} />}
                  </View>

                  <Text style={styles.cardDesc}>{item.desc}</Text>
                  <Text style={styles.cardTime}>{item.time}</Text>

                  {item.hasLink && (
                    <TouchableOpacity
                      style={styles.cardLink}
                      onPress={() => setActivePage(item.linkTarget)}
                    >
                      <Text style={styles.cardLinkText}>{item.linkText}</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}
          </View>
        );
      })}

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
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginVertical: 12,
    },
    filterChip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 18,
      paddingVertical: 7,
      paddingHorizontal: 11,
      gap: 5,
    },
    filterChipSelected: {
      backgroundColor: theme.mintBg,
      borderColor: theme.green,
    },
    filterChipText: {
      fontSize: 11,
      color: theme.muted,
      fontWeight: '500',
    },
    filterChipTextSelected: {
      color: theme.mintText,
      fontWeight: '700',
    },
    chipBadge: {
      backgroundColor: theme.surface2,
      borderRadius: 8,
      paddingHorizontal: 5,
      paddingVertical: 1,
    },
    chipBadgeText: {
      fontSize: 10,
      color: theme.ink,
      fontWeight: '600',
    },
    markReadBtn: {
      marginLeft: 'auto',
      paddingVertical: 4,
    },
    markReadText: {
      color: theme.greenText,
      fontSize: 10,
      fontWeight: '700',
    },
    groupSection: {
      marginTop: 10,
    },
    dayHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 8,
    },
    dayGroupTitle: {
      fontSize: 10,
      letterSpacing: 1,
      fontWeight: '800',
      color: theme.muted,
    },
    dayDateText: {
      fontSize: 10,
      color: theme.muted,
      fontWeight: '600',
    },
    notificationCard: {
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 13,
      padding: 13,
      flexDirection: 'row',
      gap: 12,
      marginBottom: 8,
    },
    notificationCardUnread: {
      backgroundColor: theme.unreadBg,
      borderColor: theme.unreadBorder,
    },
    dotIcon: {
      width: 34,
      height: 34,
      borderRadius: 11,
      justifyContent: 'center',
      alignItems: 'center',
    },
    dotIconText: {
      fontSize: 16,
      fontWeight: '700',
    },
    cardContent: {
      flex: 1,
    },
    cardTitleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    cardTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.ink,
    },
    unreadDot: {
      width: 7,
      height: 7,
      borderRadius: 3.5,
      backgroundColor: theme.accentBar,
    },
    cardDesc: {
      fontSize: 11,
      lineHeight: 16,
      color: theme.muted,
      marginVertical: 4,
    },
    cardTime: {
      fontSize: 9,
      color: theme.muted,
    },
    cardLink: {
      marginTop: 6,
      alignSelf: 'flex-start',
    },
    cardLinkText: {
      color: theme.greenText,
      fontSize: 11,
      fontWeight: '700',
    },
  });
