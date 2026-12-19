import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ArrowLeftIcon,
} from '../components/DashboardIcons';
import { CheckBadge } from '../components/FocusIcons';
import FocusScene from '../components/FocusScene';
import FocusSettingsModal from '../components/FocusSettingsModal';
import FocusTimerDial from '../components/FocusTimerDial';
import {
  ReplayIcon,
  SettingsSlidersIcon,
} from '../components/FocusTimerIcons';
import { useFocusTimer } from '../hooks/useFocusTimer';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';
import {
  FOCUS_MODES,
  FOCUS_MODE_LABELS,
  FocusMode,
  formatFocusTotal,
} from '../utils/focusTimer';

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

type Props = {
  onGoHome: () => void;
};

export default function FocusTimerScreen({ onGoHome }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const focus = useFocusTimer();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  if (!focus.hydrated) {
    return <View style={styles.loading} />;
  }

  const compact = height < 700;
  const hPad = Math.round(clamp(width * 0.05, 16, 22));
  const contentWidth = Math.min(width - hPad * 2, 520);
  const dialSize = Math.round(
    clamp(height * (compact ? 0.34 : 0.33), compact ? 190 : 210, 286)
  );
  const sceneHeight = Math.round(
    clamp(height * (compact ? 0.145 : 0.16), compact ? 96 : 108, 142)
  );
  const segmentHeight = Math.round(clamp(width * 0.102, 36, 40));
  const segmentFontSize = Math.round(clamp(width * 0.034, 11.5, 13));
  const resetVisible = focus.timer.status !== 'idle';

  const requestModeChange = (mode: FocusMode) => {
    if (mode === focus.timer.mode) {
      return;
    }

    if (focus.hasProgress) {
      Alert.alert(
        'Switch timer mode?',
        'Your current session will be reset. Only completed focus sessions are saved.',
        [
          { text: 'Keep going', style: 'cancel' },
          {
            text: 'Switch',
            style: 'destructive',
            onPress: () => focus.switchMode(mode),
          },
        ]
      );
      return;
    }

    focus.switchMode(mode);
  };

  const sessionCount = focus.completedSessions;
  const statsText =
    sessionCount === 0
      ? 'Start your first focus session.'
      : `${sessionCount} ${
          sessionCount === 1 ? 'session' : 'sessions'
        } · ${formatFocusTotal(focus.totalFocusSeconds)} focused`;

  const completionText =
    focus.timer.mode === 'focus'
      ? `Focus session complete — ${Math.round(
          focus.timer.durationSeconds / 60
        )} min logged.`
      : 'Break complete. Ready when you are.';

  const statusText =
    focus.timer.status === 'completed'
      ? completionText
      : focus.timer.status === 'paused'
        ? 'Paused — resume whenever you are ready.'
        : statsText;
  const completed = focus.timer.status === 'completed';

  return (
    <View style={styles.container}>

      <View
        pointerEvents="none"
        style={[styles.sceneLayer, { height: sceneHeight }]}
      >
        <FocusScene width={width} height={sceneHeight} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          paddingHorizontal: hPad,
          paddingTop: Math.max(insets.top, 10) + (compact ? 10 : 18),
          paddingBottom: sceneHeight + 12,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ width: contentWidth, alignSelf: 'center' }}>
          <View style={styles.topBar}>
            <Pressable
              onPress={onGoHome}
              accessibilityRole="button"
              accessibilityLabel="Back to Home"
              hitSlop={8}
              style={({ pressed }) => [
                styles.topButton,
                pressed && styles.pressed,
              ]}
            >
              <ArrowLeftIcon size={22} color={Colors.navy} />
            </Pressable>

            <Text style={styles.logo}>Loop</Text>

            <Pressable
              onPress={() => setSettingsOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Adjust timer durations"
              hitSlop={8}
              style={({ pressed }) => [
                styles.topButton,
                pressed && styles.pressed,
              ]}
            >
              <SettingsSlidersIcon size={21} color={Colors.navy} />
            </Pressable>
          </View>

          <View
            accessibilityRole="tablist"
            style={[
              styles.segments,
              compact && styles.segmentsCompact,
              {
                height: segmentHeight,
                borderRadius: segmentHeight / 2,
              },
            ]}
          >
            {FOCUS_MODES.map((mode) => {
              const selected = focus.timer.mode === mode;

              return (
                <Pressable
                  key={mode}
                  onPress={() => requestModeChange(mode)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                  accessibilityLabel={FOCUS_MODE_LABELS[mode]}
                  style={({ pressed }) => [
                    styles.segment,
                    {
                      borderRadius: (segmentHeight - 6) / 2,
                    },
                    selected && styles.segmentSelected,
                    pressed && styles.segmentPressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      {
                        fontSize: segmentFontSize,
                        lineHeight: Math.round(segmentFontSize * 1.25),
                      },
                      selected && styles.segmentTextSelected,
                    ]}
                  >
                    {FOCUS_MODE_LABELS[mode]}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={[styles.dialWrap, compact && styles.dialWrapCompact]}>
            <FocusTimerDial
              size={dialSize}
              timer={focus.timer}
              onToggle={focus.toggle}
            />
          </View>

          <View
            style={[
              styles.statusRow,
              !compact && { width: dialSize, alignSelf: 'center' },
            ]}
          >
            <View style={styles.statusCopy}>
              {completed ? (
                <View style={styles.completionRow}>
                  <CheckBadge size={16} />
                  <Text
                    accessibilityLiveRegion="polite"
                    style={styles.statusTextStrong}
                  >
                    {statusText}
                  </Text>
                </View>
              ) : (
                <Text
                  accessibilityLiveRegion="polite"
                  style={styles.statusText}
                >
                  {statusText}
                </Text>
              )}
            </View>

            {resetVisible ? (
              <Pressable
                onPress={focus.reset}
                accessibilityRole="button"
                accessibilityLabel="Reset timer"
                hitSlop={8}
                style={({ pressed }) => [
                  styles.resetButton,
                  pressed && styles.pressed,
                ]}
              >
                <ReplayIcon size={13} color={Colors.primaryDark} />
                <Text style={styles.resetText}>Reset</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </ScrollView>

      {settingsOpen ? (
        <FocusSettingsModal
          settings={focus.settings}
          history={focus.history}
          onClose={() => setSettingsOpen(false)}
          onSave={(settings) => {
            void focus
              .updateSettings(settings)
              .then(() => {
                if (mountedRef.current) {
                  setSettingsOpen(false);
                }
              })
              .catch(() => undefined);
          }}
        />
      ) : null}
    </View>
  );
}

const styles = createThemedStyles({
  loading: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  sceneLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 4,
    zIndex: 0,
  },
  scroll: {
    flex: 1,
    backgroundColor: 'transparent',
    zIndex: 1,
  },
  topBar: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    fontFamily: 'Pacifico',
    fontSize: 28,
    lineHeight: 40,
    color: Colors.primaryDark,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  segments: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.4,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    paddingHorizontal: 3,
  },
  segmentsCompact: {
    marginTop: 12,
  },
  segment: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  segmentSelected: {
    backgroundColor: Colors.primary,
  },
  segmentPressed: {
    opacity: 0.78,
  },
  segmentText: {
    color: Colors.navy,
    fontWeight: '700',
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  segmentTextSelected: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  dialWrap: {
    marginTop: 20,
    alignItems: 'center',
  },
  dialWrapCompact: {
    marginTop: 14,
  },
  statusRow: {
    marginTop: 16,
    minHeight: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusCopy: {
    flex: 1,
    minWidth: 0,
  },
  completionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusText: {
    color: Colors.textMuted,
    fontFamily: 'KalamBold',
    fontSize: 13,
    fontStyle: 'italic',
    lineHeight: 18,
  },
  statusTextStrong: {
    flex: 1,
    color: Colors.navy,
    fontFamily: 'KalamBold',
    fontSize: 13,
    fontStyle: 'italic',
    lineHeight: 18,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderRadius: 12,
    borderWidth: 1.2,
    borderColor: Colors.border,
    backgroundColor: Colors.cardFill,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  resetText: {
    color: Colors.primaryDark,
    fontSize: 11,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.7,
  },
});
