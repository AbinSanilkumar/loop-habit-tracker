import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';

import BottomSheetModal from './BottomSheetModal';
import { CheckBadge } from './FocusIcons';
import PrimaryButton from './PrimaryButton';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';
import {
  DEFAULT_FOCUS_SETTINGS,
  FOCUS_DURATION_CONFIG,
  FocusMode,
  FocusSession,
  FocusSettings,
  formatFocusTotal,
  getDurationMinutes,
  setDurationMinutes,
} from '../utils/focusTimer';

type Props = {
  settings: FocusSettings;
  history: FocusSession[];
  onClose: () => void;
  onSave: (settings: FocusSettings) => void;
};

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function formatSessionTime(value: string) {
  const date = new Date(value);
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  const sameDay = (target: Date) =>
    target.getFullYear() === now.getFullYear() &&
    target.getMonth() === now.getMonth() &&
    target.getDate() === now.getDate();

  const day = sameDay(date)
    ? 'Today'
    : sameDay(yesterday)
      ? 'Yesterday'
      : `${MONTHS[date.getMonth()]} ${date.getDate()}`;

  const hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const hour12 = hours % 12 || 12;
  const suffix = hours < 12 ? 'AM' : 'PM';

  return `${day} · ${hour12}:${minutes} ${suffix}`;
}

const ROWS: {
  mode: FocusMode;
  title: string;
  helper: string;
}[] = [
  {
    mode: 'focus',
    title: 'Focus session',
    helper: 'Your main concentration block',
  },
  {
    mode: 'shortBreak',
    title: 'Short break',
    helper: 'A quick reset between sessions',
  },
  {
    mode: 'longBreak',
    title: 'Long break',
    helper: 'A longer rest after deep work',
  },
];

