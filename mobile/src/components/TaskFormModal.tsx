import React, { useCallback, useRef, useState } from 'react';
import {
  Keyboard,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

import BottomSheetModal from './BottomSheetModal';
import PrimaryButton from './PrimaryButton';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';
import { formatTime12, shiftTime } from '../utils/time';

type Props = {
  onClose: () => void;
  onCreate: (title: string, dueTime: string | null) => void;
};

export default function TaskFormModal({ onClose, onCreate }: Props) {
  const [title, setTitle] = useState('');
  const [timeEnabled, setTimeEnabled] = useState(false);
  const [time, setTime] = useState('18:00');
  const [error, setError] = useState(false);
  const inputRef = useRef<React.ComponentRef<typeof TextInput> | null>(null);

  const handleChange = useCallback(
    (value: string) => {
      setTitle(value);

      if (error && value.trim().length > 0) {
        setError(false);
      }
    },
    [error]
  );

  const handleSubmit = useCallback(() => {
    const trimmed = title.trim();

    if (!trimmed) {
      setError(true);
      inputRef.current?.focus();
      return;
    }

    Keyboard.dismiss();
    onCreate(trimmed, timeEnabled ? time : null);
  }, [onCreate, time, timeEnabled, title]);

  return (
    <BottomSheetModal visible onClose={onClose}>
      <ScrollView
        style={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>New task</Text>
        <Text style={styles.subtitle}>One small step for today.</Text>

        <Text style={styles.label}>What do you want to do?</Text>
        <TextInput
          ref={inputRef}
          value={title}
          onChangeText={handleChange}
          placeholder="e.g. Read 10 pages"
          placeholderTextColor={Colors.muted}
          autoCapitalize="sentences"
          autoCorrect
          autoFocus
          maxLength={80}
          returnKeyType="done"
          onSubmitEditing={handleSubmit}
          underlineColorAndroid="transparent"
          accessibilityLabel="Task title"
          style={[
            styles.input,
            { borderColor: error ? Colors.error : Colors.primary },
          ]}
        />
        {error ? (
          <Text accessibilityLiveRegion="polite" style={styles.error}>
            Give your task a name first.
          </Text>
        ) : null}

        <View style={styles.timeCard}>
          <View style={styles.timeHeader}>
            <View style={styles.timeCopy}>
              <Text style={styles.timeTitle}>Add a due time</Text>
              <Text style={styles.timeHelper}>Optional — useful for busy days.</Text>
            </View>
            <Switch
              value={timeEnabled}
              onValueChange={setTimeEnabled}
              accessibilityLabel="Add a due time to this task"
              trackColor={{ false: Colors.switchTrack, true: Colors.secondary }}
              thumbColor={timeEnabled ? Colors.primaryDark : Colors.switchThumb}
              ios_backgroundColor={Colors.switchTrack}
            />
          </View>

          {timeEnabled ? (
            <View style={styles.stepper}>
              <Pressable
                onPress={() => setTime((current) => shiftTime(current, -30))}
                accessibilityRole="button"
                accessibilityLabel="Earlier due time"
                hitSlop={8}
                style={({ pressed }) => [
                  styles.stepButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.stepText}>−</Text>
              </Pressable>

              <Text style={styles.timeValue}>{formatTime12(time)}</Text>

              <Pressable
                onPress={() => setTime((current) => shiftTime(current, 30))}
                accessibilityRole="button"
                accessibilityLabel="Later due time"
                hitSlop={8}
                style={({ pressed }) => [
                  styles.stepButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.stepText}>+</Text>
              </Pressable>
            </View>
          ) : null}
        </View>

        <PrimaryButton
          label="Add task"
          onPress={handleSubmit}
          height={50}
          fontSize={16}
          showArrow={false}
          accessibilityLabel="Add task"
          style={styles.submit}
        />

        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Cancel adding task"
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
  label: {
    marginTop: 18,
    marginBottom: 7,
    color: Colors.navy,
    fontSize: 13,
    fontWeight: '700',
  },
  input: {
    height: 50,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    backgroundColor: Colors.background,
    color: Colors.ink,
    fontSize: 15,
    fontWeight: '600',
  },
  error: {
    marginTop: 6,
    color: Colors.error,
    fontSize: 12.5,
    fontWeight: '600',
  },
  timeCard: {
    marginTop: 16,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.cardFill,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  timeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeCopy: {
    flex: 1,
    paddingRight: 10,
  },
  timeTitle: {
    color: Colors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  timeHelper: {
    marginTop: 2,
    color: Colors.textMuted,
    fontSize: 12,
  },
  stepper: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: Colors.background,
  },
  stepText: {
    color: Colors.primaryDark,
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 25,
  },
  timeValue: {
    color: Colors.navy,
    fontSize: 20,
    fontWeight: '800',
  },
  submit: {
    marginTop: 18,
    width: '100%',
  },
  cancel: {
    alignSelf: 'center',
    marginTop: 11,
    paddingVertical: 4,
  },
  cancelText: {
    color: Colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.72,
  },
});
