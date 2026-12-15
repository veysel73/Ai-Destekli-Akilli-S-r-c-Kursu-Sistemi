import React from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AppProvider, useApp } from './src/context/AppContext';
import { Header } from './src/components/Header';
import { BottomNav } from './src/components/BottomNav';
import { Toast } from './src/components/Toast';
import { ActionModals } from './src/components/ActionModals';

// Screens
import { HomeScreen } from './src/screens/HomeScreen';
import { CalendarScreen } from './src/screens/CalendarScreen';
import { RequestsScreen } from './src/screens/RequestsScreen';
import { StudentsScreen } from './src/screens/StudentsScreen';
import { StudentDetailScreen } from './src/screens/StudentDetailScreen';
import { LessonDetailScreen } from './src/screens/LessonDetailScreen';
import { NotificationsScreen } from './src/screens/NotificationsScreen';
import { MessagesScreen } from './src/screens/MessagesScreen';
import { COLORS } from './src/constants/theme';

const MainNavigator = () => {
  const { activePage } = useApp();

  const renderScreen = () => {
    switch (activePage) {
      case 'home':
        return <HomeScreen />;
      case 'calendar':
        return <CalendarScreen />;
      case 'requests':
        return <RequestsScreen />;
      case 'students':
        return <StudentsScreen />;
      case 'student-detail':
        return <StudentDetailScreen />;
      case 'lesson':
        return <LessonDetailScreen />;
      case 'notifications':
        return <NotificationsScreen />;
      case 'messages':
        return <MessagesScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <View style={styles.screenWrapper}>
      <Header />
      <View style={styles.body}>{renderScreen()}</View>
      <BottomNav />
      <Toast />
      <ActionModals />
    </View>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <StatusBar style="dark" backgroundColor={COLORS.bg} />
        <AppProvider>
          <MainNavigator />
        </AppProvider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  screenWrapper: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  body: {
    flex: 1,
  },
});