export default function FocusSettingsModal({
  settings,
  history,
  onClose,
  onSave,
}: Props) {
  const [draft, setDraft] = useState<FocusSettings>(settings);
  const totalFocusSeconds = history.reduce(
    (total, session) => total + session.durationSeconds,
    0
  );
  const recentSessions = history.slice(0, 5);

  const changeDuration = (mode: FocusMode, delta: number) => {
    setDraft((current) =>
      setDurationMinutes(
        current,
        mode,
        getDurationMinutes(current, mode) + delta
      )
    );
  };

  return (
    <BottomSheetModal visible onClose={onClose}>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Timer settings</Text>
        <Text style={styles.subtitle}>
          Shape a rhythm that fits your day.
        </Text>

        <View style={styles.rows}>
          {ROWS.map((row) => {
            const config = FOCUS_DURATION_CONFIG[row.mode];
            const minutes = getDurationMinutes(draft, row.mode);
            const decrementDisabled = minutes <= config.min;
            const incrementDisabled = minutes >= config.max;

            return (
              <View key={row.mode} style={styles.row}>
                <View style={styles.rowCopy}>
                  <Text style={styles.rowTitle}>{row.title}</Text>
                  <Text style={styles.rowHelper}>{row.helper}</Text>
                </View>

                <View style={styles.stepper}>
                  <Pressable
                    onPress={() =>
                      changeDuration(row.mode, -config.step)
                    }
                    disabled={decrementDisabled}
                    accessibilityRole="button"
                    accessibilityLabel={`Decrease ${row.title.toLowerCase()} duration`}
                    accessibilityState={{
                      disabled: decrementDisabled,
                    }}
                    hitSlop={6}
                    style={({ pressed }) => [
                      styles.stepButton,
                      decrementDisabled && styles.stepButtonDisabled,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.stepText}>−</Text>
                  </Pressable>

                  <View style={styles.valueWrap}>
                    <Text style={styles.value}>{minutes}</Text>
                    <Text style={styles.unit}>min</Text>
                  </View>

                  <Pressable
                    onPress={() =>
                      changeDuration(row.mode, config.step)
                    }
                    disabled={incrementDisabled}
                    accessibilityRole="button"
                    accessibilityLabel={`Increase ${row.title.toLowerCase()} duration`}
                    accessibilityState={{
                      disabled: incrementDisabled,
                    }}
                    hitSlop={6}
                    style={({ pressed }) => [
                      styles.stepButton,
                      incrementDisabled && styles.stepButtonDisabled,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.stepText}>+</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>

        <Text style={styles.note}>
          New durations apply when you start your next session.
        </Text>

        <PrimaryButton
          label="Save durations"
          onPress={() => onSave(draft)}
          height={50}
          fontSize={16}
          showArrow={false}
          accessibilityLabel="Save timer durations"
          style={styles.save}
        />

        <Pressable
          onPress={() => setDraft({ ...DEFAULT_FOCUS_SETTINGS })}
          accessibilityRole="button"
          accessibilityLabel="Reset timer durations to defaults"
          style={({ pressed }) => [
            styles.reset,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.resetText}>Reset to defaults</Text>
        </Pressable>

        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Cancel timer settings"
          hitSlop={8}
          style={({ pressed }) => [
            styles.cancel,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>

        <View style={styles.history}>
          <View style={styles.historyHeader}>
            <Text style={styles.historyTitle}>Recent focus</Text>
            <Text style={styles.historyTotal}>
              {history.length === 0
                ? 'No sessions yet'
                : `${history.length} ${
                    history.length === 1 ? 'session' : 'sessions'
                  } · ${formatFocusTotal(totalFocusSeconds)}`}
            </Text>
          </View>

          {recentSessions.length === 0 ? (
            <Text style={styles.historyEmpty}>
              Completed focus sessions will appear here.
            </Text>
          ) : (
            <View style={styles.historyList}>
              {recentSessions.map((session) => (
                <View key={session.id} style={styles.historyRow}>
                  <CheckBadge size={16} />
                  <Text style={styles.historyDate}>
                    {formatSessionTime(session.completedAt)}
                  </Text>
                  <Text style={styles.historyDuration}>
                    {Math.round(session.durationSeconds / 60)} min
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </BottomSheetModal>
  );
}

const styles = createThemedStyles({
  scroll: {
    flexShrink: 1,
  },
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
  rows: {
    marginTop: 16,
    gap: 9,
  },
  row: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 17,
    borderWidth: 1.4,
    borderColor: Colors.border,
    backgroundColor: Colors.cardFill,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  rowCopy: {
    flex: 1,
    minWidth: 0,
  },
  rowTitle: {
    color: Colors.navy,
    fontSize: 14,
    fontWeight: '800',
  },
  rowHelper: {
    marginTop: 2,
    color: Colors.textMuted,
    fontSize: 11.5,
    lineHeight: 16,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stepButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 1.4,
    borderColor: Colors.primary,
    backgroundColor: Colors.background,
  },
  stepButtonDisabled: {
    opacity: 0.4,
  },
  stepText: {
    color: Colors.primaryDark,
    fontSize: 19,
    fontWeight: '800',
    lineHeight: 21,
  },
  valueWrap: {
    minWidth: 42,
    alignItems: 'center',
  },
  value: {
    color: Colors.navy,
    fontSize: 19,
    fontWeight: '800',
    lineHeight: 21,
    fontVariant: ['tabular-nums'],
  },
  unit: {
    color: Colors.textMuted,
    fontSize: 9,
    fontWeight: '700',
  },
  note: {
    marginTop: 13,
    color: Colors.textMuted,
    fontSize: 12,
    lineHeight: 17,
    textAlign: 'center',
  },
  save: {
    marginTop: 16,
    width: '100%',
  },
  reset: {
    alignSelf: 'center',
    marginTop: 12,
    paddingVertical: 4,
  },
  resetText: {
    color: Colors.primaryDark,
    fontSize: 12.5,
    fontWeight: '700',
  },
  cancel: {
    alignSelf: 'center',
    marginTop: 6,
    paddingVertical: 4,
  },
  cancelText: {
    color: Colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  history: {
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 15,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 8,
  },
  historyTitle: {
    color: Colors.ink,
    fontSize: 16,
    fontWeight: '800',
  },
  historyTotal: {
    flexShrink: 1,
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'right',
  },
  historyEmpty: {
    marginTop: 9,
    color: Colors.textMuted,
    fontFamily: 'KalamBold',
    fontSize: 13,
    fontStyle: 'italic',
    lineHeight: 18,
  },
  historyList: {
    marginTop: 8,
    gap: 6,
  },
  historyRow: {
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    backgroundColor: Colors.cardFill,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  historyDate: {
    flex: 1,
    color: Colors.navy,
    fontSize: 12,
    fontWeight: '700',
  },
  historyDuration: {
    color: Colors.primaryDark,
    fontSize: 11.5,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.7,
  },
});
