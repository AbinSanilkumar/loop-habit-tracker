import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  AppState,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from 'react-native';

import BottomSheetModal from './BottomSheetModal';
import PrimaryButton from './PrimaryButton';
import {
  getNotificationPermission,
  openSystemSettings,
  requestNotificationPermission,
  sendTestTaskReminder,
} from '../services/notifications';
import type { PermissionState } from '../services/notifications';
import {
  DEADLINE_LEAD_OPTIONS,
  ReminderSettings,
} from '../storage/onboardingStorage';
import type { DeadlineLeadMinutes } from '../storage/onboardingStorage';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';
import { formatTime12, shiftTime } from '../utils/time';

type Props = {
  reminder: ReminderSettings;
  onClose: () => void;
  onSave: (reminder: ReminderSettings) => Promise<void>;
};

export default function ReminderSettingsModal({
  reminder,
  onClose,
  onSave,
}: Props) {
  const [enabled, setEnabled] = useState(reminder.enabled);
  const [time, setTime] = useState(reminder.time);
  const [deadlineEnabled, setDeadlineEnabled] = useState(
    reminder.deadlineEnabled
  );
  const [deadlineLeadMinutes, setDeadlineLeadMinutes] =
    useState<DeadlineLeadMinutes>(reminder.deadlineLeadMinutes);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [permission, setPermission] = useState<PermissionState>({
    status: 'undetermined',
    canAskAgain: true,
  });
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    const refreshPermission = () => {
      void getNotificationPermission().then((next) => {
        if (mountedRef.current) {
          setPermission(next);
        }
      });
    };

    refreshPermission();

    const subscription = AppState.addEventListener('change', (appState) => {
      if (appState === 'active') {
        refreshPermission();
      }
    });

    return () => {
      subscription.remove();
      mountedRef.current = false;
    };
  }, []);

  const ensurePermission = async (): Promise<PermissionState> => {
    if (permission.status === 'granted') {
      return permission;
    }

    if (!permission.canAskAgain) {
      await openSystemSettings();
      return permission;
    }

    const next = await requestNotificationPermission();

    if (mountedRef.current) {
      setPermission(next);
    }

    return next;
  };

  const handleSave = async () => {
    if (saving) {
      return;
    }

    setSaving(true);

    try {
      if (enabled || deadlineEnabled) {
        await ensurePermission();
      }

      await onSave({
        enabled,
        time,
        deadlineEnabled,
        deadlineLeadMinutes,
      });
    } finally {
      if (mountedRef.current) {
        setSaving(false);
      }
    }
  };

  const handleTest = async () => {
    if (testing) {
      return;
    }

    setTesting(true);

    try {
      const next = await ensurePermission();

      if (next.status !== 'granted') {
        if (mountedRef.current) {
          Alert.alert(
            'Notifications are off',
            'Allow notifications in your device settings to send a test reminder.'
          );
        }

        return;
      }

      await sendTestTaskReminder();
    } catch {
      if (mountedRef.current) {
        Alert.alert(
          'Could not send test reminder',
          'Check notification permissions and try again.'
        );
      }
    } finally {
      if (mountedRef.current) {
        setTesting(false);
      }
    }
  };

  const permissionLabel =
    permission.status === 'granted'
      ? 'Allowed'
      : permission.status === 'undetermined'
        ? 'Not requested'
        : 'Not allowed';

  return (
    <BottomSheetModal visible onClose={onClose}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Reminders</Text>
        <Text style={styles.subtitle}>
          A gentle nudge to keep your loop moving.
        </Text>

        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.copy}>
              <Text style={styles.cardTitle}>Daily reminder</Text>
              <Text style={styles.helper}>
                Choose a time that fits your day.
              </Text>
            </View>
            <Switch
              value={enabled}
              onValueChange={setEnabled}
              accessibilityLabel="Enable daily reminder"
              trackColor={{ false: Colors.switchTrack, true: Colors.secondary }}
              thumbColor={enabled ? Colors.primaryDark : Colors.switchThumb}
              ios_backgroundColor={Colors.switchTrack}
            />
          </View>

          <View
            style={[
              styles.timeRow,
              !enabled && styles.timeRowDisabled,
            ]}
          >
            <Pressable
              onPress={() => setTime((current) => shiftTime(current, -30))}
              disabled={!enabled}
              accessibilityRole="button"
              accessibilityLabel="Earlier reminder time"
              hitSlop={8}
              style={({ pressed }) => [
                styles.timeButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.timeButtonText}>-</Text>
            </Pressable>

            <View style={styles.timeValue}>
              <Text style={styles.timeText}>{formatTime12(time)}</Text>
              <Text style={styles.timeCaption}>Every day</Text>
            </View>

            <Pressable
              onPress={() => setTime((current) => shiftTime(current, 30))}
              disabled={!enabled}
              accessibilityRole="button"
              accessibilityLabel="Later reminder time"
              hitSlop={8}
              style={({ pressed }) => [
                styles.timeButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.timeButtonText}>+</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.copy}>
              <Text style={styles.cardTitle}>Deadline reminders</Text>
              <Text style={styles.helper}>
                Get a nudge before a task with a due time.
              </Text>
            </View>
            <Switch
              value={deadlineEnabled}
              onValueChange={setDeadlineEnabled}
              accessibilityLabel="Enable deadline reminders"
              trackColor={{ false: Colors.switchTrack, true: Colors.secondary }}
              thumbColor={
                deadlineEnabled ? Colors.primaryDark : Colors.switchThumb
              }
              ios_backgroundColor={Colors.switchTrack}
            />
          </View>

          <View
            style={[
              styles.leadRow,
              !deadlineEnabled && styles.timeRowDisabled,
            ]}
          >
            {DEADLINE_LEAD_OPTIONS.map((option) => {
              const selected = option === deadlineLeadMinutes;

              return (
                <Pressable
                  key={option}
                  onPress={() => setDeadlineLeadMinutes(option)}
                  disabled={!deadlineEnabled}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  accessibilityLabel={`Remind me ${option} minutes before a task is due`}
                  style={({ pressed }) => [
                    styles.leadOption,
                    selected && styles.leadOptionSelected,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.leadOptionText,
                      selected && styles.leadOptionTextSelected,
                    ]}
                  >
                    {option} min
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.statusCard}>
          <View style={styles.statusCopy}>
            <Text style={styles.cardTitle}>Notifications</Text>
            <Text style={styles.helper}>
              {permissionLabel} · Loop sends reminders from this device.
            </Text>
          </View>
          <Pressable
            onPress={() => {
              void handleTest();
            }}
            disabled={testing}
            accessibilityRole="button"
            accessibilityLabel="Send a test task reminder"
            style={({ pressed }) => [
              styles.testButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.testButtonText}>
              {testing ? 'Sending...' : 'Send test'}
            </Text>
          </Pressable>
        </View>

        <Text style={styles.note}>
          {enabled || deadlineEnabled
            ? 'Loop schedules reminders from this device. Changing or completing tasks updates the schedule.'
            : 'Reminders are off. Your saved preferences are kept for when you turn them back on.'}
        </Text>

        <PrimaryButton
          label="Save reminder"
          onPress={handleSave}
          loading={saving}
          loadingLabel="Saving..."
          height={50}
          fontSize={16}
          showArrow={false}
          accessibilityLabel="Save reminder preferences"
          style={styles.save}
        />

        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Cancel reminder editing"
          hitSlop={8}
          style={({ pressed }) => [
            styles.cancel,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.cancelText}>Cancel</Text>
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
  card: {
    marginTop: 18,
    borderRadius: 19,
    borderWidth: 1.4,
    borderColor: Colors.border,
    backgroundColor: Colors.cardFill,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  copy: {
    flex: 1,
    paddingRight: 12,
  },
  cardTitle: {
    color: Colors.navy,
    fontSize: 15,
    fontWeight: '800',
  },
  helper: {
    marginTop: 3,
    color: Colors.textMuted,
    fontSize: 12,
    lineHeight: 17,
  },
  timeRow: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeRowDisabled: {
    opacity: 0.42,
  },
  timeButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: Colors.background,
  },
  timeButtonText: {
    color: Colors.primaryDark,
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 27,
  },
  timeValue: {
    alignItems: 'center',
  },
  timeText: {
    color: Colors.navy,
    fontSize: 24,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  timeCaption: {
    marginTop: 1,
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  leadRow: {
    marginTop: 15,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  leadOption: {
    minWidth: 54,
    alignItems: 'center',
    borderRadius: 13,
    borderWidth: 1.3,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    paddingHorizontal: 9,
    paddingVertical: 8,
  },
  leadOptionSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.secondary,
  },
  leadOptionText: {
    color: Colors.textMuted,
    fontSize: 11.5,
    fontWeight: '700',
  },
  leadOptionTextSelected: {
    color: Colors.ink,
  },
  statusCard: {
    marginTop: 12,
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 17,
    borderWidth: 1.2,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  statusCopy: {
    flex: 1,
    minWidth: 0,
    paddingRight: 12,
  },
  testButton: {
    borderRadius: 14,
    borderWidth: 1.3,
    borderColor: Colors.primary,
    backgroundColor: Colors.cardFill,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  testButtonText: {
    color: Colors.primaryDark,
    fontSize: 11.5,
    fontWeight: '800',
  },
  note: {
    marginTop: 14,
    color: Colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
  save: {
    width: '100%',
    marginTop: 18,
  },
  cancel: {
    alignSelf: 'center',
    marginTop: 10,
    paddingVertical: 4,
  },
  cancelText: {
    color: Colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.7,
  },
});
