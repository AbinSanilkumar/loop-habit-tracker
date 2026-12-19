import React, { useEffect, useState } from 'react';
import { BackHandler, Platform, View } from 'react-native';
import { NavigationBar } from 'expo-navigation-bar';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import FocusAlarmOverlay from './src/components/FocusAlarmOverlay';
import { useFocusAlarm } from './src/hooks/useFocusAlarm';
import { useFocusSessionRecovery } from './src/hooks/useFocusSessionRecovery';
import { useTaskReminderSync } from './src/hooks/useTaskReminderSync';
import FocusSelectionScreen from './src/screens/FocusSelectionScreen';
import GoalSelectionScreen from './src/screens/GoalSelectionScreen';
import MainScreen from './src/screens/MainScreen';
import PersonalizeScreen from './src/screens/PersonalizeScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import { configureNotificationHandler } from './src/services/notifications';
import {
  loadOnboardingComplete,
  loadOnboardingResumeStep,
} from './src/storage/onboardingStorage';
import { Colors } from './src/theme/colors';
import { ThemeProvider, useTheme } from './src/theme/ThemeProvider';
import { createThemedStyles } from './src/theme/themedStyles';
import { showStorageErrorAlert } from './src/utils/storageErrors';

type ScreenName = 'welcome' | 'focus' | 'goals' | 'personalize' | 'home';
type AppScreen = ScreenName | 'loading';

function AppContent() {
  const [screen, setScreen] = useState<AppScreen>('loading');
  const [loadAttempt, setLoadAttempt] = useState(0);
  const { colors, isDark } = useTheme();
  const focusAlarm = useFocusAlarm();
  useFocusSessionRecovery();
  useTaskReminderSync();

  useEffect(() => {
    configureNotificationHandler();
  }, []);

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(colors.background).catch(
      () => undefined
    );
  }, [colors.background]);

  useEffect(() => {
    let active = true;

    const loadStartScreen = async () => {
      const complete = await loadOnboardingComplete();

      if (!active) {
        return;
      }

      if (complete) {
        setScreen('home');
        return;
      }

      const resumeStep = await loadOnboardingResumeStep();

      if (active) {
        setScreen(resumeStep);
      }
    };

    void loadStartScreen().catch((error) => {
      if (!active) {
        return;
      }

      showStorageErrorAlert('Could not open Loop', error, {
        onRetry: () => setLoadAttempt((current) => current + 1),
      });
    });

    return () => {
      active = false;
    };
  }, [loadAttempt]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (screen === 'focus') {
          setScreen('welcome');
          return true;
        }

        if (screen === 'goals') {
          setScreen('focus');
          return true;
        }

        if (screen === 'personalize') {
          setScreen('goals');
          return true;
        }

        return false;
      }
    );

    return () => subscription.remove();
  }, [screen]);

  const content = (() => {
    switch (screen) {
      case 'focus':
        return <FocusSelectionScreen onContinue={() => setScreen('goals')} />;
      case 'goals':
        return (
          <GoalSelectionScreen
            onBack={() => setScreen('focus')}
            onContinue={() => setScreen('personalize')}
          />
        );
      case 'personalize':
        return (
          <PersonalizeScreen
            onBack={() => setScreen('goals')}
            onFinish={() => setScreen('home')}
          />
        );
      case 'home':
        return <MainScreen />;
      case 'welcome':
        return <WelcomeScreen onStart={() => setScreen('focus')} />;
      default:
        return <View style={styles.loading} />;
    }
  })();

  return (
    <View style={styles.root}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {Platform.OS === 'android' ? (
        <NavigationBar style={isDark ? 'dark' : 'light'} />
      ) : null}
      {content}
      <FocusAlarmOverlay
        visible={focusAlarm.showOverlay}
        state={focusAlarm.state}
        onStop={() => {
          void focusAlarm.stopAlarm();
        }}
      />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = createThemedStyles({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loading: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});
