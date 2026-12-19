import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Appearance, useColorScheme } from 'react-native';

import {
  darkColors,
  getActiveTheme,
  lightColors,
  setActiveTheme,
} from './colors';
import type { ResolvedTheme, ThemeColors } from './colors';
import {
  DEFAULT_THEME_PREFERENCE,
  loadThemePreference,
  saveThemePreference,
} from '../storage/themeStorage';
import type { ThemePreference } from '../storage/themeStorage';
import { showStorageErrorAlert } from '../utils/storageErrors';

type ThemeContextValue = {
  colors: ThemeColors;
  isDark: boolean;
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setPreference: (preference: ThemePreference) => Promise<void>;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

type Props = {
  children: React.ReactNode;
};

export function ThemeProvider({ children }: Props) {
  const systemTheme = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>(
    DEFAULT_THEME_PREFERENCE
  );

  useEffect(() => {
    Appearance.setColorScheme(preference === 'system' ? 'auto' : preference);
  }, [preference]);

  useEffect(() => {
    let active = true;

    loadThemePreference()
      .then((stored) => {
        if (active) {
          setPreferenceState(stored);
        }
      })
      .catch((error) => {
        if (active) {
          showStorageErrorAlert('Could not load appearance settings', error);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const resolvedTheme: ResolvedTheme =
    preference === 'system'
      ? systemTheme === 'dark'
        ? 'dark'
        : 'light'
      : preference;

  if (getActiveTheme() !== resolvedTheme) {
    setActiveTheme(resolvedTheme);
  }

  const setPreference = useCallback(
    async (next: ThemePreference) => {
      const previous = preference;

      if (next === previous) {
        return;
      }

      setPreferenceState(next);

      try {
        await saveThemePreference(next);
      } catch (error) {
        setPreferenceState(previous);
        throw error;
      }
    },
    [preference]
  );

  const value = useMemo<ThemeContextValue>(
    () => ({
      colors: resolvedTheme === 'dark' ? darkColors : lightColors,
      isDark: resolvedTheme === 'dark',
      preference,
      resolvedTheme,
      setPreference,
    }),
    [preference, resolvedTheme, setPreference]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);

  if (!value) {
    throw new Error('useTheme must be used inside ThemeProvider.');
  }

  return value;
}
