import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  AppState,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from 'react-native';

import BottomSheetModal from './BottomSheetModal';
import PrimaryButton from './PrimaryButton';
import {
  isNativeFocusAlarmAvailable,
  startFocusAlarmTest,
  stopFocusAlarmTest,
} from '../services/focusAlarmService';
import {
  getExactAlarmPermission,
  getNotificationPermission,
  openSystemSettings,
  requestExactAlarmPermission,
  requestNotificationPermission,
} from '../services/notifications';
import type { PermissionState } from '../services/notifications';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';
import type { FocusAlarmSettings } from '../utils/focusAlarm';

type Props = {
  settings: FocusAlarmSettings;
  onClose: () => void;
  onSave: (settings: FocusAlarmSettings) => Promise<void>;
};

function permissionLabel(permission: PermissionState): string {
  if (permission.status === 'granted') {
    return 'Allowed';
  }

  if (permission.status === 'undetermined') {
    return 'Not requested';
  }

  return 'Not allowed';
}

export default function FocusAlarmSettingsModal({
  settings,
  onClose,
  onSave,
}: Props) {
  const [enabled, setEnabled] = useState(settings.enabled);
  const [vibration, setVibration] = useState(settings.vibration);
  const [notificationPermission, setNotificationPermission] =
    useState<PermissionState>({
      status: 'undetermined',
      canAskAgain: true,
    });
  const [exactAlarmPermission, setExactAlarmPermission] =
    useState<PermissionState>({
      status: 'undetermined',
      canAskAgain: true,
    });
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    const refreshPermissions = () => {
      void Promise.all([
        getNotificationPermission(),
        getExactAlarmPermission(),
      ]).then(([notification, exactAlarm]) => {
        if (!mountedRef.current) {
          return;
        }

        setNotificationPermission(notification);
        setExactAlarmPermission(exactAlarm);
      });
    };

    refreshPermissions();

    const subscription = AppState.addEventListener('change', (appState) => {
      if (appState === 'active') {
        refreshPermissions();
      }
    });

    return () => {
      subscription.remove();
      mountedRef.current = false;
      void stopFocusAlarmTest();
    };
  }, []);

  const handleNotificationPermission = async () => {
    if (notificationPermission.canAskAgain) {
      const next = await requestNotificationPermission();

      if (mountedRef.current) {
        setNotificationPermission(next);
      }

      return;
    }

    await openSystemSettings();
  };

  const handleExactAlarmPermission = async () => {
    const next = await requestExactAlarmPermission();

    if (mountedRef.current) {
      setExactAlarmPermission(next);
    }
  };

  const handleTest = async () => {
    if (testing) {
      await stopFocusAlarmTest();

      if (mountedRef.current) {
        setTesting(false);
      }

      return;
    }

    try {
      await startFocusAlarmTest(vibration);

      if (mountedRef.current) {
        setTesting(true);
      }
    } catch {
      if (mountedRef.current) {
        Alert.alert(
          'Could not start test alarm',
          'Check notification permission and try again.'
        );
      }
    }
  };

  const handleSave = async () => {
    if (saving) {
      return;
    }

    setSaving(true);

    try {
      if (enabled && notificationPermission.status !== 'granted') {
        const next = await requestNotificationPermission();

        if (mountedRef.current) {
          setNotificationPermission(next);
        }
      }

      if (enabled && exactAlarmPermission.status !== 'granted') {
        const next = await requestExactAlarmPermission();

        if (mountedRef.current) {
          setExactAlarmPermission(next);
        }
      }

      if (testing) {
        await stopFocusAlarmTest();
      }

      await onSave({ enabled, vibration });

      if (mountedRef.current) {
        setTesting(false);
      }
    } finally {
      if (mountedRef.current) {
        setSaving(false);
      }
    }
  };

  const handleClose = () => {
    if (testing) {
      void stopFocusAlarmTest();
    }

    onClose();
  };

  const notificationReady =
    notificationPermission.status === 'granted';
  const exactTimingReady =
    exactAlarmPermission.status === 'granted';
  const nativeAlarmAvailable = isNativeFocusAlarmAvailable();
  const unavailableNote =
    Platform.OS === 'android'
      ? 'Expo Go can only ring while Loop is open. Install an Android development build for background alarms.'
      : 'Background alarms are available on Android development builds. On this device, the alarm rings while Loop is open.';

  return (
    <BottomSheetModal visible onClose={handleClose}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Focus alarm</Text>
        <Text style={styles.subtitle}>
          A clear signal when your timer reaches zero.
        </Text>

        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.copy}>
              <Text style={styles.rowTitle}>Alarm</Text>
              <Text style={styles.helper}>
                Ring and show a Stop action when a timer ends.
              </Text>
            </View>
            <Switch
              value={enabled}
              onValueChange={setEnabled}
              accessibilityLabel="Enable focus alarm"
              trackColor={{ false: Colors.switchTrack, true: Colors.secondary }}
              thumbColor={enabled ? Colors.primaryDark : Colors.switchThumb}
              ios_backgroundColor={Colors.switchTrack}
            />
          </View>

          <View style={[styles.row, styles.rowDivider]}>
            <View style={styles.copy}>
              <Text style={styles.rowTitle}>Vibration</Text>
              <Text style={styles.helper}>
                Add a repeating vibration while the alarm rings.
              </Text>
            </View>
            <Switch
              value={vibration}
              onValueChange={setVibration}
              accessibilityLabel="Enable focus alarm vibration"
              trackColor={{ false: Colors.switchTrack, true: Colors.secondary }}
              thumbColor={vibration ? Colors.primaryDark : Colors.switchThumb}
              ios_backgroundColor={Colors.switchTrack}
            />
          </View>
        </View>

        <View style={styles.statusCard}>
          <View style={styles.statusRow}>
            <View style={styles.copy}>
              <Text style={styles.statusTitle}>Notifications</Text>
              <Text style={styles.statusValue}>
                {permissionLabel(notificationPermission)}
              </Text>
            </View>
            {notificationReady ? null : (
              <Pressable
                onPress={() => {
                  void handleNotificationPermission();
                }}
                accessibilityRole="button"
                accessibilityLabel="Allow notifications for focus alarm"
                style={({ pressed }) => [
                  styles.smallButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.smallButtonText}>
                  {notificationPermission.canAskAgain
                    ? 'Allow'
                    : 'Settings'}
                </Text>
              </Pressable>
            )}
          </View>

          <View style={[styles.statusRow, styles.statusDivider]}>
            <View style={styles.copy}>
              <Text style={styles.statusTitle}>Exact timing</Text>
              <Text style={styles.statusValue}>
                {exactTimingReady
                  ? 'Exact alarms allowed'
                  : 'Approximate timing'}
              </Text>
            </View>
            {exactTimingReady ? null : (
              <Pressable
                onPress={() => {
                  void handleExactAlarmPermission();
                }}
                accessibilityRole="button"
                accessibilityLabel="Allow exact focus alarms"
                style={({ pressed }) => [
                  styles.smallButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.smallButtonText}>Allow</Text>
              </Pressable>
            )}
          </View>
        </View>

        <View style={styles.testCard}>
          <View style={styles.copy}>
            <Text style={styles.rowTitle}>Test alarm</Text>
            <Text style={styles.helper}>
              {testing
                ? 'Test alarm active. Tap Stop test to silence it.'
                : 'Rings in the background on Android development builds.'}
            </Text>
          </View>
          <Pressable
            onPress={() => {
              void handleTest();
            }}
            accessibilityRole="button"
            accessibilityLabel={
              testing ? 'Stop test alarm' : 'Start test alarm'
            }
            style={({ pressed }) => [
              styles.testButton,
              testing && styles.testButtonActive,
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.testButtonText,
                testing && styles.testButtonTextActive,
              ]}
            >
              {testing ? 'Stop test' : 'Test'}
            </Text>
          </Pressable>
        </View>

        <Text style={styles.note}>
          {nativeAlarmAvailable
            ? 'The alarm can ring in the background and on the lock screen. Allow exact alarms so Android does not delay it while the phone is locked.'
            : unavailableNote}
        </Text>

        <PrimaryButton
          label="Save alarm settings"
          onPress={() => {
            void handleSave();
          }}
          loading={saving}
          loadingLabel="Saving..."
          height={50}
          fontSize={16}
          showArrow={false}
          accessibilityLabel="Save focus alarm settings"
          style={styles.save}
        />

        <Pressable
          onPress={handleClose}
          accessibilityRole="button"
          accessibilityLabel="Cancel focus alarm settings"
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
    paddingHorizontal: 15,
  },
  row: {
    minHeight: 66,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
  },
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: Colors.dashboardDivider,
  },
  copy: {
    flex: 1,
    minWidth: 0,
    paddingRight: 12,
  },
  rowTitle: {
    color: Colors.navy,
    fontSize: 14.5,
    fontWeight: '800',
  },
  helper: {
    marginTop: 3,
    color: Colors.textMuted,
    fontSize: 11.5,
    lineHeight: 16,
  },
  statusCard: {
    marginTop: 12,
    borderRadius: 17,
    borderWidth: 1.2,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    paddingHorizontal: 14,
  },
  statusRow: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  statusDivider: {
    borderTopWidth: 1,
    borderTopColor: Colors.dashboardDivider,
  },
  statusTitle: {
    color: Colors.navy,
    fontSize: 13,
    fontWeight: '800',
  },
  statusValue: {
    marginTop: 2,
    color: Colors.textMuted,
    fontSize: 11.5,
  },
  smallButton: {
    borderRadius: 13,
    borderWidth: 1.2,
    borderColor: Colors.primary,
    backgroundColor: Colors.cardFill,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  smallButtonText: {
    color: Colors.primaryDark,
    fontSize: 11.5,
    fontWeight: '800',
  },
  testCard: {
    marginTop: 12,
    minHeight: 66,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 17,
    borderWidth: 1.2,
    borderColor: Colors.border,
    backgroundColor: Colors.cardFill,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  testButton: {
    borderRadius: 15,
    borderWidth: 1.4,
    borderColor: Colors.primary,
    backgroundColor: Colors.background,
    paddingHorizontal: 15,
    paddingVertical: 9,
  },
  testButtonActive: {
    backgroundColor: Colors.primaryDark,
    borderColor: Colors.primaryDark,
  },
  testButtonText: {
    color: Colors.primaryDark,
    fontSize: 12,
    fontWeight: '800',
  },
  testButtonTextActive: {
    color: '#FFFFFF',
  },
  note: {
    marginTop: 13,
    color: Colors.textMuted,
    fontSize: 11.5,
    lineHeight: 17,
  },
  save: {
    width: '100%',
    marginTop: 17,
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
