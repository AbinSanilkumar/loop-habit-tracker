import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';

import BottomSheetModal from './BottomSheetModal';
import PrimaryButton from './PrimaryButton';
import { getHabitIconOption } from '../data/habits';
import type { Habit } from '../storage/habitStorage';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';
import {
  getHabitCurrentStreak,
  getHabitLongestStreak,
  getHabitScheduleLabel,
  getHabitWeekCompletion,
  isHabitCompletedOnDate,
  isHabitScheduledOnDate,
} from '../utils/habitStats';
import { formatTime12 } from '../utils/time';

type Props = {
  habit: Habit;
  today: Date;
  onClose: () => void;
  onEdit: (habit: Habit) => void;
  onDelete: (habitId: string) => void;
  onToggleToday: (habitId: string) => void;
};

function pluralizeDays(value: number): string {
  return value === 1 ? 'day' : 'days';
}

export default function HabitDetailModal({
  habit,
  today,
  onClose,
  onEdit,
  onDelete,
  onToggleToday,
}: Props) {
  const iconOption = getHabitIconOption(habit.icon);
  const Icon = iconOption.Icon;
  const scheduledToday = isHabitScheduledOnDate(habit, today);
  const completedToday = isHabitCompletedOnDate(habit, today);
  const currentStreak = getHabitCurrentStreak(habit, today);
  const longestStreak = getHabitLongestStreak(habit, today);
  const week = getHabitWeekCompletion(habit, today);
  const scheduleLabel = getHabitScheduleLabel(habit);
  const statusLabel = scheduledToday
    ? completedToday
      ? 'Completed today'
      : 'Not completed today'
    : 'Rest day';
  const completed = scheduledToday && completedToday;

  const confirmDelete = () => {
    Alert.alert(
      'Delete habit?',
      'This habit and its completion history will be removed.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDelete(habit.id),
        },
      ]
    );
  };

  return (
    <BottomSheetModal visible onClose={onClose}>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headingRow}>
          <View style={styles.iconWrap}>
            <Icon size={34} />
          </View>

          <View style={styles.headingCopy}>
            <Text style={styles.title}>{habit.title}</Text>
            <View style={styles.metaRow}>
              <Text style={styles.schedule}>{scheduleLabel}</Text>
              <View
                style={[
                  styles.statusBadge,
                  completed
                    ? styles.statusCompleted
                    : scheduledToday
                      ? styles.statusPending
                      : styles.statusRest,
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    completed
                      ? styles.statusTextCompleted
                      : styles.statusTextMuted,
                  ]}
                >
                  {statusLabel}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{currentStreak}</Text>
            <Text style={styles.statLabel}>
              current {pluralizeDays(currentStreak)}
            </Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statValue}>{longestStreak}</Text>
            <Text style={styles.statLabel}>
              best {pluralizeDays(longestStreak)}
            </Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statValue}>{week.percent}%</Text>
            <Text style={styles.statLabel}>this week</Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Schedule</Text>
            <Text style={styles.infoValue}>{scheduleLabel}</Text>
          </View>

          {habit.category ? (
            <View style={[styles.infoRow, styles.infoDivider]}>
              <Text style={styles.infoLabel}>Category</Text>
              <Text style={styles.infoValue}>{habit.category}</Text>
            </View>
          ) : null}

          <View style={[styles.infoRow, styles.infoDivider]}>
            <Text style={styles.infoLabel}>Reminder</Text>
            <Text style={styles.infoValue}>
              {habit.reminderTime
                ? formatTime12(habit.reminderTime)
                : 'No reminder'}
            </Text>
          </View>
        </View>

        {habit.description ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Description</Text>
            <Text style={styles.description}>{habit.description}</Text>
          </View>
        ) : null}

        <PrimaryButton
          label={
            !scheduledToday
              ? 'Not scheduled today'
              : completed
                ? "Undo today's completion"
                : 'Mark complete for today'
          }
          onPress={() => onToggleToday(habit.id)}
          disabled={!scheduledToday}
          height={50}
          fontSize={15}
          showArrow={false}
          accessibilityLabel={
            !scheduledToday
              ? `${habit.title} is not scheduled today`
              : completed
                ? `Undo ${habit.title} completion for today`
                : `Mark ${habit.title} complete for today`
          }
          style={styles.completeButton}
        />

        <Pressable
          onPress={() => onEdit(habit)}
          accessibilityRole="button"
          accessibilityLabel="Edit habit"
          style={({ pressed }) => [
            styles.editButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.editText}>Edit habit</Text>
        </Pressable>

        <Pressable
          onPress={confirmDelete}
          accessibilityRole="button"
          accessibilityLabel="Delete habit"
          style={({ pressed }) => [
            styles.deleteButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.deleteText}>Delete habit</Text>
        </Pressable>

        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close habit details"
          hitSlop={8}
          style={({ pressed }) => [
            styles.cancel,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.cancelText}>Close</Text>
        </Pressable>
      </ScrollView>
    </BottomSheetModal>
  );
}

const styles = createThemedStyles({
  scroll: {
    flexShrink: 1,
  },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconWrap: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  headingCopy: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    color: Colors.ink,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  metaRow: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  schedule: {
    color: Colors.textMuted,
    fontSize: 11.5,
    fontWeight: '600',
  },
  statusBadge: {
    borderRadius: 7,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  statusCompleted: {
    backgroundColor: Colors.secondary,
  },
  statusPending: {
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.dashboardStat,
  },
  statusRest: {
    backgroundColor: Colors.cardFill,
  },
  statusText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  statusTextCompleted: {
    color: Colors.navy,
  },
  statusTextMuted: {
    color: Colors.textMuted,
  },
  statsRow: {
    marginTop: 17,
    flexDirection: 'row',
    gap: 8,
  },
  statCard: {
    flex: 1,
    minHeight: 68,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1.3,
    borderColor: Colors.border,
    backgroundColor: Colors.cardFill,
    paddingHorizontal: 5,
    paddingVertical: 9,
  },
  statValue: {
    color: Colors.primaryDark,
    fontSize: 19,
    fontWeight: '800',
    lineHeight: 22,
  },
  statLabel: {
    marginTop: 3,
    color: Colors.textMuted,
    fontSize: 9.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  infoCard: {
    marginTop: 13,
    borderRadius: 16,
    borderWidth: 1.4,
    borderColor: Colors.border,
    backgroundColor: Colors.dashboardStat,
    paddingHorizontal: 13,
  },
  infoRow: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  infoDivider: {
    borderTopWidth: 1,
    borderTopColor: Colors.dashboardDivider,
  },
  infoLabel: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  infoValue: {
    flexShrink: 1,
    color: Colors.navy,
    fontSize: 12.5,
    fontWeight: '800',
    textAlign: 'right',
  },
  section: {
    marginTop: 15,
  },
  sectionLabel: {
    color: Colors.navy,
    fontSize: 12.5,
    fontWeight: '800',
  },
  description: {
    marginTop: 4,
    color: Colors.textMuted,
    fontSize: 13.5,
    lineHeight: 20,
  },
  completeButton: {
    marginTop: 18,
    width: '100%',
  },
  editButton: {
    alignSelf: 'center',
    marginTop: 12,
    borderRadius: 14,
    borderWidth: 1.4,
    borderColor: Colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  editText: {
    color: Colors.primaryDark,
    fontSize: 13,
    fontWeight: '800',
  },
  deleteButton: {
    alignSelf: 'center',
    marginTop: 10,
    paddingVertical: 5,
  },
  deleteText: {
    color: Colors.error,
    fontSize: 13,
    fontWeight: '800',
  },
  cancel: {
    alignSelf: 'center',
    marginTop: 2,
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
