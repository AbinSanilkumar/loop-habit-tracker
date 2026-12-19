import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { getGoalCategory } from '../data/goals';
import { Goal } from '../storage/dashboardStorage';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';

type Props = {
  goal: Goal;
  onPress?: () => void;
};

export default function GoalCard({ goal, onPress }: Props) {
  const category = getGoalCategory(goal.category);
  const Icon = category.Icon;
  const completed = goal.status === 'completed';

  const inner = (
    <>
      <View style={styles.iconWrap}>
        <Icon size={28} />
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <View style={styles.copy}>
            <Text numberOfLines={1} style={styles.title}>
              {goal.title}
            </Text>
            <View style={styles.metaRow}>
              <Text numberOfLines={1} style={styles.category}>
                {category.title}
              </Text>
              {completed ? (
                <View style={styles.completedBadge}>
                  <Text style={styles.completedText}>Completed</Text>
                </View>
              ) : null}
            </View>
          </View>

          <Text style={styles.percent}>{goal.progress}%</Text>
        </View>

        <View
          style={styles.track}
          accessibilityRole="progressbar"
          accessibilityLabel={`${goal.title} progress`}
          accessibilityValue={{
            min: 0,
            max: 100,
            now: goal.progress,
          }}
        >
          {goal.progress > 0 ? (
            <View
              style={[
                styles.fill,
                { width: `${goal.progress}%` },
              ]}
            />
          ) : null}
        </View>
      </View>
    </>
  );

  if (!onPress) {
    return (
      <View
        accessible
        accessibilityLabel={`${goal.title}, ${category.title}, ${goal.progress}% complete${completed ? ', completed' : ''}`}
        style={styles.card}
      >
        {inner}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${goal.title}, ${category.title}, ${goal.progress}% complete${completed ? ', completed' : ''}`}
      accessibilityHint="Opens goal details"
      style={({ pressed }) => [
        styles.card,
        pressed && styles.pressed,
      ]}
    >
      {inner}
    </Pressable>
  );
}

const styles = createThemedStyles({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.dashboardStat,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.995 }],
  },
  iconWrap: {
    width: 36,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  body: {
    flex: 1,
    minWidth: 0,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    color: Colors.navy,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: -0.15,
  },
  metaRow: {
    marginTop: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  category: {
    flexShrink: 1,
    color: Colors.textMuted,
    fontSize: 10.5,
    fontWeight: '600',
  },
  completedBadge: {
    flexShrink: 0,
    borderRadius: 6,
    backgroundColor: Colors.secondary,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  completedText: {
    color: Colors.navy,
    fontSize: 8.5,
    fontWeight: '800',
    letterSpacing: 0.1,
  },
  percent: {
    color: Colors.navy,
    fontSize: 12.5,
    fontWeight: '800',
    lineHeight: 16,
  },
  track: {
    height: 8,
    marginTop: 8,
    overflow: 'hidden',
    borderRadius: 4,
    backgroundColor: Colors.dashboardRingTrack,
  },
  fill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: Colors.dashboardProgressFill,
  },
});
