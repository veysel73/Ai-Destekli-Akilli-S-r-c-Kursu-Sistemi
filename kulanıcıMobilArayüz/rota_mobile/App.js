import React from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AppProvider, useApp } from './src/context/AppContext';
import { Header } from './src/components/Header';
import { BottomNav } from './src/components/BottomNav';
import { Toast } from './src/components/Toast';
import { ThemeModal } from './src/components/ThemePicker';

// Screens
import { HomeScreen } from './src/screens/HomeScreen';
import { CoursesScreen } from './src/screens/CoursesScreen';
import { LessonDetailScreen } from './src/screens/LessonDetailScreen';
import { ExamsScreen } from './src/screens/ExamsScreen';
import { QuizScreen } from './src/screens/QuizScreen';
import { QuizResultScreen } from './src/screens/QuizResultScreen';
import { AssistantScreen } from './src/screens/AssistantScreen';
import { AppointmentsScreen } from './src/screens/AppointmentsScreen';
import { PaymentsScreen } from './src/screens/PaymentsScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { NotificationsScreen } from './src/screens/NotificationsScreen';
import { LoginScreen } from './src/screens/LoginScreen';

const MainNavigator = () => {
  const { activePage, theme } = useApp();

  const renderScreen = () => {
    switch (activePage) {
      case 'home':
        return <HomeScreen />;
      case 'courses':
        return <CoursesScreen />;
      case 'lesson':
        return <LessonDetailScreen />;
      case 'exams':
        return <ExamsScreen />;
      case 'result':
        return <QuizResultScreen />;
      case 'assistant':
        return <AssistantScreen />;
      case 'appointments':
        return <AppointmentsScreen />;
      case 'payments':
        return <PaymentsScreen />;
      case 'profile':
        return <ProfileScreen />;
      case 'notifications':
        return <NotificationsScreen />;
      default:
        return <HomeScreen />;
    }
  };

  if (activePage === 'login' || activePage === 'quiz') {
    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: theme.bg }]}
        edges={['top', 'left', 'right']}
      >
        <StatusBar
          style={theme.isDark ? 'light' : 'dark'}
          backgroundColor={theme.bg}
        />
        <View style={[styles.screenWrapper, { backgroundColor: theme.bg }]}>
          {activePage === 'login' ? <LoginScreen /> : <QuizScreen />}
          <ThemeModal />
          <Toast />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.bg }]}
      edges={['top', 'left', 'right']}
    >
      <StatusBar
        style={theme.isDark ? 'light' : 'dark'}
        backgroundColor={theme.bg}
      />
      <View style={[styles.screenWrapper, { backgroundColor: theme.bg }]}>
        <Header />
        <View style={styles.body}>{renderScreen()}</View>
        <BottomNav />
        <ThemeModal />
        <Toast />
      </View>
    </SafeAreaView>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <MainNavigator />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  screenWrapper: {
    flex: 1,
    position: 'relative',
  },
  body: {
    flex: 1,
  },
});
