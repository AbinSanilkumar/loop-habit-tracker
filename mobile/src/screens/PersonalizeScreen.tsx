import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  LayoutChangeEvent,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AvatarPicker from '../components/AvatarPicker';
import OnboardingHeader from '../components/OnboardingHeader';
import OnboardingLandscape from '../components/OnboardingLandscape';
import PrimaryButton from '../components/PrimaryButton';
import { requestNotificationPermission } from '../services/notifications';
import { syncTaskReminders } from '../services/taskReminderService';
import {
  AvatarId,
  DEFAULT_REMINDER,
  loadAvatar,
  loadProfileName,
  loadReminder,
  saveAvatar,
  saveOnboardingComplete,
  saveOnboardingProgress,
  saveProfileName,
  saveReminder,
} from '../storage/onboardingStorage';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';
import { showStorageErrorAlert } from '../utils/storageErrors';
import { formatTime12, shiftTime } from '../utils/time';

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

type Props = {
  onBack: () => void;
  onFinish: () => void;
};

export default function PersonalizeScreen({ onBack, onFinish }: Props) {
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [layout, setLayout] = useState({
    width: window.width,
    height: window.height,
  });
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<AvatarId>('default');
  const [reminderEnabled, setReminderEnabled] = useState(
    DEFAULT_REMINDER.enabled
  );
  const [reminderTime, setReminderTime] = useState(DEFAULT_REMINDER.time);
  const [deadlineEnabled, setDeadlineEnabled] = useState(
    DEFAULT_REMINDER.deadlineEnabled
  );
  const [deadlineLeadMinutes, setDeadlineLeadMinutes] = useState(
    DEFAULT_REMINDER.deadlineLeadMinutes
  );
  const [nameError, setNameError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const interactedRef = useRef(false);
  const savingRef = useRef(false);
  const mountedRef = useRef(true);
  const inputRef = useRef<React.ComponentRef<typeof TextInput> | null>(null);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setLayout((previous) =>
      previous.width === width && previous.height === height
        ? previous
        : { width, height }
    );
  }, []);

  useEffect(() => {
    let active = true;

    Promise.all([loadProfileName(), loadAvatar(), loadReminder()])
      .then(([storedName, storedAvatar, storedReminder]) => {
        if (!active || interactedRef.current) {
          return;
        }

        if (storedName) {
          setName(storedName);
        }

        setAvatar(storedAvatar);
        setReminderEnabled(storedReminder.enabled);
        setReminderTime(storedReminder.time);
        setDeadlineEnabled(storedReminder.deadlineEnabled);
        setDeadlineLeadMinutes(storedReminder.deadlineLeadMinutes);
      })
      .catch((error) => {
        if (!active) {
          return;
        }

        showStorageErrorAlert('Could not load your saved setup', error, {
          onRetry: () => setLoadAttempt((current) => current + 1),
          onGoBack: onBack,
        });
      });

    return () => {
      active = false;
    };
  }, [loadAttempt, onBack]);

  const handleNameChange = useCallback(
    (value: string) => {
      interactedRef.current = true;
      setName(value);

      if (nameError && value.trim().length > 0) {
        setNameError(false);
      }
    },
    [nameError]
  );

  const handleAvatarChange = useCallback((id: AvatarId) => {
    interactedRef.current = true;
    setAvatar(id);
  }, []);

  const handleReminderToggle = useCallback((value: boolean) => {
    interactedRef.current = true;
    setReminderEnabled(value);
  }, []);

  const shiftReminder = useCallback((deltaMinutes: number) => {
    interactedRef.current = true;
    setReminderTime((current) => shiftTime(current, deltaMinutes));
  }, []);

  const handleFinish = useCallback(async () => {
    const trimmed = name.trim();

    if (!trimmed) {
      setNameError(true);
      inputRef.current?.focus();
      return;
    }

    if (savingRef.current) {
      return;
    }

    savingRef.current = true;
    setSaving(true);
    Keyboard.dismiss();

    try {
      await saveProfileName(trimmed);
      await saveAvatar(avatar);
      await saveReminder({
        enabled: reminderEnabled,
        time: reminderTime,
        deadlineEnabled,
        deadlineLeadMinutes,
      });

      if (reminderEnabled || deadlineEnabled) {
        await requestNotificationPermission();
      }

      void syncTaskReminders().catch(() => undefined);

      await saveOnboardingProgress('personalize');
      await saveOnboardingComplete(true);

      if (!mountedRef.current) {
        return;
      }

      setSaving(false);
      onFinish();
    } catch (error) {
      if (!mountedRef.current) {
        return;
      }

      setSaving(false);
      showStorageErrorAlert('Could not finish setup', error);
    } finally {
      savingRef.current = false;
    }
  }, [
    avatar,
    deadlineEnabled,
    deadlineLeadMinutes,
    name,
    onFinish,
    reminderEnabled,
    reminderTime,
  ]);

  const { width, height } = layout;

  if (!width || !height) {
    return null;
  }

  const hPad = Math.round(clamp(width * 0.05, 16, 22));
  const contentTop = Math.round(clamp(height * 0.02, 12, 22));
  const sectionGap = Math.round(clamp(height * 0.02, 16, 26));
  const labelSize = Math.round(clamp(width * 0.038, 14, 16));
  const sectionTitleSize = Math.round(clamp(width * 0.043, 16, 18));
  const bodySize = Math.round(clamp(width * 0.036, 12, 14));
  const inputHeight = Math.round(clamp(height * 0.062, 48, 56));
  const avatarGap = Math.round(clamp(width * 0.03, 8, 14));
  const avatarTile = Math.max(
    54,
    Math.min(
      78,
      Math.floor((width - hPad * 2 - avatarGap * 3) / 4)
    )
  );
  const avatarTitleGap = Math.round(clamp(height * 0.014, 10, 16));
  const reminderPadding = Math.round(clamp(width * 0.045, 14, 20));
  const timeRowGap = Math.round(clamp(height * 0.016, 12, 20));
  const timeFontSize = Math.round(clamp(width * 0.06, 20, 26));
  const timeButtonSize = Math.round(clamp(width * 0.115, 40, 46));

  const bottomMargin = Math.max(
    Math.round(clamp(height * 0.04, 18, 32)),
    insets.bottom + 10
  );
  const buttonHeight = Math.round(clamp(height * 0.058, 46, 54));
  const buttonWidth = Math.min(width - hPad * 2, 360);
  const buttonTextSize = Math.round(clamp(width * 0.045, 15, 18));
  const footerTop = height - bottomMargin - buttonHeight;
  const hillTopY = footerTop + 2;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container} onLayout={handleLayout}>

        <OnboardingLandscape
          width={width}
          height={height}
          hillTopY={hillTopY}
        />

        <OnboardingHeader
          step={3}
          title="Let's make Loop yours!"
          subtitle="A little about you."
          onBack={onBack}
        />

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={{
            paddingHorizontal: hPad,
            paddingTop: contentTop,
            paddingBottom: 20,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View>
            <Text style={[styles.label, { fontSize: labelSize }]}>
              What should we call you?
            </Text>
            <TextInput
              ref={inputRef}
              value={name}
              onChangeText={handleNameChange}
              placeholder="Enter your name"
              placeholderTextColor={Colors.muted}
              autoCapitalize="words"
              autoCorrect={false}
              returnKeyType="done"
              maxLength={40}
              onSubmitEditing={Keyboard.dismiss}
              underlineColorAndroid="transparent"
              accessibilityLabel="Your name"
              style={[
                styles.input,
                {
                  height: inputHeight,
                  fontSize: labelSize,
                  borderColor: nameError ? Colors.error : Colors.primary,
                },
              ]}
            />
            {nameError ? (
              <Text
                accessibilityLiveRegion="polite"
                style={[styles.errorText, { fontSize: bodySize }]}
              >
                Please enter your name to continue.
              </Text>
            ) : null}
          </View>

          <View style={{ marginTop: sectionGap }}>
            <Text
              style={[styles.sectionTitle, { fontSize: sectionTitleSize }]}
            >
              Choose your companion
            </Text>
            <View style={{ marginTop: avatarTitleGap }}>
              <AvatarPicker
                value={avatar}
                onChange={handleAvatarChange}
                tileSize={avatarTile}
                gap={avatarGap}
              />
            </View>
          </View>

          <View
            style={[
              styles.reminderCard,
              { marginTop: sectionGap, padding: reminderPadding },
            ]}
          >
            <View style={styles.reminderHeader}>
              <View style={styles.reminderCopy}>
                <Text
                  style={[
                    styles.sectionTitle,
                    { fontSize: sectionTitleSize },
                  ]}
                >
                  Daily reminder
                </Text>
                <Text
                  style={[
                    styles.helper,
                    { fontSize: bodySize, marginTop: 4 },
                  ]}
                >
                  A little reminder to keep you going.
                </Text>
              </View>
              <Switch
                value={reminderEnabled}
                onValueChange={handleReminderToggle}
                accessibilityLabel="Enable daily reminder"
                trackColor={{ false: Colors.switchTrack, true: Colors.secondary }}
                thumbColor={
                  reminderEnabled ? Colors.primaryDark : Colors.switchThumb
                }
                ios_backgroundColor={Colors.switchTrack}
              />
            </View>

            <View
              style={[
                styles.timeRow,
                {
                  marginTop: timeRowGap,
                  opacity: reminderEnabled ? 1 : 0.45,
                },
              ]}
            >
              <Pressable
                onPress={() => shiftReminder(-30)}
                disabled={!reminderEnabled}
                accessibilityRole="button"
                accessibilityLabel="Earlier reminder time"
                hitSlop={8}
                style={({ pressed }) => [
                  styles.timeButton,
                  {
                    width: timeButtonSize,
                    height: timeButtonSize,
                    borderRadius: timeButtonSize / 2,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.timeButtonText}>−</Text>
              </Pressable>

              <View style={styles.timeValue}>
                <Text
                  style={[styles.timeText, { fontSize: timeFontSize }]}
                >
                  {formatTime12(reminderTime)}
                </Text>
                <Text
                  style={[styles.timeCaption, { fontSize: bodySize - 1 }]}
                >
                  Every day
                </Text>
              </View>

              <Pressable
                onPress={() => shiftReminder(30)}
                disabled={!reminderEnabled}
                accessibilityRole="button"
                accessibilityLabel="Later reminder time"
                hitSlop={8}
                style={({ pressed }) => [
                  styles.timeButton,
                  {
                    width: timeButtonSize,
                    height: timeButtonSize,
                    borderRadius: timeButtonSize / 2,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.timeButtonText}>+</Text>
              </Pressable>
            </View>

            <Text
              style={[
                styles.hint,
                { fontSize: Math.max(11, bodySize - 2) },
              ]}
            >
              {reminderEnabled
                ? 'Loop will remind you at this time whenever tasks are still due. You can change this in Profile.'
                : 'Reminders are off. Turn them on whenever you like.'}
            </Text>
          </View>
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: bottomMargin }]}>
          <PrimaryButton
            label="Let's Start Looping"
            onPress={handleFinish}
            loading={saving}
            loadingLabel="Saving..."
            height={buttonHeight}
            fontSize={buttonTextSize}
            accessibilityLabel="Finish onboarding and start using Loop"
            style={{ width: buttonWidth, alignSelf: 'center' }}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = createThemedStyles({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  label: {
    color: Colors.ink,
    fontWeight: '700',
  },
  input: {
    marginTop: 8,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    backgroundColor: Colors.background,
    color: Colors.ink,
    fontWeight: '600',
  },
  errorText: {
    marginTop: 6,
    color: Colors.error,
    fontWeight: '600',
  },
  sectionTitle: {
    color: Colors.ink,
    fontWeight: '700',
  },
  helper: {
    color: Colors.textMuted,
  },
  reminderCard: {
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.cardFill,
  },
  reminderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reminderCopy: {
    flex: 1,
    paddingRight: 12,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: Colors.background,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },
  timeButtonText: {
    color: Colors.primaryDark,
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 28,
  },
  timeValue: {
    alignItems: 'center',
  },
  timeText: {
    color: Colors.navy,
    fontWeight: '700',
  },
  timeCaption: {
    marginTop: 2,
    color: Colors.textMuted,
  },
  hint: {
    marginTop: 12,
    color: Colors.muted,
  },
  footer: {
    alignItems: 'center',
  },
});
