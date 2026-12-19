import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { getHabitIconOption } from '../data/habits';
import type { Habit } from '../storage/habitStorage';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';

type Props = {
  habit: Habit;
  currentStreak: number;
  scheduledToday: boolean;
  completedToday: boolean;
  onOpen: () => void;
  onToggle: () => void;
};

export default function HabitCard({
  habit,
  currentStreak,
  scheduledToday,
  completedToday,
  onOpen,
  onToggle,
}: Props) {
  const iconOption = getHabitIconOption(habit.icon);
  const Icon = iconOption.Icon;
  const statusLabel = scheduledToday
    ? completedToday
      ? 'completed today'
      : 'not completed today'
    : 'rest day';

  return (
    <View style={styles.card}>
      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel={`${habit.title}, ${currentStreak} day streak, ${statusLabel}`}
        accessibilityHint="Opens habit details"
        style={({ pressed }) => [
          styles.body,
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.iconWrap}>
          <Icon size={28} />
        </View>

        <View style={styles.copy}>
          <Text numberOfLines={1} style={styles.title}>
            {habit.title}
          </Text>
          <Text numberOfLines={1} style={styles.meta}>
            {currentStreak} day streak
            {scheduledToday ? '' : ' · Rest day'}
          </Text>
        </View>
      </Pressable>

      <Pressable
        onPress={onToggle}
        disabled={!scheduledToday}
        accessibilityRole="checkbox"
        accessibilityState={{
          checked: completedToday,
          disabled: !scheduledToday,
        }}
        accessibilityLabel={
          completedToday
            ? `Undo ${habit.title} completion for today`
            : `Mark ${habit.title} complete for today`
        }
        hitSlop={6}
        style={({ pressed }) => [
          styles.checkButton,
          !scheduledToday && styles.checkButtonDisabled,
          pressed && styles.checkPressed,
        ]}
      >
        <View
          style={[
            styles.checkbox,
            completedToday && styles.checkboxCompleted,
          ]}
        >
          {completedToday ? (
            <Svg width={17} height={17} viewBox="0 0 20 20">
              <Path
                d="m4.5 10.2 3.4 3.4 7.6-7.7"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={2.6}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          ) : null}
        </View>
      </Pressable>
    </View>
  );
}

const styles = createThemedStyles({
  card: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1.4,
    borderColor: Colors.border,
    backgroundColor: Colors.cardFill,
    paddingLeft: 12,
    paddingRight: 13,
    paddingVertical: 9,
  },
  body: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pressed: {
    opacity: 0.72,
  },
  iconWrap: {
    width: 36,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    color: Colors.ink,
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  meta: {
    marginTop: 2,
    color: Colors.textMuted,
    fontSize: 11.5,
    fontWeight: '600',
  },
  checkButton: {
    width: 34,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  checkButtonDisabled: {
    opacity: 0.42,
  },
  checkPressed: {
    opacity: 0.68,
    transform: [{ scale: 0.95 }],
  },
  checkbox: {
    width: 25,
    height: 25,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    borderWidth: 1.6,
    borderColor: Colors.dotInactive,
    backgroundColor: Colors.background,
  },
  checkboxCompleted: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
});
