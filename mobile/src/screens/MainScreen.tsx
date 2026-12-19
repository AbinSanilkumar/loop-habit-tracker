import React, { useCallback, useEffect, useState } from 'react';
import { BackHandler, Text, View } from 'react-native';
import { useFonts } from 'expo-font';
import { Kalam_700Bold } from '@expo-google-fonts/kalam/700Bold';
import { Pacifico_400Regular } from '@expo-google-fonts/pacifico/400Regular';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import BottomNavigation, { MainTab } from '../components/BottomNavigation';
import FocusTimerScreen from './FocusTimerScreen';
import GoalsScreen from './GoalsScreen';
import HabitsScreen from './HabitsScreen';
import HomeScreen from './HomeScreen';
import OverviewScreen from './OverviewScreen';
import ProfileScreen from './ProfileScreen';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';

export default function MainScreen() {
  const [tab, setTab] = useState<MainTab>('home');
  const [focusOpen, setFocusOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const [fontsLoaded, fontError] = useFonts({
    Pacifico: Pacifico_400Regular,
    KalamBold: Kalam_700Bold,
  });

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (focusOpen) {
          setFocusOpen(false);
          return true;
        }

        if (tab !== 'home') {
          setTab('home');
          return true;
        }

        return false;
      }
    );

    return () => subscription.remove();
  }, [focusOpen, tab]);

  const handleChange = useCallback((next: MainTab) => {
    setFocusOpen(false);
    setTab(next);
  }, []);

  if (!fontsLoaded && !fontError) {
    return <View style={styles.loading} />;
  }

  if (fontError) {
    return (
      <View style={styles.fontError}>
        <Text style={styles.fontErrorTitle}>
          Couldn&apos;t load Loop&apos;s fonts
        </Text>
        <Text style={styles.fontErrorMessage}>
          Please restart the app. Your saved data is safe.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {focusOpen ? (
          <FocusTimerScreen
            onGoHome={() => {
              setFocusOpen(false);
              setTab('home');
            }}
          />
        ) : tab === 'home' ? (
          <HomeScreen
            onNavigate={handleChange}
            onOpenFocus={() => setFocusOpen(true)}
          />
        ) : tab === 'goals' ? (
          <GoalsScreen onGoHome={() => setTab('home')} />
        ) : tab === 'habits' ? (
          <HabitsScreen onGoHome={() => setTab('home')} />
        ) : tab === 'overview' ? (
          <OverviewScreen onGoHome={() => setTab('home')} />
        ) : (
          <ProfileScreen
            onGoHome={() => setTab('home')}
            onNavigate={handleChange}
          />
        )}
      </View>

      <BottomNavigation
        active={tab}
        onChange={handleChange}
        bottomInset={insets.bottom}
      />
    </View>
  );
}

const styles = createThemedStyles({
  loading: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  fontError: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    backgroundColor: Colors.background,
  },
  fontErrorTitle: {
    color: Colors.ink,
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  fontErrorMessage: {
    marginTop: 8,
    color: Colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
  },
});
