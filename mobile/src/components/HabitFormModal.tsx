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
import {
  HABIT_CATEGORY_OPTIONS,
  HABIT_ICON_OPTIONS,
} from '../data/habits';
import {
  Habit,
  HabitDraft,
  HabitFrequency,
  HabitIconKey,
} from '../storage/habitStorage';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';
import {
  normalizeWeekdays,
  WEEKDAY_ORDER,
  WEEKDAY_SHORT,
} from '../utils/calendar';
import { formatTime12, shiftTime } from '../utils/time';

type Props = {
  habit?: Habit | null;
  onClose: () => void;
  onSubmit: (draft: HabitDraft) => void;
};

export default function HabitFormModal({
  habit = null,
  onClose,
  onSubmit,
}: Props) {
  const editing = Boolean(habit);
  const [title, setTitle] = useState(habit?.title ?? '');
  const [description, setDescription] = useState(habit?.description ?? '');
  const [category, setCategory] = useState<string | null>(
    habit?.category ?? null
  );
  const [frequency, setFrequency] = useState<HabitFrequency>(
    habit?.frequency ?? 'daily'
  );
  const [weekdays, setWeekdays] = useState<number[]>(
    habit?.weekdays ?? []
  );
  const [reminderEnabled, setReminderEnabled] = useState(
    Boolean(habit?.reminderTime)
  );
  const [reminderTime, setReminderTime] = useState(
    habit?.reminderTime ?? '18:00'
  );
  const [icon, setIcon] = useState<HabitIconKey>(
    habit?.icon ?? 'fitness'
  );
  const [titleError, setTitleError] = useState(false);
  const [weekdayError, setWeekdayError] = useState(false);
  const inputRef = useRef<React.ComponentRef<typeof TextInput> | null>(null);

  const handleTitleChange = useCallback(
    (value: string) => {
      setTitle(value);

      if (titleError && value.trim().length > 0) {
        setTitleError(false);
      }
    },
    [titleError]
  );

  const handleFrequencyChange = (next: HabitFrequency) => {
    setFrequency(next);
    setWeekdayError(false);

    if (next === 'weekly' && weekdays.length === 0) {
      setWeekdays([...WEEKDAY_ORDER]);
    }
  };

  const toggleWeekday = (day: number) => {
    setWeekdays((current) =>
      normalizeWeekdays(
        current.includes(day)
          ? current.filter((value) => value !== day)
          : [...current, day]
      )
    );
    setWeekdayError(false);
  };

  const handleSubmit = useCallback(() => {
    const trimmed = title.trim();

    if (!trimmed) {
      setTitleError(true);
      inputRef.current?.focus();
      return;
    }

    if (frequency === 'weekly' && weekdays.length === 0) {
      setWeekdayError(true);
      return;
    }

    Keyboard.dismiss();
    onSubmit({
      title: trimmed,
      description: description.trim(),
      frequency,
      weekdays:
        frequency === 'weekly' ? normalizeWeekdays(weekdays) : [],
      reminderTime: reminderEnabled ? reminderTime : null,
      category,
      icon,
    });
  }, [
    category,
    description,
    frequency,
    icon,
    onSubmit,
    reminderEnabled,
    reminderTime,
    title,
    weekdays,
  ]);

  return (
    <BottomSheetModal visible onClose={onClose}>
      <ScrollView
        style={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>
          {editing ? 'Edit habit' : 'New habit'}
        </Text>
        <Text style={styles.subtitle}>
          {editing
            ? 'Adjust the rhythm of this habit.'
            : 'A small action, repeated with care.'}
        </Text>

        <Text style={styles.label}>Habit name</Text>
        <TextInput
          ref={inputRef}
          value={title}
          onChangeText={handleTitleChange}
          placeholder="e.g. Drink more water"
          placeholderTextColor={Colors.muted}
          autoCapitalize="sentences"
          autoCorrect
          autoFocus={!editing}
          maxLength={60}
          returnKeyType="next"
          underlineColorAndroid="transparent"
          accessibilityLabel="Habit name"
          style={[
            styles.input,
            { borderColor: titleError ? Colors.error : Colors.primary },
          ]}
        />
        {titleError ? (
          <Text accessibilityLiveRegion="polite" style={styles.error}>
            Give your habit a name first.
          </Text>
        ) : null}

        <Text style={styles.label}>Description (optional)</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Why does this habit matter to you?"
          placeholderTextColor={Colors.muted}
          autoCapitalize="sentences"
          autoCorrect
          multiline
          maxLength={180}
          textAlignVertical="top"
          underlineColorAndroid="transparent"
          accessibilityLabel="Habit description"
          style={[styles.input, styles.descriptionInput]}
        />

        <Text style={styles.label}>Category (optional)</Text>
        <View style={styles.categoryRow}>
          {HABIT_CATEGORY_OPTIONS.map((option) => {
            const selected = category === option;

            return (
              <Pressable
                key={option}
                onPress={() =>
                  setCategory(selected ? null : option)
                }
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={`${option} category`}
                accessibilityHint={
                  selected ? 'Tap again to clear the category' : undefined
                }
                style={({ pressed }) => [
                  styles.categoryChip,
                  selected && styles.categoryChipSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    selected && styles.categoryTextSelected,
                  ]}
                >
                  {option}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>Frequency</Text>
        <View style={styles.frequencyRow}>
          {(
            [
              {
                id: 'daily',
                title: 'Daily',
                helper: 'Every day',
              },
              {
                id: 'weekly',
                title: 'Selected days',
                helper: 'Choose the days',
              },
            ] as const
          ).map((option) => {
            const selected = frequency === option.id;

            return (
              <Pressable
                key={option.id}
                onPress={() => handleFrequencyChange(option.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={`${option.title} frequency`}
                style={({ pressed }) => [
                  styles.frequencyCard,
                  selected && styles.frequencySelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.frequencyTitle,
                    selected && styles.frequencyTitleSelected,
                  ]}
                >
                  {option.title}
                </Text>
                <Text
                  style={[
                    styles.frequencyHelper,
                    selected && styles.frequencyHelperSelected,
                  ]}
                >
                  {option.helper}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {frequency === 'weekly' ? (
          <>
            <Text style={styles.label}>Days of the week</Text>
            <View style={styles.weekdayRow}>
              {WEEKDAY_ORDER.map((day) => {
                const selected = weekdays.includes(day);

                return (
                  <Pressable
                    key={day}
                    onPress={() => toggleWeekday(day)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: selected }}
                    accessibilityLabel={WEEKDAY_SHORT[day]}
                    style={({ pressed }) => [
                      styles.weekday,
                      selected && styles.weekdaySelected,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.weekdayText,
                        selected && styles.weekdayTextSelected,
                      ]}
                    >
                      {WEEKDAY_SHORT[day]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {weekdayError ? (
              <Text accessibilityLiveRegion="polite" style={styles.error}>
                Choose at least one day.
              </Text>
            ) : null}
          </>
        ) : null}

        <Text style={styles.label}>Icon</Text>
        <View style={styles.iconGrid}>
          {HABIT_ICON_OPTIONS.map((option) => {
            const selected = icon === option.id;
            const Icon = option.Icon;

            return (
              <Pressable
                key={option.id}
                onPress={() => setIcon(option.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={option.title}
                style={({ pressed }) => [
                  styles.iconOption,
                  selected && styles.iconOptionSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Icon size={24} />
                <Text
                  style={[
                    styles.iconLabel,
                    selected && styles.iconLabelSelected,
                  ]}
                >
                  {option.title}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.reminderCard}>
          <View style={styles.reminderHeader}>
            <View style={styles.reminderCopy}>
              <Text style={styles.reminderTitle}>Reminder time</Text>
              <Text style={styles.reminderHelper}>
                Optional — a gentle nudge.
              </Text>
            </View>
            <Switch
              value={reminderEnabled}
              onValueChange={setReminderEnabled}
              accessibilityLabel="Add a reminder time to this habit"
              trackColor={{ false: Colors.switchTrack, true: Colors.secondary }}
              thumbColor={
                reminderEnabled ? Colors.primaryDark : Colors.switchThumb
              }
              ios_backgroundColor={Colors.switchTrack}
            />
          </View>

          {reminderEnabled ? (
            <View style={styles.timeStepper}>
              <Pressable
                onPress={() =>
                  setReminderTime((current) =>
                    shiftTime(current, -30)
                  )
                }
                accessibilityRole="button"
                accessibilityLabel="Earlier reminder time"
                hitSlop={8}
                style={({ pressed }) => [
                  styles.timeButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.timeButtonText}>−</Text>
              </Pressable>

              <Text style={styles.timeValue}>
                {formatTime12(reminderTime)}
              </Text>

              <Pressable
                onPress={() =>
                  setReminderTime((current) =>
                    shiftTime(current, 30)
                  )
                }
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
          ) : null}
        </View>

        <PrimaryButton
          label={editing ? 'Save changes' : 'Create habit'}
          onPress={handleSubmit}
          height={50}
          fontSize={16}
          showArrow={false}
          accessibilityLabel={
            editing ? 'Save habit changes' : 'Create habit'
          }
          style={styles.submit}
        />

        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={
            editing ? 'Cancel editing habit' : 'Cancel creating habit'
          }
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
    minHeight: 50,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    backgroundColor: Colors.background,
    color: Colors.ink,
    fontSize: 15,
    fontWeight: '600',
  },
  descriptionInput: {
    height: 76,
    paddingTop: 12,
    paddingBottom: 12,
    lineHeight: 20,
  },
  error: {
    marginTop: 6,
    color: Colors.error,
    fontSize: 12.5,
    fontWeight: '600',
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  categoryChip: {
    borderRadius: 12,
    borderWidth: 1.4,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  categoryChipSelected: {
    borderColor: Colors.primaryDark,
    backgroundColor: Colors.primaryDark,
  },
  categoryText: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  categoryTextSelected: {
    color: '#FFFFFF',
  },
  frequencyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  frequencyCard: {
    flex: 1,
    minHeight: 54,
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  frequencySelected: {
    borderColor: Colors.primaryDark,
    backgroundColor: Colors.cardFillSelected,
  },
  frequencyTitle: {
    color: Colors.textMuted,
    fontSize: 13,
    fontWeight: '800',
  },
  frequencyTitleSelected: {
    color: Colors.navy,
  },
  frequencyHelper: {
    marginTop: 2,
    color: Colors.muted,
    fontSize: 10.5,
    fontWeight: '600',
  },
  frequencyHelperSelected: {
    color: Colors.primaryDark,
  },
  weekdayRow: {
    flexDirection: 'row',
    gap: 5,
  },
  weekday: {
    flex: 1,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    borderWidth: 1.4,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
  },
  weekdaySelected: {
    borderColor: Colors.primaryDark,
    backgroundColor: Colors.primaryDark,
  },
  weekdayText: {
    color: Colors.textMuted,
    fontSize: 10.5,
    fontWeight: '700',
  },
  weekdayTextSelected: {
    color: '#FFFFFF',
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
  },
  iconOption: {
    width: '48.5%',
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    paddingHorizontal: 10,
  },
  iconOptionSelected: {
    borderColor: Colors.primaryDark,
    backgroundColor: Colors.cardFillSelected,
  },
  iconLabel: {
    flexShrink: 1,
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  iconLabelSelected: {
    color: Colors.navy,
    fontWeight: '800',
  },
  reminderCard: {
    marginTop: 18,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.cardFill,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  reminderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reminderCopy: {
    flex: 1,
    paddingRight: 10,
  },
  reminderTitle: {
    color: Colors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  reminderHelper: {
    marginTop: 2,
    color: Colors.textMuted,
    fontSize: 12,
  },
  timeStepper: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: Colors.background,
  },
  timeButtonText: {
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
