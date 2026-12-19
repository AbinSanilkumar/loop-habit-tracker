import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';

import BottomSheetModal from './BottomSheetModal';
import { CheckBadge } from './FocusIcons';
import { Colors } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { createThemedStyles } from '../theme/themedStyles';
import type { ThemePreference } from '../storage/themeStorage';

type Props = {
  onClose: () => void;
};

const OPTIONS: {
  preference: ThemePreference;
  title: string;
  helper: string;
  accessibilityLabel: string;
}[] = [
  {
    preference: 'light',
    title: 'Cream',
    helper: 'The signature warm Loop theme.',
    accessibilityLabel: 'Use the Cream light theme',
  },
  {
    preference: 'dark',
    title: 'Night',
    helper: 'A softer dark theme for late loops.',
    accessibilityLabel: 'Use the Night dark theme',
  },
  {
    preference: 'system',
    title: 'System',
    helper: 'Follow your device appearance.',
    accessibilityLabel: 'Use the system theme',
  },
];

export default function ThemeSettingsModal({ onClose }: Props) {
  const { preference, resolvedTheme, setPreference } = useTheme();
  const [saving, setSaving] = useState(false);

  const handleSelect = async (next: ThemePreference) => {
    if (saving || next === preference) {
      return;
    }

    setSaving(true);

    try {
      await setPreference(next);
    } catch {
      Alert.alert(
        'Could not save appearance',
        'Your theme could not be saved. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheetModal visible onClose={onClose}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Appearance</Text>
        <Text style={styles.subtitle}>
          Loop&apos;s warm little corner of the world.
        </Text>

        {OPTIONS.map((option) => {
          const selected = option.preference === preference;

          return (
            <Pressable
              key={option.preference}
              onPress={() => {
                void handleSelect(option.preference);
              }}
              disabled={saving}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={option.accessibilityLabel}
              style={({ pressed }) => [
                styles.option,
                selected && styles.selectedOption,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.preview}>
                {option.preference === 'light' ? (
                  <>
                    <View style={styles.lightBackground} />
                    <View style={styles.lightCard} />
                    <View style={styles.lightHill} />
                  </>
                ) : option.preference === 'dark' ? (
                  <>
                    <View style={styles.darkBackground} />
                    <View style={styles.darkCard} />
                    <View style={styles.darkHill} />
                  </>
                ) : (
                  <>
                    <View style={styles.lightBackground} />
                    <View style={styles.systemDarkHalf} />
                    <View style={styles.lightCard} />
                    <View style={styles.darkCardHalf} />
                    <View style={styles.systemLightHill} />
                    <View style={styles.systemDarkHill} />
                  </>
                )}
              </View>

              <View style={styles.optionCopy}>
                <Text style={styles.optionTitle}>{option.title}</Text>
                <Text style={styles.optionHelper}>
                  {option.preference === 'system'
                    ? `${option.helper} ${resolvedTheme === 'dark' ? 'Night' : 'Cream'} now.`
                    : option.helper}
                </Text>
              </View>

              {selected ? (
                <CheckBadge size={19} />
              ) : (
                <View style={styles.emptyCheck} />
              )}
            </Pressable>
          );
        })}

        <Text style={styles.note}>
          Theme changes are saved on this device and apply immediately.
        </Text>

        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close appearance settings"
          style={({ pressed }) => [
            styles.close,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.closeText}>Close</Text>
        </Pressable>
      </ScrollView>
    </BottomSheetModal>
  );
}

const styles = createThemedStyles({
  title: {
    color: Colors.ink,
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    marginTop: 2,
    color: Colors.primaryDark,
    fontFamily: 'KalamBold',
    fontSize: 14,
    fontStyle: 'italic',
  },
  option: {
    minHeight: 82,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.cardFill,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  selectedOption: {
    borderColor: Colors.navy,
    backgroundColor: Colors.cardFillSelected,
  },
  pressed: {
    opacity: 0.72,
  },
  preview: {
    width: 70,
    height: 58,
    overflow: 'hidden',
    borderRadius: 12,
    borderWidth: 1.2,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  lightBackground: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#FFF8E9',
  },
  lightCard: {
    position: 'absolute',
    left: 10,
    right: 10,
    top: 10,
    height: 18,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#DED8C9',
    backgroundColor: '#FBF4E3',
  },
  lightHill: {
    position: 'absolute',
    left: -6,
    right: -6,
    bottom: -13,
    height: 30,
    borderRadius: 18,
    backgroundColor: '#B1D2E8',
  },
  darkBackground: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#111A21',
  },
  darkCard: {
    position: 'absolute',
    left: 10,
    right: 10,
    top: 10,
    height: 18,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#354852',
    backgroundColor: '#1C2B35',
  },
  darkHill: {
    position: 'absolute',
    left: -6,
    right: -6,
    bottom: -13,
    height: 30,
    borderRadius: 18,
    backgroundColor: '#2B4D62',
  },
  systemDarkHalf: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: 35,
    backgroundColor: '#111A21',
  },
  darkCardHalf: {
    position: 'absolute',
    right: 3,
    top: 10,
    width: 29,
    height: 18,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#354852',
    backgroundColor: '#1C2B35',
  },
  systemLightHill: {
    position: 'absolute',
    left: -6,
    bottom: -13,
    width: 41,
    height: 30,
    borderRadius: 18,
    backgroundColor: '#B1D2E8',
  },
  systemDarkHill: {
    position: 'absolute',
    right: -6,
    bottom: -13,
    width: 41,
    height: 30,
    borderRadius: 18,
    backgroundColor: '#2B4D62',
  },
  optionCopy: {
    flex: 1,
    minWidth: 0,
  },
  optionTitle: {
    color: Colors.navy,
    fontSize: 15,
    fontWeight: '800',
  },
  optionHelper: {
    marginTop: 3,
    color: Colors.textMuted,
    fontSize: 11.5,
    lineHeight: 16,
  },
  emptyCheck: {
    width: 19,
    height: 19,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  note: {
    marginTop: 14,
    color: Colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
  close: {
    alignSelf: 'center',
    marginTop: 14,
    paddingVertical: 6,
    paddingHorizontal: 18,
  },
  closeText: {
    color: Colors.primaryDark,
    fontSize: 14,
    fontWeight: '800',
  },
});
