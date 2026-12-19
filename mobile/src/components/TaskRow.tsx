import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { CheckBadge } from './FocusIcons';
import { Task } from '../storage/dashboardStorage';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';
import { getTaskTimeLabel } from '../utils/dateTime';

type Props = {
  task: Task;
  onToggle: (id: string) => void;
};

export default function TaskRow({ task, onToggle }: Props) {
  const timeLabel = getTaskTimeLabel(task.dueTime);

  return (
    <Pressable
      onPress={() => onToggle(task.id)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: task.completed }}
      accessibilityLabel={`${task.title}${
        timeLabel ? `, due at ${timeLabel}` : ''
      }`}
      accessibilityHint={
        task.completed
          ? 'Double tap to mark as not completed'
          : 'Double tap to mark as completed'
      }
      style={({ pressed }) => [
        styles.row,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.checkbox}>
        {task.completed ? (
          <CheckBadge size={23} />
        ) : (
          <View style={styles.emptyCheck} />
        )}
      </View>

      <View style={styles.main}>
        <View
          style={[
            styles.textBand,
            task.completed && styles.textBandCompleted,
          ]}
        >
          <Text numberOfLines={2} style={styles.title}>
            {task.title}
          </Text>
          {timeLabel ? (
            <Text style={styles.time}>{timeLabel}</Text>
          ) : null}
        </View>

        {task.completed ? null : <View style={styles.divider} />}
      </View>
    </Pressable>
  );
}

const styles = createThemedStyles({
  row: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 2,
  },
  pressed: {
    opacity: 0.78,
  },
  checkbox: {
    width: 25,
    height: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCheck: {
    width: 21,
    height: 21,
    borderRadius: 11,
    borderWidth: 1.6,
    borderColor: Colors.checkboxBorder,
    backgroundColor: Colors.background,
  },
  main: {
    flex: 1,
    minWidth: 0,
  },
  textBand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 24,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  textBandCompleted: {
    backgroundColor: Colors.dashboardTaskHighlight,
  },
  title: {
    flex: 1,
    color: Colors.navy,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.15,
    lineHeight: 18,
  },
  time: {
    color: Colors.textMuted,
    fontSize: 10.5,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginTop: 2,
    backgroundColor: Colors.dashboardDivider,
  },
});
